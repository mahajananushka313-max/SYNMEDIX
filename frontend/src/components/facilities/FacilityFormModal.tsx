import { useEffect, useState, type FormEvent } from 'react';
import type { FacilityHealthStatus, FacilityRecord, FacilityType } from '../../types';
import { Button, Input, Modal, Select } from '../ui';

interface FacilityFormModalProps {
  isOpen: boolean;
  initialData: FacilityRecord | null;
  onClose: () => void;
  onSave: (data: {
    name: string;
    type: FacilityType;
    city: string;
    address: string;
    lat: number;
    lng: number;
    contact: string;
    storageCapacity: number;
    medicinesTracked: number;
    healthStatus: FacilityHealthStatus;
  }) => void;
}

const FACILITY_TYPES: FacilityType[] = [
  'Government Hospital',
  'Private Hospital',
  'Community Health Centre',
  'Primary Health Centre',
  'District Medical Store',
  'Central Medical Warehouse',
];

export function FacilityFormModal({ isOpen, initialData, onClose, onSave }: FacilityFormModalProps) {
  const [name, setName] = useState('');
  const [type, setType] = useState<FacilityType>('Government Hospital');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [lat, setLat] = useState('40.7300');
  const [lng, setLng] = useState('-73.9700');
  const [contact, setContact] = useState('');
  const [storageCapacity, setStorageCapacity] = useState('25000');
  const [medicinesTracked, setMedicinesTracked] = useState('80');
  const [healthStatus, setHealthStatus] = useState<FacilityHealthStatus>('Healthy');
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setType(initialData.type);
      setCity(initialData.city);
      setAddress(initialData.address);
      setLat(String(initialData.lat));
      setLng(String(initialData.lng));
      setContact(initialData.contact);
      setStorageCapacity(String(initialData.storageCapacity));
      setMedicinesTracked(String(initialData.medicinesTracked));
      setHealthStatus(initialData.healthStatus);
    } else {
      setName('');
      setType('Government Hospital');
      setCity('');
      setAddress('');
      setLat('40.7300');
      setLng('-73.9700');
      setContact('');
      setStorageCapacity('25000');
      setMedicinesTracked('80');
      setHealthStatus('Healthy');
    }
    setError('');
  }, [initialData, isOpen]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !city.trim() || !address.trim() || !contact.trim()) {
      setError('Please fill in all required facility fields.');
      return;
    }
    const parsedLat = Number(lat);
    const parsedLng = Number(lng);
    const parsedCap = Number(storageCapacity);
    const parsedMeds = Number(medicinesTracked);

    if (Number.isNaN(parsedLat) || Number.isNaN(parsedLng) || parsedCap <= 0 || parsedMeds < 0) {
      setError('Please enter valid coordinates and positive capacity values.');
      return;
    }

    onSave({
      name: name.trim(),
      type,
      city: city.trim(),
      address: address.trim(),
      lat: parsedLat,
      lng: parsedLng,
      contact: contact.trim(),
      storageCapacity: parsedCap,
      medicinesTracked: parsedMeds,
      healthStatus,
    });
    onClose();
  };

  return (
    <Modal isOpen={isOpen} title={initialData ? 'Edit Healthcare Facility' : 'Add Healthcare Facility'} onClose={onClose}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        {error && (
          <div style={{ padding: '0.6rem 0.85rem', borderRadius: '8px', backgroundColor: 'rgba(255,128,107,0.16)', color: '#B8321F', fontSize: '0.8rem', fontWeight: 600 }}>
            {error}
          </div>
        )}

        <Input label="Facility Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Northside General Hospital" />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <Select label="Facility Type" value={type} onChange={(e) => setType(e.target.value as FacilityType)}>
            {FACILITY_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </Select>

          <Select label="Health Status" value={healthStatus} onChange={(e) => setHealthStatus(e.target.value as FacilityHealthStatus)}>
            <option value="Healthy">Healthy</option>
            <option value="Attention">Attention</option>
            <option value="Critical">Critical</option>
          </Select>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <Input label="City" value={city} onChange={(e) => setCity(e.target.value)} placeholder="New York" />
          <Input label="Contact" value={contact} onChange={(e) => setContact(e.target.value)} placeholder="+1 (212) 555-0100" />
        </div>

        <Input label="Address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street address & district" />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <Input label="Latitude" value={lat} onChange={(e) => setLat(e.target.value)} />
          <Input label="Longitude" value={lng} onChange={(e) => setLng(e.target.value)} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <Input label="Storage Capacity (units)" type="number" value={storageCapacity} onChange={(e) => setStorageCapacity(e.target.value)} />
          <Input label="Medicines Tracked" type="number" value={medicinesTracked} onChange={(e) => setMedicinesTracked(e.target.value)} />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', marginTop: '0.5rem' }}>
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary">{initialData ? 'Save Changes' : 'Add Facility'}</Button>
        </div>
      </form>
    </Modal>
  );
}
