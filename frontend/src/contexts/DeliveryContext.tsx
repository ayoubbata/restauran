import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { websocketService } from '../services/websocketService';

interface DeliveryState {
  isActive: boolean;
  orderId: number | null;
  motoPosition: { lat: number; lng: number } | null;
  clientPosition: { lat: number; lng: number } | null;
  status: 'EN_LIVRAISON' | 'LIVREE' | null;
  orderDetails: any | null;
  showGlobalMap: boolean;
}

interface DeliveryContextType {
  deliveryState: DeliveryState;
  startDelivery: (order: any, livreurPosition?: { lat: number; lng: number }) => void;
  stopDelivery: () => void;
  disconnectDriver: () => void;
  updateMotoPosition: (position: { lat: number; lng: number }) => void;
}

const DeliveryContext = createContext<DeliveryContextType | undefined>(undefined);

export const useDelivery = () => {
  const context = useContext(DeliveryContext);
  if (!context) {
    throw new Error('useDelivery must be used within a DeliveryProvider');
  }
  return context;
};

interface DeliveryProviderProps {
  children: ReactNode;
}

export const DeliveryProvider: React.FC<DeliveryProviderProps> = ({ children }) => {
  const [deliveryState, setDeliveryState] = useState<DeliveryState>({
    isActive: false,
    orderId: null,
    motoPosition: null,
    clientPosition: null,
    status: null,
    orderDetails: null,
    showGlobalMap: true
  });

  const [autoDeliveryInterval, setAutoDeliveryInterval] = useState<NodeJS.Timeout | null>(null);

  const calculateDistance = (from: { lat: number; lng: number }, to: { lat: number; lng: number }) => {
    const toRad = (deg: number) => deg * Math.PI / 180;
    const R = 6371; // Rayon de la Terre en km
    const dLat = toRad(to.lat - from.lat);
    const dLon = toRad(to.lng - from.lng);
    const lat1 = toRad(from.lat);
    const lat2 = toRad(to.lat);
    const a1 = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
    const c = 2 * Math.atan2(Math.sqrt(a1), Math.sqrt(1 - a1));
    return R * c;
  };

  const startDelivery = (order: any, livreurPosition?: { lat: number; lng: number }) => {
    const clientPos = {
      lat: order.address?.latitude || 33.5731,
      lng: order.address?.longitude || -7.5898
    };

    // Utiliser la position du livreur si fournie, sinon position par défaut
    const motoStartPos = livreurPosition || {
      lat: clientPos.lat - 0.02,
      lng: clientPos.lng - 0.02
    };

    setDeliveryState({
      isActive: true,
      orderId: order.id,
      motoPosition: motoStartPos,
      clientPosition: clientPos,
      status: 'EN_LIVRAISON',
      orderDetails: order,
      showGlobalMap: true
    });

    // Émettre la position initiale au dashboard (utilise orderId comme identifiant)
    try {
      websocketService.emitDeliveryLocation({ driverId: order.id, latitude: motoStartPos.lat, longitude: motoStartPos.lng });
    } catch {}

    // Démarrer l'animation automatique
    const interval = setInterval(() => {
      setDeliveryState(prevState => {
        if (!prevState.motoPosition || !prevState.clientPosition) return prevState;

        const latDiff = prevState.clientPosition.lat - prevState.motoPosition.lat;
        const lngDiff = prevState.clientPosition.lng - prevState.motoPosition.lng;

        const newLat = prevState.motoPosition.lat + latDiff * 0.1;
        const newLng = prevState.motoPosition.lng + lngDiff * 0.1;

        const distance = calculateDistance({ lat: newLat, lng: newLng }, prevState.clientPosition);

        if (distance < 0.001) {
          // Arrivée à destination
          clearInterval(interval);
          setAutoDeliveryInterval(null);
          
          // Mettre à jour le statut à LIVREE
          updateOrderStatusToDelivered(prevState.orderId!);
          
          // Émettre position finale
          try {
            websocketService.emitDeliveryLocation({ driverId: prevState.orderId!, latitude: prevState.clientPosition.lat, longitude: prevState.clientPosition.lng });
          } catch {}
          return {
            ...prevState,
            motoPosition: prevState.clientPosition,
            status: 'LIVREE'
          };
        }

        // Émettre la nouvelle position
        try {
          websocketService.emitDeliveryLocation({ driverId: prevState.orderId!, latitude: newLat, longitude: newLng });
        } catch {}
        return {
          ...prevState,
          motoPosition: { lat: newLat, lng: newLng }
        };
      });
    }, 500);

    setAutoDeliveryInterval(interval);
  };

  const updateOrderStatusToDelivered = async (orderId: number) => {
    try {
      const token = localStorage.getItem('token');
      const userStr = localStorage.getItem('user');
      const role = userStr ? (JSON.parse(userStr)?.role as string | undefined) : undefined;
      if (!token) return;
      // Ne pas tenter de marquer LIVREE côté client: seulement LIVREUR/ADMIN
      if (role !== 'LIVREUR' && role !== 'ADMIN') {
        return;
      }

      const res = await fetch(`http://localhost:8082/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify('LIVREE')
      });

      if (res.ok) {
        console.log('Statut mis à jour à LIVREE avec succès');
        // Broadcast local pour mettre à jour toute l'app immédiatement
        try { window.dispatchEvent(new CustomEvent('order-delivered', { detail: { orderId } })); } catch {}
      }
    } catch (error) {
      console.error('Erreur lors de la mise à jour du statut:', error);
    }
  };

  const stopDelivery = () => {
    if (autoDeliveryInterval) {
      clearInterval(autoDeliveryInterval);
      setAutoDeliveryInterval(null);
    }
    setDeliveryState({
      isActive: false,
      orderId: null,
      motoPosition: null,
      clientPosition: null,
      status: null,
      orderDetails: null,
      showGlobalMap: false
    });
  };

  const disconnectDriver = () => {
    // Le livreur se déconnecte et ferme la carte globale
    console.log('Livreur déconnecté, fermeture de la carte globale');
    if (autoDeliveryInterval) {
      clearInterval(autoDeliveryInterval);
      setAutoDeliveryInterval(null);
    }
    setDeliveryState({
      isActive: false,
      orderId: null,
      motoPosition: null,
      clientPosition: null,
      status: null,
      orderDetails: null,
      showGlobalMap: false
    });
  };

  const updateMotoPosition = (position: { lat: number; lng: number }) => {
    setDeliveryState(prev => ({
      ...prev,
      motoPosition: position
    }));
  };

  // Nettoyage lors du démontage
  useEffect(() => {
    return () => {
      if (autoDeliveryInterval) {
        clearInterval(autoDeliveryInterval);
      }
    };
  }, [autoDeliveryInterval]);

  const value: DeliveryContextType = {
    deliveryState,
    startDelivery,
    stopDelivery,
    disconnectDriver,
    updateMotoPosition
  };

  return (
    <DeliveryContext.Provider value={value}>
      {children}
    </DeliveryContext.Provider>
  );
}; 