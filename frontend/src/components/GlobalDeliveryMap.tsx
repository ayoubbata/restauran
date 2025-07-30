import React from 'react';
import { Box, Paper, Typography, IconButton, Chip } from '@mui/material';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useDelivery } from '../contexts/DeliveryContext';
import RemoveIcon from '@mui/icons-material/Remove';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';

const GlobalDeliveryMap: React.FC = () => {
  const { deliveryState, disconnectDriver } = useDelivery();

  if (!deliveryState.isActive || !deliveryState.motoPosition || !deliveryState.clientPosition || !deliveryState.showGlobalMap) {
    return null;
  }

  return (
    <Paper
      elevation={8}
      sx={{
        position: 'fixed',
        bottom: 20,
        right: 20,
        width: 350,
        height: 250,
        zIndex: 1000,
        overflow: 'hidden',
        borderRadius: 2,
        border: '2px solid #1976d2'
      }}
    >
      <Box sx={{ p: 1, bgcolor: '#1976d2', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <LocalShippingIcon />
          <Typography variant="subtitle2" fontWeight="bold">
            Livraison en cours
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Chip 
            label={deliveryState.status === 'EN_LIVRAISON' ? 'EN LIVRAISON' : 'LIVRÉE'} 
            size="small" 
            color={deliveryState.status === 'EN_LIVRAISON' ? 'warning' : 'success'}
            sx={{ color: 'white', fontWeight: 'bold' }}
          />
          <IconButton 
            size="small" 
            onClick={disconnectDriver}
            sx={{ color: 'white', bgcolor: 'rgba(255,255,255,0.2)', '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' } }}
          >
            <RemoveIcon />
          </IconButton>
        </Box>
      </Box>
      
      <Box sx={{ height: 200, position: 'relative' }}>
        <MapContainer
          center={deliveryState.motoPosition}
          zoom={14}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom={false}
          dragging={false}
          doubleClickZoom={false}
          zoomControl={false}
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          
          {/* Marqueur de la moto */}
          <Marker
            position={deliveryState.motoPosition}
            icon={L.divIcon({
              className: '',
              html: '<span style="color:orange;font-size:2em;">🛵</span>',
              iconSize: [30, 30],
              iconAnchor: [15, 30]
            })}
          >
            <Popup>🛵 Moto en livraison</Popup>
          </Marker>
          
          {/* Marqueur du client */}
          <Marker
            position={deliveryState.clientPosition}
            icon={L.divIcon({
              className: '',
              html: '<span style="color:red;font-size:2em;">📍</span>',
              iconSize: [30, 30],
              iconAnchor: [15, 30]
            })}
          >
            <Popup>
              📍 Client: {deliveryState.orderDetails?.clientNom} {deliveryState.orderDetails?.clientPrenom}
            </Popup>
          </Marker>
        </MapContainer>
      </Box>
    </Paper>
  );
};

export default GlobalDeliveryMap; 