import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { websocketService } from '../services/websocketService';

// Correction des icônes Leaflet pour React
const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

interface DeliveryLocation {
  driverId: number;
  latitude: number;
  longitude: number;
}

interface DeliveryMapProps {
  motoPosition?: { lat: number; lng: number };
  clientPosition?: { lat: number; lng: number };
  showMoto?: boolean;
}

const DeliveryMap: React.FC<DeliveryMapProps> = ({ motoPosition, clientPosition, showMoto = false }) => {
  const [locations, setLocations] = useState<Record<number, DeliveryLocation>>({});

  useEffect(() => {
    // S'abonner aux positions en temps réel
    const unsubscribe = websocketService.subscribe('delivery-location', (msg: DeliveryLocation) => {
      setLocations(prev => ({ ...prev, [msg.driverId]: msg }));
    });
    return () => unsubscribe();
  }, []);

  // Centrer la carte sur la moto, le client, ou le premier livreur, ou sur Casablanca par défaut
  let center: [number, number] = [33.5731, -7.5898];
  
  if (showMoto && motoPosition) {
    center = [motoPosition.lat, motoPosition.lng];
  } else if (clientPosition) {
    center = [clientPosition.lat, clientPosition.lng];
  } else {
    const first = Object.values(locations)[0];
    if (first) {
      center = [first.latitude, first.longitude];
    }
  }

  return (
    <MapContainer center={center} zoom={13} style={{ height: 400, width: '100%' }}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      
      {/* Marqueur de la moto */}
      {showMoto && motoPosition && (
        <Marker
          position={[motoPosition.lat, motoPosition.lng]}
          icon={L.divIcon({
            className: '',
            html: '<span style="color:orange;font-size:2em;">🛵</span>',
            iconSize: [30, 30],
            iconAnchor: [15, 30]
          })}
        >
          <Popup>🛵 Moto en livraison</Popup>
        </Marker>
      )}

      {/* Marqueur du client */}
      {clientPosition && (
        <Marker
          position={[clientPosition.lat, clientPosition.lng]}
          icon={L.divIcon({
            className: '',
            html: '<span style="color:red;font-size:2em;">📍</span>',
            iconSize: [30, 30],
            iconAnchor: [15, 30]
          })}
        >
          <Popup>📍 Destination client</Popup>
        </Marker>
      )}

      {/* Marqueurs des livreurs existants */}
      {Object.values(locations).map(loc => (
        <Marker key={loc.driverId} position={[loc.latitude, loc.longitude]}>
          <Popup>Livreur #{loc.driverId}</Popup>
        </Marker>
      ))}
    </MapContainer>
  );
};

export default DeliveryMap; 