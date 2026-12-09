import type { BatchRecord, MedicineInventoryItem, StockLedgerEntry, StockStatus } from '../types';

const computeStatus = (available: number, minThreshold: number, daysRemaining: number): StockStatus => {
  if (daysRemaining <= 5 || available < minThreshold * 0.5) return 'Critical';
  if (available < minThreshold || daysRemaining <= 12) return 'Low';
  if (available > minThreshold * 2.5) return 'Surplus';
  return 'Optimal';
};

const INITIAL_INVENTORY: MedicineInventoryItem[] = [
  {
    id: 'INV-1',
    medicineId: 'MED-001',
    medicineName: 'Amoxicillin 500mg',
    genericName: 'Amoxicillin Trihydrate',
    strength: '500mg',
    dosageForm: 'Capsule',
    category: 'Antibiotics',
    facilityId: 'FAC-102',
    facilityName: 'City General Hospital',
    availableQty: 180,
    reservedQty: 40,
    minThreshold: 400,
    avgDailyConsumption: 45,
    daysRemaining: 4,
    status: 'Critical',
  },
  {
    id: 'INV-2',
    medicineId: 'MED-001',
    medicineName: 'Amoxicillin 500mg',
    genericName: 'Amoxicillin Trihydrate',
    strength: '500mg',
    dosageForm: 'Capsule',
    category: 'Antibiotics',
    facilityId: 'FAC-103',
    facilityName: 'Central Medical Warehouse',
    availableQty: 2400,
    reservedQty: 200,
    minThreshold: 800,
    avgDailyConsumption: 60,
    daysRemaining: 40,
    status: 'Surplus',
  },
  {
    id: 'INV-3',
    medicineId: 'MED-002',
    medicineName: 'Insulin Glargine',
    genericName: 'Insulin Glargine',
    strength: '100U/mL',
    dosageForm: 'Injection Pen',
    category: 'Endocrinology',
    facilityId: 'FAC-104',
    facilityName: 'St. Jude Community Clinic',
    availableQty: 95,
    reservedQty: 15,
    minThreshold: 120,
    avgDailyConsumption: 12,
    daysRemaining: 8,
    status: 'Low',
  },
  {
    id: 'INV-4',
    medicineId: 'MED-003',
    medicineName: 'Ceftriaxone 1g',
    genericName: 'Ceftriaxone Sodium',
    strength: '1g',
    dosageForm: 'IV Vial',
    category: 'Antibiotics',
    facilityId: 'FAC-101',
    facilityName: 'Metro General Hospital',
    availableQty: 620,
    reservedQty: 50,
    minThreshold: 300,
    avgDailyConsumption: 25,
    daysRemaining: 25,
    status: 'Optimal',
  },
  {
    id: 'INV-5',
    medicineId: 'MED-004',
    medicineName: 'Saline 0.9% IV',
    genericName: 'Sodium Chloride',
    strength: '0.9% 500mL',
    dosageForm: 'IV Bag',
    category: 'Fluids & Electrolytes',
    facilityId: 'FAC-105',
    facilityName: 'Harborview Private Medical',
    availableQty: 1450,
    reservedQty: 100,
    minThreshold: 500,
    avgDailyConsumption: 70,
    daysRemaining: 21,
    status: 'Surplus',
  },
];

const INITIAL_BATCHES: BatchRecord[] = [
  {
    batchId: 'BAT-8842',
    medicineId: 'MED-003',
    medicineName: 'Ceftriaxone 1g',
    facilityId: 'FAC-101',
    facilityName: 'Metro General Hospital',
    quantity: 180,
    mfgDate: '2025-01-15',
    expiryDate: '2027-01-02',
    supplier: 'MedCore Pharma',
    storageReq: '15–25°C Dry',
    status: 'Expiring Soon',
  },
  {
    batchId: 'BAT-9014',
    medicineId: 'MED-003',
    medicineName: 'Ceftriaxone 1g',
    facilityId: 'FAC-101',
    facilityName: 'Metro General Hospital',
    quantity: 440,
    mfgDate: '2025-08-10',
    expiryDate: '2027-08-10',
    supplier: 'MedCore Pharma',
    storageReq: '15–25°C Dry',
    status: 'Active',
  },
  {
    batchId: 'BAT-7731',
    medicineId: 'MED-001',
    medicineName: 'Amoxicillin 500mg',
    facilityId: 'FAC-102',
    facilityName: 'City General Hospital',
    quantity: 180,
    mfgDate: '2025-04-01',
    expiryDate: '2027-04-01',
    supplier: 'Apex Generics',
    storageReq: 'Room Temp',
    status: 'Active',
  },
  {
    batchId: 'BAT-6619',
    medicineId: 'MED-002',
    medicineName: 'Insulin Glargine',
    facilityId: 'FAC-104',
    facilityName: 'St. Jude Community Clinic',
    quantity: 95,
    mfgDate: '2025-06-20',
    expiryDate: '2027-02-15',
    supplier: 'BioCold Therapeutics',
    storageReq: '2–8°C Cold Chain',
    status: 'Active',
  },
  {
    batchId: 'BAT-5502',
    medicineId: 'MED-001',
    medicineName: 'Amoxicillin 500mg',
    facilityId: 'FAC-103',
    facilityName: 'Central Medical Warehouse',
    quantity: 2400,
    mfgDate: '2025-09-01',
    expiryDate: '2027-09-01',
    supplier: 'Apex Generics',
    storageReq: 'Room Temp',
    status: 'Active',
  },
];

const INITIAL_LEDGER: StockLedgerEntry[] = [
  {
    id: 'LED-1001',
    timestamp: '2026-12-09 14:20',
    medicineId: 'MED-001',
    facilityId: 'FAC-102',
    batchId: 'BAT-7731',
    action: 'Consumption',
    delta: -45,
    note: 'Daily inpatient ward dispensing',
  },
  {
    id: 'LED-1002',
    timestamp: '2026-12-09 11:05',
    medicineId: 'MED-003',
    facilityId: 'FAC-101',
    batchId: 'BAT-8842',
    action: 'Reserve',
    delta: 50,
    note: 'Reserved for surgical unit',
  },
];

let inventoryStore = [...INITIAL_INVENTORY];
let batchStore = [...INITIAL_BATCHES];
let ledgerStore = [...INITIAL_LEDGER];

export const inventoryService = {
  getInventory: (): MedicineInventoryItem[] => [...inventoryStore],
  getBatches: (): BatchRecord[] =>
    [...batchStore].sort((a, b) => a.expiryDate.localeCompare(b.expiryDate)),
  getLedger: (): StockLedgerEntry[] => [...ledgerStore],

  getFefoBatches(medicineId: string, facilityId: string): BatchRecord[] {
    return batchStore
      .filter((b) => b.medicineId === medicineId && b.facilityId === facilityId && b.quantity > 0)
      .sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));
  },

  recordConsumption(itemId: string, qty: number, note: string): { ok: boolean; error?: string } {
    if (qty <= 0) return { ok: false, error: 'Quantity must be greater than zero.' };
    const item = inventoryStore.find((i) => i.id === itemId);
    if (!item) return { ok: false, error: 'Inventory record not found.' };
    if (qty > item.availableQty) {
      return { ok: false, error: `Insufficient available stock (${item.availableQty} units available).` };
    }

    let remainingToDeduct = qty;
    const fefoBatches = this.getFefoBatches(item.medicineId, item.facilityId);
    for (const batch of fefoBatches) {
      if (remainingToDeduct <= 0) break;
      const take = Math.min(batch.quantity, remainingToDeduct);
      batch.quantity -= take;
      if (batch.quantity === 0) batch.status = 'Depleted';
      remainingToDeduct -= take;

      ledgerStore = [
        {
          id: `LED-${1000 + ledgerStore.length + 1}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          medicineId: item.medicineId,
          facilityId: item.facilityId,
          batchId: batch.batchId,
          action: 'Consumption',
          delta: -take,
          note: note || 'FEFO consumption',
        },
        ...ledgerStore,
      ];
    }

    const newAvailable = item.availableQty - qty;
    const newDays = Math.max(0, Math.round(newAvailable / Math.max(1, item.avgDailyConsumption)));
    inventoryStore = inventoryStore.map((i) =>
      i.id === itemId
        ? {
            ...i,
            availableQty: newAvailable,
            daysRemaining: newDays,
            status: computeStatus(newAvailable, i.minThreshold, newDays),
          }
        : i
    );
    return { ok: true };
  },

  registerBatch(
    itemId: string,
    batchId: string,
    qty: number,
    expiryDate: string,
    supplier: string,
    storageReq: string
  ): { ok: boolean; error?: string } {
    if (qty <= 0 || !batchId.trim() || !expiryDate) {
      return { ok: false, error: 'Valid batch ID, positive quantity, and expiry date are required.' };
    }
    const item = inventoryStore.find((i) => i.id === itemId);
    if (!item) return { ok: false, error: 'Inventory record not found.' };

    const newBatch: BatchRecord = {
      batchId: batchId.trim().toUpperCase(),
      medicineId: item.medicineId,
      medicineName: item.medicineName,
      facilityId: item.facilityId,
      facilityName: item.facilityName,
      quantity: qty,
      mfgDate: new Date().toISOString().slice(0, 10),
      expiryDate,
      supplier: supplier.trim() || 'Verified Supplier',
      storageReq: storageReq.trim() || 'Room Temp',
      status: 'Active',
    };
    batchStore = [newBatch, ...batchStore];

    const newAvailable = item.availableQty + qty;
    const newDays = Math.round(newAvailable / Math.max(1, item.avgDailyConsumption));
    inventoryStore = inventoryStore.map((i) =>
      i.id === itemId
        ? {
            ...i,
            availableQty: newAvailable,
            daysRemaining: newDays,
            status: computeStatus(newAvailable, i.minThreshold, newDays),
          }
        : i
    );

    ledgerStore = [
      {
        id: `LED-${1000 + ledgerStore.length + 1}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        medicineId: item.medicineId,
        facilityId: item.facilityId,
        batchId: newBatch.batchId,
        action: 'Incoming',
        delta: qty,
        note: `Registered batch from ${newBatch.supplier}`,
      },
      ...ledgerStore,
    ];
    return { ok: true };
  },

  reserveStock(itemId: string, qty: number): { ok: boolean; error?: string } {
    const item = inventoryStore.find((i) => i.id === itemId);
    if (!item) return { ok: false, error: 'Inventory record not found.' };
    if (qty <= 0 || qty > item.availableQty) {
      return { ok: false, error: 'Invalid reservation quantity.' };
    }
    const newAvailable = item.availableQty - qty;
    const newReserved = item.reservedQty + qty;
    const newDays = Math.round(newAvailable / Math.max(1, item.avgDailyConsumption));
    inventoryStore = inventoryStore.map((i) =>
      i.id === itemId
        ? {
            ...i,
            availableQty: newAvailable,
            reservedQty: newReserved,
            daysRemaining: newDays,
            status: computeStatus(newAvailable, i.minThreshold, newDays),
          }
        : i
    );
    ledgerStore = [
      {
        id: `LED-${1000 + ledgerStore.length + 1}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        medicineId: item.medicineId,
        facilityId: item.facilityId,
        batchId: 'FEFO-POOL',
        action: 'Reserve',
        delta: qty,
        note: 'Stock reserved for clinical allocation',
      },
      ...ledgerStore,
    ];
    return { ok: true };
  },

  releaseReservation(itemId: string, qty: number): { ok: boolean; error?: string } {
    const item = inventoryStore.find((i) => i.id === itemId);
    if (!item) return { ok: false, error: 'Inventory record not found.' };
    if (qty <= 0 || qty > item.reservedQty) {
      return { ok: false, error: 'Cannot release more than reserved quantity.' };
    }
    const newAvailable = item.availableQty + qty;
    const newReserved = item.reservedQty - qty;
    const newDays = Math.round(newAvailable / Math.max(1, item.avgDailyConsumption));
    inventoryStore = inventoryStore.map((i) =>
      i.id === itemId
        ? {
            ...i,
            availableQty: newAvailable,
            reservedQty: newReserved,
            daysRemaining: newDays,
            status: computeStatus(newAvailable, i.minThreshold, newDays),
          }
        : i
    );
    ledgerStore = [
      {
        id: `LED-${1000 + ledgerStore.length + 1}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        medicineId: item.medicineId,
        facilityId: item.facilityId,
        batchId: 'FEFO-POOL',
        action: 'Release',
        delta: qty,
        note: 'Released reserved stock back to available pool',
      },
      ...ledgerStore,
    ];
    return { ok: true };
  },
};
