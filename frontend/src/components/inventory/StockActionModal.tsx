import { useState, type FormEvent } from 'react';
import { inventoryService } from '../../services/inventoryService';
import type { MedicineInventoryItem } from '../../types';
import { Button, Input, Modal, Select } from '../ui';

interface StockActionModalProps {
  item: MedicineInventoryItem | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

type ActionMode = 'consume' | 'incoming' | 'reserve' | 'release';

export function StockActionModal({ item, onClose, onSuccess }: StockActionModalProps) {
  const [mode, setMode] = useState<ActionMode>('consume');
  const [qty, setQty] = useState('25');
  const [batchId, setBatchId] = useState('BAT-9901');
  const [expiryDate, setExpiryDate] = useState('2027-06-30');
  const [supplier, setSupplier] = useState('MedCore Pharma');
  const [storageReq, setStorageReq] = useState('Room Temp');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  if (!item) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const numQty = Number(qty);
    let result: { ok: boolean; error?: string } = { ok: false };

    if (mode === 'consume') {
      result = inventoryService.recordConsumption(item.id, numQty, note);
    } else if (mode === 'incoming') {
      result = inventoryService.registerBatch(item.id, batchId, numQty, expiryDate, supplier, storageReq);
    } else if (mode === 'reserve') {
      result = inventoryService.reserveStock(item.id, numQty);
    } else if (mode === 'release') {
      result = inventoryService.releaseReservation(item.id, numQty);
    }

    if (!result.ok) {
      setError(result.error || 'Operation failed');
      return;
    }

    onSuccess(`Updated ${item.medicineName} (${mode}) at ${item.facilityName}`);
    onClose();
  };

  return (
    <Modal isOpen={Boolean(item)} title={`Stock Action — ${item.medicineName}`} onClose={onClose}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        {error && (
          <div style={{ padding: '0.6rem 0.85rem', borderRadius: '8px', backgroundColor: 'rgba(255,128,107,0.16)', color: '#B8321F', fontSize: '0.8rem', fontWeight: 600 }}>
            {error}
          </div>
        )}

        <Select label="Action Type" value={mode} onChange={(e) => setMode(e.target.value as ActionMode)}>
          <option value="consume">Record Consumption (FEFO)</option>
          <option value="incoming">Register New Batch / Incoming Stock</option>
          <option value="reserve">Reserve Stock</option>
          <option value="release">Release Reservation</option>
        </Select>

        <Input label="Quantity (units)" type="number" min={1} value={qty} onChange={(e) => setQty(e.target.value)} />

        {mode === 'incoming' && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <Input label="Batch ID" value={batchId} onChange={(e) => setBatchId(e.target.value)} />
              <Input label="Expiry Date" type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <Input label="Supplier" value={supplier} onChange={(e) => setSupplier(e.target.value)} />
              <Input label="Storage Requirement" value={storageReq} onChange={(e) => setStorageReq(e.target.value)} />
            </div>
          </>
        )}

        {mode === 'consume' && (
          <Input label="Movement Note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Ward B dispensing" />
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', marginTop: '0.5rem' }}>
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary">Confirm Movement</Button>
        </div>
      </form>
    </Modal>
  );
}
