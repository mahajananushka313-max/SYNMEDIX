import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { facilityService } from '../../services/facilityService';
import type { RedistributionRecommendation } from '../../services/redistributionService';
import { Badge, Card } from '../ui';

interface RedistributionMapProps {
  selected: RedistributionRecommendation | null;
}

export function RedistributionMap({ selected }: RedistributionMapProps) {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const leafletRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!mapRef.current || leafletRef.current) return;
    const map = L.map(mapRef.current, { center: [40.73, -73.97], zoom: 11 });
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap &copy; CARTO',
    }).addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    leafletRef.current = map;

    return () => {
      map.remove();
      leafletRef.current = null;
      layerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const group = layerRef.current;
    if (!group) return;
    group.clearLayers();

    const facilities = facilityService.getAll();
    facilities.forEach((f) => {
      let color = '#72F1D3'; // Mint: healthy
      if (selected?.sourceFacilityId === f.id) color = '#8C7CFF'; // Iris: surplus source
      else if (selected?.destFacilityId === f.id || f.healthStatus === 'Critical') color = '#FF806B'; // Coral: shortage

      L.circleMarker([f.lat, f.lng], {
        radius: selected?.sourceFacilityId === f.id || selected?.destFacilityId === f.id ? 11 : 8,
        fillColor: color,
        color: '#17172B',
        weight: 2,
        fillOpacity: 0.92,
      })
        .bindPopup(`<strong>${f.name}</strong><br/>${f.type}`)
        .addTo(group);
    });

    if (selected) {
      const src = facilities.find((f) => f.id === selected.sourceFacilityId);
      const dst = facilities.find((f) => f.id === selected.destFacilityId);
      if (src && dst) {
        L.polyline(
          [
            [src.lat, src.lng],
            [dst.lat, dst.lng],
          ],
          { color: '#8C7CFF', weight: 3.5, dashArray: '8 6' }
        ).addTo(group);
      }
    }
  }, [selected]);

  return (
    <Card padding="1.25rem">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.85rem' }}>
        <div>
          <div className="metric-label">Redistribution Network Map</div>
          <h2 className="section-heading" style={{ marginTop: '0.15rem' }}>
            Surplus-to-Shortage Routing
          </h2>
        </div>
        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
          <Badge variant="mint">Healthy</Badge>
          <Badge variant="iris">Surplus Source</Badge>
          <Badge variant="coral">Critical Shortage</Badge>
        </div>
      </div>

      <div
        ref={mapRef}
        style={{
          height: '280px',
          borderRadius: 'var(--radius-control)',
          border: '1px solid var(--color-border)',
          overflow: 'hidden',
        }}
      />
    </Card>
  );
}
