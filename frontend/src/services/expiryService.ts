import { inventoryService } from './inventoryService';

export type ExpiryCategory =
  | 'Expired'
  | '0–7 Days'
  | '8–15 Days'
  | '16–30 Days'
  | '31–60 Days'
  | 'Safe (>60 Days)';

export interface ExpiryBatchAnalysis {
  batchId: string;
  medicineId: string;
  medicineName: string;
  facilityId: string;
  facilityName: string;
  quantity: number;
  expiryDate: string;
  daysRemaining: number;
  storageReq: string;
  category: ExpiryCategory;
  unitCostUsd: number | null;
  valueAtRiskUsd: number | null;
  safetyEligible: boolean;
  safetyNote: string;
}

const UNIT_COST_MAP: Record<string, number> = {
  'MED-001': 12,
  'MED-002': 48,
  'MED-003': 28,
  'MED-004': 6,
};

export const expiryService = {
  analyze(minDestinationShelfLifeDays = 14): ExpiryBatchAnalysis[] {
    const batches = inventoryService.getBatches();
    const today = new Date();

    return batches.map((b) => {
      const exp = new Date(b.expiryDate);
      const diffDays = Math.ceil((exp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

      let category: ExpiryCategory = 'Safe (>60 Days)';
      if (diffDays <= 0) category = 'Expired';
      else if (diffDays <= 7) category = '0–7 Days';
      else if (diffDays <= 15) category = '8–15 Days';
      else if (diffDays <= 30) category = '16–30 Days';
      else if (diffDays <= 60) category = '31–60 Days';

      const unitCostUsd = UNIT_COST_MAP[b.medicineId] ?? null;
      const valueAtRiskUsd = unitCostUsd !== null ? unitCostUsd * b.quantity : null;

      let safetyEligible = true;
      let safetyNote = 'Eligible for redistribution (subject to human approval)';
      if (diffDays <= 0) {
        safetyEligible = false;
        safetyNote = 'Blocked: Expired medicine cannot be transferred.';
      } else if (diffDays < minDestinationShelfLifeDays) {
        safetyEligible = false;
        safetyNote = `Blocked: Remaining shelf life (${diffDays}d) is below ${minDestinationShelfLifeDays}d minimum.`;
      }

      return {
        batchId: b.batchId,
        medicineId: b.medicineId,
        medicineName: b.medicineName,
        facilityId: b.facilityId,
        facilityName: b.facilityName,
        quantity: b.quantity,
        expiryDate: b.expiryDate,
        daysRemaining: diffDays,
        storageReq: b.storageReq,
        category,
        unitCostUsd,
        valueAtRiskUsd,
        safetyEligible,
        safetyNote,
      };
    });
  },
};
