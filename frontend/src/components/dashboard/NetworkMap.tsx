import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { FACILITIES, type FacilityNode } from '../../data/commandCenterData';
import { Badge, Card } from '../ui';

const STATUS_COLORS: Record<FacilityNode['status'], string> = {
  Healthy: '#72F1D3',
  Attention: '#D7F36B',
  Critical: '#FF806B',
};

export function NetworkMap() {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const [selectedFacility, setSelectedFacility] = useState<FacilityNode>(FACILITIES[1]);

  useEffect(() => {
    if (!mapRef.current || leafletMapRef.current) return;

    const map = L.map(mapRef.current, {
      center: [40.728, -73.975],
      zoom: 12,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap &copy; CARTO',
    }).addTo(map);

    FACILITIES.forEach((facility) => {
      const marker = L.circleMarker([facility.lat, facility.lng], {
        radius: 10,
        fillColor: STATUS_COLORS[facility.status],
        color: '#17172B',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.92,
      }).addTo(map);

      marker.bindPopup(
        `<strong>${facility.name}</strong><br/>Status: ${facility.status}<br/>Availability: ${facility.availabilityPct}%`
      );
      marker.on('click', () => setSelectedFacility(facility));
    });

    leafletMapRef.current = map;

    return () => {
      map.remove();
      leafletMapRef.current = null;
    };
  }, []);

  return (
    <Card padding="1.35rem">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div>
          <div className="metric-label">Geospatial Network</div>
          <h2 className="section-heading" style={{ marginTop: '0.2rem' }}>
            Connected Healthcare Facility Map
          </h2>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <Badge variant="mint">Healthy</Badge>
          <Badge variant="lime">Attention</Badge>
          <Badge variant="coral">Critical</Badge>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
        <div
          ref={mapRef}
          style={{
            height: '280px',
            borderRadius: 'var(--radius-control)',
            border: '1px solid var(--color-border)',
            overflow: 'hidden',
          }}
        />

        <div
          style={{
            padding: '1rem',
            borderRadius: 'var(--radius-control)',
            backgroundColor: 'var(--color-bg-muted)',
            border: '1px solid var(--color-border)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '0.75rem',
          }}
        >
          <div>
            <div className="metric-label">Selected Facility</div>
            <h3 className="section-heading" style={{ marginTop: '0.25rem' }}>
              {selectedFacility.name}
            </h3>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>
              {selectedFacility.id} • {selectedFacility.type} • {selectedFacility.region}
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div>
              <div className="metric-label">Readiness</div>
              <div className="tabular-nums font-display" style={{ fontSize: '1.35rem', fontWeight: 700 }}>
                {selectedFacility.readinessScore}%
              </div>
            </div>
            <div>
              <div className="metric-label">Availability</div>
              <div className="tabular-nums font-display" style={{ fontSize: '1.35rem', fontWeight: 700 }}>
                {selectedFacility.availabilityPct}%
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Badge
              variant={
                selectedFacility.status === 'Healthy'
                  ? 'mint'
                  : selectedFacility.status === 'Attention'
                  ? 'lime'
                  : 'coral'
              }
            >
              {selectedFacility.status}
            </Badge>
            <span style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>
              {selectedFacility.activeAlerts} active alert(s)
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}
