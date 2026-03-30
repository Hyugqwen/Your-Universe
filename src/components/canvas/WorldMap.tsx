'use client';

import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import L from 'leaflet';
import { Star as StarType } from '../../types/universe';
import 'leaflet/dist/leaflet.css';

// Icon for existing stars on the map
const mapStarIcon = L.divIcon({
  className: 'map-star-container',
  html: '<div class="map-star"></div>',
  iconSize: [40, 40], // Large hit area
  iconAnchor: [20, 20],
});

// Icon for the active location selection (Teardrop Pin)
const selectionIcon = L.divIcon({
  className: 'custom-pin-container',
  html: '<div class="teardrop-pin selected-teardrop"></div>',
  iconSize: [32, 32],
  iconAnchor: [16, 32],
});

// Custom Cluster Icon Generator (Galaxies)
const createClusterCustomIcon = (cluster: any) => {
  const count = cluster.getChildCount();
  let sizeClass = 'cluster-small';
  if (count >= 10) sizeClass = 'cluster-medium';
  if (count >= 50) sizeClass = 'cluster-large';

  return L.divIcon({
    html: `<div class="cluster-glow"></div><span class="cluster-count">${count}</span>`,
    className: `galaxy-cluster ${sizeClass}`,
    iconSize: L.point(40, 40, true),
  });
};

interface WorldMapProps {
  stars: StarType[];
  onSelectStar: (star: StarType) => void;
  onSetLocation: (lat: number, lng: number) => void;
  selectedLocation: [number, number] | null;
  center?: [number, number] | null;
}

function MapUpdater({ center }: { center?: [number, number] | null }) {
  const map = useMapEvents({});
  useEffect(() => {
    if (center) {
      map.flyTo(center, 17, {
        duration: 1.2, // Faster, snappier transition
        easeLinearity: 0.25,
        animate: true
      });
    }
  }, [center, map]);
  return null;
}

function LocationPicker({ onSetLocation }: { onSetLocation: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onSetLocation(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

const WorldMap: React.FC<WorldMapProps> = ({ stars, onSelectStar, onSetLocation, selectedLocation, center }) => {
  return (
    <div className="w-full h-full bg-[#020617]">
      <MapContainer 
        center={center || [20, 0]} 
        zoom={center ? 17 : 2} 
        scrollWheelZoom={true} 
        className="w-full h-full"
        zoomControl={false}
      >
        <MapUpdater center={center} />
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        />
        
        <LocationPicker onSetLocation={onSetLocation} />

        <MarkerClusterGroup
          chunkedLoading
          iconCreateFunction={createClusterCustomIcon}
          maxClusterRadius={80}
          spiderfyOnMaxZoom={true}
          showCoverageOnHover={false}
        >
          {/* Existing Stars as Pins */}
          {stars.filter(s => s.lat && s.lng).map((star) => (
            <Marker 
              key={star.id} 
              position={[star.lat!, star.lng!]}
              icon={mapStarIcon}
              eventHandlers={{
                click: () => onSelectStar(star),
              }}
            />
          ))}
        </MarkerClusterGroup>

        {/* New Selected Location Pin */}
        {selectedLocation && (
          <Marker 
            position={selectedLocation}
            icon={selectionIcon}
          />
        )}
      </MapContainer>

      {/* Map Overlay Instructions */}
      <div className="absolute top-auto bottom-28 md:bottom-auto md:top-6 left-1/2 -translate-x-1/2 pointer-events-none z-[1000] text-center w-[90%] max-w-md">
        <h2 className="text-white/80 text-[9px] md:text-xs font-light tracking-[0.2em] md:tracking-[0.3em] uppercase bg-black/60 backdrop-blur-md px-4 md:px-6 py-2 md:py-2.5 rounded-full border border-white/10 shadow-2xl line-clamp-2 md:line-clamp-none">
          Select a location to whisper, or click a star to view its constellation
        </h2>
      </div>
    </div>
  );
};

export default WorldMap;
