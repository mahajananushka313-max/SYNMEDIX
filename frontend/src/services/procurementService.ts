import { inventoryService } from './inventoryService';

export type ProcurementUrgency = 'Critical' | 'High' | 'Moderate' | 'Low';
export type DraftOrderStatus = 'Draft' | 'Approved' | 'Rejected';

export interface ProcurementOptionComparison {
  option: 'Option A: Redistribute' | 'Option B: Purchase' | 'Option C: Wait for Incoming';
  feasible: boolean;
  timeline: string;
  advantages: string;
  risks: string;
}

export interface ProcurementRecommendation {
  id: string;
  medicineId: string;
  medicineName: string;
  facilityName: string;
  usableStock: number;
  reorderPoint: number;
  targetStock: number;
  suggestedQty: number;
  supplier: string;
  leadTimeDays: number;
  expectedReplenishmentDate: string;
  unitCostUsd: number | null;
  estimatedCostUsd: number | null;
  urgency: ProcurementUrgency;
  status: DraftOrderStatus;
  options: ProcurementOptionComparison[];
}

const SUPPLIER_INFO: Record<string, { supplier: string; leadTime: number; unitCost: number | null }> = {
  'MED-001': { supplier: 'Apex Generics', leadTime: 6, unitCost: 12 },
  'MED-002': { supplier: 'BioCold Therapeutics', leadTime: 7, unitCost: 48 },
  'MED-003': { supplier: 'MedCore Pharma', leadTime: 4, unitCost: 28 },
  'MED-004': { supplier: 'MediFlow Supplies', leadTime: 5, unitCost: 6 },
};

let statusOverrides: Record<string, DraftOrderStatus> = {};

export const procurementService = {
  getRecommendations(): ProcurementRecommendation[] {
    const inventory = inventoryService.getInventory();

    return inventory
      .map((item) => {
        const sup = SUPPLIER_INFO[item.medicineId] ?? { supplier: 'Regional Distributor', leadTime: 5, unitCost: null };
        const reorderPoint = item.avgDailyConsumption * sup.leadTime + item.minThreshold;
        const targetStock = reorderPoint + item.avgDailyConsumption * 14;
        const rawSuggested = Math.max(0, targetStock - item.availableQty);
        const suggestedQty = rawSuggested === 0 ? 0 : Math.min(5000, Math.max(50, rawSuggested));

        const expDate = new Date();
        expDate.setDate(expDate.getDate() + sup.leadTime);

        let urgency: ProcurementUrgency = 'Low';
        if (item.availableQty < item.minThreshold * 0.6) urgency = 'Critical';
        else if (item.availableQty < reorderPoint) urgency = 'High';
        else if (item.availableQty < targetStock) urgency = 'Moderate';

        const hasSurplusPeer = inventory.some(
          (other) => other.medicineId === item.medicineId && other.facilityId !== item.facilityId && other.status === 'Surplus'
        );

        const options: ProcurementOptionComparison[] = [
          {
            option: 'Option A: Redistribute',
            feasible: hasSurplusPeer,
            timeline: hasSurplusPeer ? '4–12 hours' : 'Unavailable',
            advantages: 'Fastest relief; reduces network-wide expiry waste.',
            risks: hasSurplusPeer ? 'Subject to cold-chain/transport capacity.' : 'No peer facility holds transferable surplus.',
          },
          {
            option: 'Option B: Purchase',
            feasible: true,
            timeline: `${sup.leadTime} days`,
            advantages: 'Restores full target stock with fresh shelf life.',
            risks: `Lead time (${sup.leadTime}d) may lag behind immediate consumption.`,
          },
          {
            option: 'Option C: Wait for Incoming',
            feasible: false,
            timeline: 'No active PO',
            advantages: 'Zero additional procurement spend.',
            risks: 'High risk of stockout if no incoming shipment is scheduled.',
          },
        ];

        const id = `PO-${item.id}`;
        return {
          id,
          medicineId: item.medicineId,
          medicineName: item.medicineName,
          facilityName: item.facilityName,
          usableStock: item.availableQty,
          reorderPoint,
          targetStock,
          suggestedQty,
          supplier: sup.supplier,
          leadTimeDays: sup.leadTime,
          expectedReplenishmentDate: expDate.toISOString().slice(0, 10),
          unitCostUsd: sup.unitCost,
          estimatedCostUsd: sup.unitCost !== null ? sup.unitCost * suggestedQty : null,
          urgency,
          status: statusOverrides[id] ?? 'Draft',
          options,
        };
      })
      .filter((r) => r.suggestedQty > 0);
  },

  setDraftStatus(id: string, status: DraftOrderStatus): void {
    statusOverrides = { ...statusOverrides, [id]: status };
  },
};
