import { facilityService } from './facilityService';
import { inventoryService } from './inventoryService';

export type TransferStatus =
  | 'Draft'
  | 'Pending approval'
  | 'Approved'
  | 'Rejected'
  | 'In transit'
  | 'Completed'
  | 'Cancelled';

export interface RedistributionRecommendation {
  id: string;
  medicineId: string;
  medicineName: string;
  sourceFacilityId: string;
  sourceFacilityName: string;
  destFacilityId: string;
  destFacilityName: string;
  transferableSurplus: number;
  destShortageQty: number;
  recommendedQty: number;
  distanceKm: number;
  transitHours: number;
  batchId: string;
  batchExpiry: string;
  score: number;
  explanation: {
    whyRecommended: string;
    whySourceCanSpare: string;
    constraintsChecked: string[];
    destinationGain: string;
    noTransferRisk: string;
  };
}

export interface TransferProposal {
  id: string;
  medicineName: string;
  sourceFacilityName: string;
  destFacilityName: string;
  quantity: number;
  batchId: string;
  status: TransferStatus;
  createdAt: string;
  simulated: true;
}

let proposalsStore: TransferProposal[] = [
  {
    id: 'TRF-2091',
    medicineName: 'Insulin Glargine',
    sourceFacilityName: 'Central Medical Warehouse',
    destFacilityName: 'St. Jude Community Clinic',
    quantity: 120,
    batchId: 'BAT-6619',
    status: 'Pending approval',
    createdAt: '2026-12-09 14:10',
    simulated: true,
  },
  {
    id: 'TRF-2088',
    medicineName: 'Ceftriaxone 1g',
    sourceFacilityName: 'Metro General Hospital',
    destFacilityName: 'City General Hospital',
    quantity: 80,
    batchId: 'BAT-8842',
    status: 'Approved',
    createdAt: '2026-12-09 11:30',
    simulated: true,
  },
];

export const redistributionService = {
  computeRecommendations(planningHorizonDays = 14): RedistributionRecommendation[] {
    const inventory = inventoryService.getInventory();
    const facilities = facilityService.getAll();
    const recommendations: RedistributionRecommendation[] = [];

    const byMedicine = new Map<string, typeof inventory>();
    inventory.forEach((item) => {
      const list = byMedicine.get(item.medicineId) ?? [];
      list.push(item);
      byMedicine.set(item.medicineId, list);
    });

    byMedicine.forEach((items) => {
      const surpluses = items
        .map((item) => {
          const forecastNeed = item.avgDailyConsumption * planningHorizonDays;
          const transferable = Math.max(0, item.availableQty - (forecastNeed + item.minThreshold));
          return { item, transferable, forecastNeed };
        })
        .filter((s) => s.transferable > 0);

      const shortages = items
        .map((item) => {
          const forecastNeed = item.avgDailyConsumption * planningHorizonDays;
          const deficit = Math.max(0, forecastNeed + item.minThreshold - item.availableQty);
          return { item, deficit };
        })
        .filter((d) => d.deficit > 0 && (d.item.status === 'Critical' || d.item.status === 'Low'));

      surpluses.forEach((src) => {
        shortages.forEach((dst) => {
          const srcFac = facilities.find((f) => f.id === src.item.facilityId);
          const dstFac = facilities.find((f) => f.id === dst.item.facilityId);
          if (!srcFac || !dstFac) return;

          const fefo = inventoryService.getFefoBatches(src.item.medicineId, src.item.facilityId);
          const batch = fefo[0];
          if (!batch) return;

          const distanceKm = facilityService.calculateDistanceKm(srcFac, dstFac);
          const transitHours = Math.max(1, Math.round((distanceKm / 35) * 10) / 10);
          const recommendedQty = Math.min(src.transferable, dst.deficit, batch.quantity);
          if (recommendedQty <= 0) return;

          const severityBonus = dst.item.status === 'Critical' ? 35 : 20;
          const distanceScore = Math.max(0, 40 - distanceKm * 1.5);
          const score = Math.min(99, Math.round(severityBonus + distanceScore + 25));

          recommendations.push({
            id: `REC-${src.item.facilityId}-${dst.item.facilityId}-${src.item.medicineId}`,
            medicineId: src.item.medicineId,
            medicineName: src.item.medicineName,
            sourceFacilityId: src.item.facilityId,
            sourceFacilityName: src.item.facilityName,
            destFacilityId: dst.item.facilityId,
            destFacilityName: dst.item.facilityName,
            transferableSurplus: src.transferable,
            destShortageQty: dst.deficit,
            recommendedQty,
            distanceKm,
            transitHours,
            batchId: batch.batchId,
            batchExpiry: batch.expiryDate,
            score,
            explanation: {
              whyRecommended: `${dst.item.facilityName} faces a ${dst.item.status.toLowerCase()} shortage (${dst.item.daysRemaining}d remaining) while ${src.item.facilityName} holds ${src.transferable} units of genuine transferable surplus.`,
              whySourceCanSpare: `${src.item.facilityName} retains ${src.forecastNeed + src.item.minThreshold} units to cover its ${planningHorizonDays}-day demand plus safety stock.`,
              constraintsChecked: [
                `FEFO batch ${batch.batchId} expires ${batch.expiryDate}`,
                `Storage requirement: ${batch.storageReq}`,
                `Transit time: ~${transitHours}h (${distanceKm} km)`,
              ],
              destinationGain: `+${Math.round(recommendedQty / Math.max(1, dst.item.avgDailyConsumption))} days of coverage at ${dst.item.facilityName}.`,
              noTransferRisk: `Without redistribution, ${dst.item.facilityName} risks stockout in ${dst.item.daysRemaining} days.`,
            },
          });
        });
      });
    });

    return recommendations.sort((a, b) => b.score - a.score);
  },

  getProposals: (): TransferProposal[] => [...proposalsStore],

  submitProposal(rec: RedistributionRecommendation, quantity: number): TransferProposal {
    const proposal: TransferProposal = {
      id: `TRF-${2092 + proposalsStore.length}`,
      medicineName: rec.medicineName,
      sourceFacilityName: rec.sourceFacilityName,
      destFacilityName: rec.destFacilityName,
      quantity,
      batchId: rec.batchId,
      status: 'Pending approval',
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      simulated: true,
    };
    proposalsStore = [proposal, ...proposalsStore];
    return proposal;
  },

  updateProposalStatus(id: string, status: TransferStatus): void {
    proposalsStore = proposalsStore.map((p) => (p.id === id ? { ...p, status } : p));
  },
};
