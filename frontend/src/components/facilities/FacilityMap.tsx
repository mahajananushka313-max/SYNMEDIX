import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import type { FacilityHealthStatus, FacilityRecord } from '../../types';
import { facilityService } from '../../services/facilityService';
import { Badge, Card, Select } from '../ui';

interface FacilityMapProps {
  facilities: FacilityRecord[];
  onSelectFacility: (facility: FacilityRecord) => void;
}

const STATUS_COLORS: Record<FacilityHealthStatus, string> = {
  Healthy: '#72F1D3',
  Attention: '#D7F36B',
  Critical: '#FF806B',
};

export function FacilityMap({ facilities, onSelectFacility }: FacilityMapProps) {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  const [originId, setOriginId] = useState<string>(facilities[0]?.id ?? '');
  const [destId, setDestId] = useState<string>(facilities[1]?.id ?? '');

  useEffect(() => {
    if (!mapRef.current || leafletMapRef.current) return;

    const map = L.map(mapRef.current, { center: [40.73, -73.97], zoom: 11 });
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap &copy; CARTO',
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    leafletMapRef.current = map;

    return () => {
      map.remove();
      leafletMapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const group = layerGroupRef.current;
    if (!group) return;
    group.clearLayers();

    facilities.forEach((f) => {
      const marker = L.circleMarker([f.lat, f.lng], {
        radius: 9,
        fillColor: STATUS_COLORS[f.healthStatus],
        color: '#17172B',
        weight: 2,
        opacity: f.active ? 1 : 0.4,
        fillOpacity: f.active ? 0.92 : 0.35,
      }).addTo(group);

      marker.bindPopup(`<strong>${f.name}</strong><br/>${f.type}<br/>Status: ${f.healthStatus}`);
      marker.on('click', () => onSelectFacility(f));
    });

    const origin = facilities.find((f) => f.id === originId);
    const dest = facilities.find((f) => f.id === destId);
    if (origin && dest && origin.id !== dest.id) {
      L.polyline(
        [
          [origin.lat, origin.lng],
          [dest.lat, dest.lng],
        ],
        { color: '#8C7CFF', weight: 2.5, dashArray: '6 6' }
      ).addTo(group);
    }
  }, [facilities, originId, destId, onSelectFacility]);

  const origin = facilities.find((f) => f.id === originId);
  const dest = facilities.find((f) => f.id === destId);
  const distanceKm = origin && dest && origin.id !== dest.id ? facilityService.calculateDistanceKm(origin, dest) : null;

  return (
    <Card padding="1.25rem">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
        <div>
          <div className="metric-label">Geospatial View</div>
          <h2 className="section-heading" style={{ marginTop: '0.15rem' }}>
            Facility Network &amp; Distance Calculator
          </h2>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
          <Select aria-label="Origin facility" value={originId} onChange={(e) => setOriginId(e.target.value)}>
            {facilities.map((f) => (
              <option key={f.id} value={f.id}>
                From: {f.name}
              </option>
            ))}
          </Select>

          <Select aria-label="Destination facility" value={destId} onChange={(e) => setDestId(e.target.value)}>
            {facilities.map((f) => (
              <option key={f.id} value={f.id}>
                To: {f.name}
              </option>
            ))}
          </Select>

          {distanceKm !== null && <Badge variant="iris">{distanceKm} km apart</Badge>}
        </div>
      </div>

      <div
        ref={mapRef}
        style={{
          height: '300px',
          borderRadius: 'var(--radius-control)',
          border: '1px solid var(--color-border)',
          overflow: 'hidden',
        }}
      />
    </Card>
  );
}
