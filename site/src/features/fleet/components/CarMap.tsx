'use client';

import React, { useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons
const carIcon = L.divIcon({
  html: `<div class="bg-brand-accent p-2 rounded-full border-2 border-white shadow-lg text-white">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
            <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42.99L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z"/>
          </svg>
        </div>`,
  className: 'custom-div-icon',
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

interface CarMapProps {
  location: string; // "lat, lng"
  pointName: string;
}

export default function CarMap({ location, pointName }: CarMapProps) {
  const position = useMemo(() => {
    const parts = location?.split(',').map(p => parseFloat(p.trim()));
    return (parts?.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) 
      ? [parts[0], parts[1]] as [number, number]
      : [50.4501, 30.5234] as [number, number];
  }, [location]);

  return (
    <div className="h-full w-full relative z-0">
      <MapContainer 
        center={position} 
        zoom={14} 
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={position} icon={carIcon}>
          <Popup>
            <div className="p-1 font-bold text-brand-navy">{pointName}</div>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}
