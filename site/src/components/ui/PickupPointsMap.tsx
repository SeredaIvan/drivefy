'use client';

import React, { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { IPickupPoint } from '@common/types/locations';
import { ICollectionResponse } from '@common';

// Fix for default marker icons in Leaflet + Next.js
const salonIcon = L.divIcon({
  html: `<div class="bg-brand-accent p-2 rounded-full border-2 border-white shadow-lg text-white">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
            <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
          </svg>
        </div>`,
  className: 'custom-div-icon',
  iconSize: [40, 40],
  iconAnchor: [18, 18],
});

const parkingIcon = L.divIcon({
  html: `<div class="bg-brand-navy p-2 rounded-full border-2 border-white shadow-lg text-white">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
            <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42.99L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z"/>
          </svg>
        </div>`,
  className: 'custom-div-icon',
  iconSize: [40, 40],
  iconAnchor: [18, 18],
});

interface PickupPointsMapProps {
  points: ICollectionResponse<IPickupPoint> | IPickupPoint[];
  centerPoint?: string; // "lat, lng"
  zoom?: number;
}

function MapController({ points, centerPoint }: { points: IPickupPoint[]; centerPoint?: string }) {
  const map = useMap();

  useEffect(() => {
    if (centerPoint) {
      const parts = centerPoint.split(',').map((p) => parseFloat(p.trim()));
      if (parts.length === 2) {
        map.flyTo([parts[0], parts[1]], 14);
      }
    } else if (points && points.length > 0) {
      const bounds = L.latLngBounds(
        points.map((p) => {
          const coords = p.mapLocation?.split(',').map((c) => parseFloat(c.trim()));
          return coords && coords.length === 2 ? [coords[0], coords[1]] : [50.4501, 30.5234];
        }) as L.LatLngExpression[],
      );

      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [points, centerPoint, map]);

  return null;
}

export default function PickupPointsMap({ points, centerPoint, zoom = 6 }: PickupPointsMapProps) {
  const initialCenter: [number, number] = [50.4501, 30.5234];

  const pointsList = useMemo(() => {
    if (Array.isArray(points)) return points;
    return points?.items || [];
  }, [points]);

  const markers = useMemo(() => {
    return pointsList.map((point) => {
      if (!point.mapLocation) return null;
      const coords = point.mapLocation.split(',').map((c) => parseFloat(c.trim()));
      if (coords.length !== 2 || isNaN(coords[0]) || isNaN(coords[1])) return null;

      return (
        <Marker
          key={point.id}
          position={[coords[0], coords[1]]}
          icon={point.isSalon ? salonIcon : parkingIcon}
        >
          <Popup>
            <div className="p-1">
              <h3 className="font-bold text-base mb-1">{point.name}</h3>
              <p className="text-gray-600 text-sm mb-1">
                {point.city?.name}, {point.address}
              </p>
              {point.phone && (
                <p className="text-brand-accent text-sm font-medium">{point.phone}</p>
              )}
              <div className="mt-2">
                <span
                  className={`text-xs px-2 py-1 rounded-md font-medium ${point.isSalon ? 'bg-brand-accent/10 text-brand-accent' : 'bg-brand-navy/10 text-brand-navy'}`}
                >
                  {point.isSalon ? 'Автосалон' : 'Точка видачі'}
                </span>
              </div>
            </div>
          </Popup>
        </Marker>
      );
    });
  }, [pointsList]);

  return (
    <div className="h-[400px] w-full rounded-2xl overflow-hidden border border-gray-100 shadow-sm relative z-0 mb-6">
      <MapContainer
        center={initialCenter}
        zoom={zoom}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapController points={pointsList} centerPoint={centerPoint} />
        {markers}
      </MapContainer>
    </div>
  );
}
