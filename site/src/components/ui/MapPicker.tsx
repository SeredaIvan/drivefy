'use client';

import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in Leaflet + Next.js
const defaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

interface MapPickerProps {
  value?: string; // Format: "lat, lng"
  onChange?: (value: string) => void;
  onLocationData?: (data: { address: string; city: string }) => void;
}

// Helper to sync map view with external value changes
function MapController({ position }: { position: [number, number] | null }) {
  const map = useMap();

  useEffect(() => {
    if (position) {
      map.flyTo(position, 15);
      // Important: fix Leaflet size issues inside modals/animations
      setTimeout(() => {
        map.invalidateSize();
      }, 300);
    }
  }, [position, map]);

  return null;
}

function LocationMarker({
  position,
  setPosition,
  onLocationData,
}: {
  position: [number, number] | null;
  setPosition: (pos: [number, number]) => void;
  onLocationData?: (data: { address: string; city: string }) => void;
}) {
  const map = useMap();

  useMapEvents({
    async click(e) {
      const newPos: [number, number] = [e.latlng.lat, e.latlng.lng];
      setPosition(newPos);
      map.flyTo(e.latlng, map.getZoom());

      if (onLocationData) {
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${newPos[0]}&lon=${newPos[1]}&format=json&addressdetails=1&accept-language=uk`,
          );
          const data = await response.json();

          if (data && data.address) {
            const city =
              data.address.city ||
              data.address.town ||
              data.address.village ||
              data.address.suburb ||
              '';
            const road = data.address.road || '';
            const houseNumber = data.address.house_number || '';
            const fullAddress = `${road}${houseNumber ? ' ' + houseNumber : ''}`.trim();

            onLocationData({
              address: fullAddress,
              city: city,
            });
          }
        } catch (error) {
          console.error('Geocoding failed:', error);
        }
      }
    },
  });

  return position === null ? null : <Marker position={position} icon={defaultIcon} />;
}

export default function MapPicker({ value, onChange, onLocationData }: MapPickerProps) {
  const [position, setPosition] = useState<[number, number] | null>(null);

  // Parse value from props
  useEffect(() => {
    if (value && typeof value === 'string') {
      const parts = value.split(',').map((p) => parseFloat(p.trim()));
      if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
        // Only update if significantly different to avoid loops
        if (
          !position ||
          Math.abs(position[0] - parts[0]) > 0.0001 ||
          Math.abs(position[1] - parts[1]) > 0.0001
        ) {
          setPosition([parts[0], parts[1]]);
        }
      }
    } else if (!value) {
      setPosition(null);
    }
  }, [value, position]);

  const handleSetPosition = (pos: [number, number]) => {
    setPosition(pos);
    if (onChange) {
      onChange(`${pos[0].toFixed(6)}, ${pos[1].toFixed(6)}`);
    }
  };

  // Fixed initial center to avoid re-creation of MapContainer
  const initialCenter: [number, number] = [50.4501, 30.5234];

  return (
    <div className="h-[300px] w-full rounded-xl overflow-hidden border border-gray-200 mt-2 relative z-0">
      <MapContainer
        center={initialCenter}
        zoom={11}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapController position={position} />
        <LocationMarker
          position={position}
          setPosition={handleSetPosition}
          onLocationData={onLocationData}
        />
      </MapContainer>
    </div>
  );
}
