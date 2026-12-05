"use client";

import { useEffect, useRef, useState } from 'react';

interface Location {
  lat: number;
  lng: number;
  address: string;
}

interface LocationPickerProps {
  onLocationSelect: (location: Location) => void;
  selectedLocation?: Location;
}

declare global {
  interface Window {
    L: any;
  }
}

export default function LocationPicker({ onLocationSelect, selectedLocation }: LocationPickerProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [marker, setMarker] = useState<any>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!window.L) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css';
      document.head.appendChild(link);

      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';
      script.async = true;
      script.onload = () => setIsLoaded(true);
      document.head.appendChild(script);
    } else {
      setIsLoaded(true);
    }
  }, []);

  const reverseGeocode = async (lat: number, lng: number): Promise<string> => {
    try {
      const response = await fetch(`/api/geocode?lat=${lat}&lng=${lng}`);
      if (response.ok) {
        const data = await response.json();
        if (data.address) return data.address;
      }
      return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
    } catch {
      return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
    }
  };

  useEffect(() => {
    if (!isLoaded || !mapRef.current || !window.L) return;

    let mapInstance: any = null;
    const timeoutId = setTimeout(() => {
      if (!mapRef.current) return;

      // Default to Patna, Bihar
      const defaultCenter: [number, number] = [25.5941, 85.1376];
      const center: [number, number] = selectedLocation
        ? [selectedLocation.lat, selectedLocation.lng]
        : defaultCenter;

      try {
        mapInstance = window.L.map(mapRef.current, {
          center,
          zoom: 14,
          zoomControl: true,
          preferCanvas: false,
        });

        window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap contributors',
          maxZoom: 19,
        }).addTo(mapInstance);

        setMap(mapInstance);

        mapInstance.whenReady(() => {
          const customIcon = window.L.divIcon({
            className: 'custom-marker',
            html: `<div style="
              background-color: #0D9488;
              width: 22px;
              height: 22px;
              border-radius: 50% 50% 50% 0;
              transform: rotate(-45deg);
              border: 3px solid #0F172A;
              box-shadow: 0 2px 6px rgba(15,23,42,0.35);
            "></div>`,
            iconSize: [22, 22],
            iconAnchor: [11, 22],
            popupAnchor: [0, -22],
          });

          const markerInstance = window.L.marker(center, {
            draggable: true,
            icon: customIcon,
          }).addTo(mapInstance);

          setMarker(markerInstance);

          markerInstance.on('dragend', async () => {
            const position = markerInstance.getLatLng();
            const address = await reverseGeocode(position.lat, position.lng);
            onLocationSelect({ lat: position.lat, lng: position.lng, address });
          });

          mapInstance.on('click', async (event: any) => {
            const { lat, lng } = event.latlng;
            markerInstance.setLatLng([lat, lng]);
            const address = await reverseGeocode(lat, lng);
            onLocationSelect({ lat, lng, address });
          });
        });
      } catch (error) {
        console.error('Error initializing map:', error);
      }
    }, 100);

    return () => {
      clearTimeout(timeoutId);
      if (mapInstance) {
        try {
          mapInstance.remove();
        } catch (error) {
          console.error('Error removing map:', error);
        }
      }
    };
  }, [isLoaded]);

  useEffect(() => {
    if (marker && selectedLocation && map) {
      try {
        marker.setLatLng([selectedLocation.lat, selectedLocation.lng]);
        setTimeout(() => {
          if (map && map.getContainer()) {
            map.setView([selectedLocation.lat, selectedLocation.lng], 15);
          }
        }, 50);
      } catch (error) {
        console.error('Error updating marker position:', error);
      }
    }
  }, [selectedLocation?.lat, selectedLocation?.lng, marker, map]);

  if (!isLoaded) {
    return (
      <div className="w-full h-64 bg-slate-100 rounded-xl border border-slate-200 flex items-center justify-center">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <div className="w-4 h-4 border-2 border-slate-300 border-t-[#0D9488] rounded-full animate-spin" />
          <span>Loading Patna interactive map...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2 z-[500]">
      <div
        ref={mapRef}
        className="w-full h-64 rounded-xl border border-slate-200 overflow-hidden"
        style={{ minHeight: '256px' }}
      />
      <p className="text-xs text-slate-500 text-center">
        Click anywhere on the map or drag the pin to pinpoint the exact location (default: Patna, Bihar).
      </p>
    </div>
  );
}
