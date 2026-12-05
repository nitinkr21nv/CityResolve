'use client';

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { LatLngExpression } from 'leaflet';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

const tealPinIcon = new L.DivIcon({
  className: 'cityresolve-map-pin',
  html: `<div style="
    background:#0D9488;
    width:22px;
    height:22px;
    border-radius:50% 50% 50% 0;
    transform:rotate(-45deg);
    border:3px solid #0F172A;
    box-shadow:0 3px 10px rgba(15,23,42,0.35);
  "></div>`,
  iconSize: [22, 22],
  iconAnchor: [11, 22],
  popupAnchor: [0, -22],
});

const patnaDemoMarkers = [
  {
    id: 1,
    position: [25.6127, 85.1189] as LatLngExpression,
    title: 'Road & Potholes • Boring Road Crossing, Patna',
    status: 'In Progress',
  },
  {
    id: 2,
    position: [25.5988, 85.1585] as LatLngExpression,
    title: 'Garbage & Sanitation • Kankarbagh Main Road, Patna',
    status: 'Open',
  },
  {
    id: 3,
    position: [25.6083, 85.0987] as LatLngExpression,
    title: 'Streetlights • Bailey Road, Patna',
    status: 'Open',
  },
  {
    id: 4,
    position: [25.6119, 85.1376] as LatLngExpression,
    title: 'Drainage Blockage • Fraser Road, Patna',
    status: 'In Progress',
  },
];

// Default center: Patna, Bihar
const centerPosition: LatLngExpression = [25.6093, 85.1376];

const MapComponent = () => {
  return (
    <div className="w-full h-[380px] lg:h-[420px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
      <MapContainer
        center={centerPosition}
        zoom={13}
        scrollWheelZoom={false}
        zoomControl={true}
        className="w-full h-full z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />

        {patnaDemoMarkers.map((issue) => (
          <Marker key={issue.id} position={issue.position} icon={tealPinIcon}>
            <Popup>
              <div className="text-xs font-medium text-[#0F172A]">
                <p className="font-semibold">{issue.title}</p>
                <p className="text-[#0D9488] mt-0.5">Demo Status: {issue.status}</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default MapComponent;
