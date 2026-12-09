import { inventoryService } from './inventoryService';

export type StockoutRiskTier = 'Critical' | 'High' | 'Moderate' | 'Low';

export interface StockoutThresholds {
  criticalDays: number;
  highDays: number;
  moderateDays: number;
}

export interface StockoutRecord {
  id: string;
  medicineId: string;
  medicineName: string;
  facilityId: string;
  facilityName: string;
  usableStock: number;
  reservedStock: number;
  incomingStock: number;
  safetyStock: number;
  predictedDailyConsumption: number;
  leadTimeDays: number;
  daysRemaining: number;
  estimatedStockoutDate: string;
  riskTier: StockoutRiskTier;
  recommendedAction: 'Request Redistribution' | 'Initiate Procurement' | 'Review Consumption' | 'Monitor';
  explanation: string;
  surplusFacilities: { facilityName: string; availableQty: number }[];
}

const LEAD_TIME_MAP: Record<string, number> = {
  'FAC-101': 4,
  'FAC-102': 6,
  'FAC-103': 3,
  'FAC-104': 7,
  'FAC-105': 5,
};

const INCOMING_MAP: Record<string, number> = {
  'INV-1': 0,
  'INV-2': 500,
  'INV-3': 60,
  'INV-4': 0,
  'INV-5': 0,
};

export const stockoutService = {
  evaluate(thresholds: StockoutThresholds): StockoutRecord[] {
    const allInventory = inventoryService.getInventory();

    return allInventory
      .map((item) => {
        const daily = Math.max(1, item.avgDailyConsumption);
        const daysRemaining = Math.round((item.availableQty / daily) * 10) / 10;
        const leadTimeDays = LEAD_TIME_MAP[item.facilityId] ?? 5;
        const incomingStock = INCOMING_MAP[item.id] ?? 0;

        const stockoutDate = new Date();
        stockoutDate.setDate(stockoutDate.getDate() + Math.ceil(daysRemaining));

        let riskTier: StockoutRiskTier = 'Low';
        if (daysRemaining <= thresholds.criticalDays || daysRemaining < leadTimeDays) {
          riskTier = 'Critical';
        } else if (daysRemaining <= thresholds.highDays) {
          riskTier = 'High';
        } else if (daysRemaining <= thresholds.moderateDays) {
          riskTier = 'Moderate';
        }

        const surplusFacilities = allInventory
          .filter((other) => other.medicineId === item.medicineId && other.facilityId !== item.facilityId && other.availableQty > other.minThreshold * 1.5)
          .map((other) => ({ facilityName: other.facilityName, availableQty: other.availableQty }));

        const recommendedAction: StockoutRecord['recommendedAction'] =
          riskTier === 'Critical'
            ? surplusFacilities.length > 0
              ? 'Request Redistribution'
              : 'Initiate Procurement'
            : riskTier === 'High'
            ? 'Initiate Procurement'
            : riskTier === 'Moderate'
            ? 'Review Consumption'
            : 'Monitor';

        const explanation =
          `${item.medicineName} at ${item.facilityName} has ${item.availableQty} usable units ` +
          `(${item.reservedQty} reserved excluded) against a predicted consumption of ${daily} units/day, ` +
          `yielding ${daysRemaining} days of coverage. ` +
          (daysRemaining < leadTimeDays
            ? `Replenishment lead time (${leadTimeDays} days) exceeds remaining coverage, creating an immediate stockout risk.`
            : `Replenishment lead time is ${leadTimeDays} days with ${incomingStock} incoming units scheduled.`);

        return {
          id: item.id,
          medicineId: item.medicineId,
          medicineName: item.medicineName,
          facilityId: item.facilityId,
          facilityName: item.facilityName,
          usableStock: item.availableQty,
          reservedStock: item.reservedQty,
          incomingStock,
          safetyStock: item.minThreshold,
          predictedDailyConsumption: daily,
          leadTimeDays,
          daysRemaining,
          estimatedStockoutDate: stockoutDate.toISOString().slice(0, 10),
          riskTier,
          recommendedAction,
          explanation,
          surplusFacilities,
        };
      })
      .sort((a, b) => a.daysRemaining - b.daysRemaining);
  },
};
