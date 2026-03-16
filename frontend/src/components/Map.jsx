import React, { useEffect, useState, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMapEvent, useMap } from 'react-leaflet';
import L from 'leaflet';
import '../styles/Map.css';

// Fix für Standard-Icon in Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

/**
 * Marker mit Nummer und Drag-Handler
 */
function NumberedMarker({ stage, onDrag, onStageClick }) {
  const markerRef = React.useRef(null);

  const handleDragEnd = () => {
    if (markerRef.current) {
      const position = markerRef.current.getLatLng();
      onDrag(stage.id, {
        lat: position.lat,
        lng: position.lng,
      });
    }
  };

  return (
    <Marker
      ref={markerRef}
      position={[stage.lat, stage.lng]}
      draggable={true}
      eventHandlers={{
        dragend: handleDragEnd,
        click: () => onStageClick(stage.id),
      }}
      icon={L.divIcon({
        className: 'numbered-marker',
        html: `<div class="marker-number">${stage.order + 1}</div>`,
        iconSize: [40, 40],
        iconAnchor: [20, 40],
        popupAnchor: [0, -40],
      })}
    >
      <Popup>
        <div className="stage-popup">
          <h4>{stage.name}</h4>
          <p>
            {stage.startDate} bis {stage.endDate}
          </p>
          <p>Lat: {stage.lat.toFixed(4)}, Lng: {stage.lng.toFixed(4)}</p>
        </div>
      </Popup>
    </Marker>
  );
}

/**
 * MapClickHandler - erfasst Clicks auf die Karte
 */
function MapClickHandler({ onMapClick }) {
  useMapEvent('click', (e) => {
    console.log('🖱️ MapClickHandler raw event:', e);
    console.log('🖱️ MapClickHandler - latlng:', e.latlng);
    console.log('🖱️ MapClickHandler - Click at: lat =', e.latlng.lat, 'lng =', e.latlng.lng);
    onMapClick(e.latlng.lat, e.latlng.lng);
  });

  return null;
}

/**
 * MapBoundsFitter - zentriert die Karte auf alle Stages
 */
function MapBoundsFitter({ stages }) {
  const map = useMap();

  useEffect(() => {
    if (stages.length > 0) {
      const bounds = stages.map((s) => [s.lat, s.lng]);
      // fitBounds mit padding für bessere Sichtbarkeit
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [stages, map]);

  return null;
}

/**
 * Map-Komponente mit Leaflet
 */
export default function Map({
  stages = [],
  onMapClick,
  onStageMarkerDrag,
  onStageMarkerClick,
  center = [51.505, -0.09], // Default: London
  zoom = 6,
}) {
  const [mapCenter, setMapCenter] = useState(center);

  // Auto-zoom wenn Stages sich ändern
  useEffect(() => {
    if (stages.length > 0) {
      const lats = stages.map((s) => s.lat);
      const lngs = stages.map((s) => s.lng);
      const minLat = Math.min(...lats);
      const maxLat = Math.max(...lats);
      const minLng = Math.min(...lngs);
      const maxLng = Math.max(...lngs);

      // Berechne Center
      const centerLat = (minLat + maxLat) / 2;
      const centerLng = (minLng + maxLng) / 2;
      setMapCenter([centerLat, centerLng]);
    }
  }, [stages]);

  // Polyline verbindet alle Stages
  const polylinePositions = stages.map((s) => [s.lat, s.lng]);

  return (
    <div className="map-container">
      <MapContainer center={mapCenter} zoom={zoom} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          maxZoom={19}
        />

        {/* Fit bounds helper */}
        <MapBoundsFitter stages={stages} />

        {/* Polyline zwischen allen Stages */}
        {polylinePositions.length > 1 && (
          <Polyline positions={polylinePositions} color="blue" weight={3} opacity={0.7} dashArray="5, 5" />
        )}

        {/* Marker für jede Stage */}
        {stages.map((stage) => {
          console.log('📍 Rendering marker for stage:', stage.name, 'at', stage.lat, ',', stage.lng);
          return (
            <NumberedMarker
              key={stage.id}
              stage={stage}
              onDrag={onStageMarkerDrag}
              onStageClick={onStageMarkerClick}
            />
          );
        })}

        {/* Click-Handler */}
        <MapClickHandler onMapClick={onMapClick} />
      </MapContainer>

      {/* Instruction-Text */}
      <div className="map-instruction">Klicken Sie auf eine Position, um eine neue Etappe zu erstellen</div>
    </div>
  );
}
