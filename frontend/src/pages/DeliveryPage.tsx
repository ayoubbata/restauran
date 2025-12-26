import React, { useEffect, useState } from 'react';
import { Box, Typography, Paper, Alert, Table, TableHead, TableRow, TableCell, TableBody, Button, Chip, Fade, Slide } from '@mui/material';
import axios from 'axios';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { updateDelivery } from '../store/realtimeSlice';
import { useSnackbar } from 'notistack';
import LoadingSpinner from '../components/LoadingSpinner';
import { websocketService } from '../services/websocketService';
import { API_BASE_URL } from '../config/api';

interface Delivery {
  id: number;
  statut: string;
  order: {
    id: number;
    user: { nom: string; adresse: string };
    prixTotal: number;
  };
}

const DeliveryPage: React.FC = () => {
  const SERVICE_FEE = 5;
  const DELIVERY_FEE = 10;
  const { token } = useAppSelector(state => state.auth);
  const { deliveries: realtimeDeliveries } = useAppSelector(state => state.realtime);
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const dispatch = useAppDispatch();
  const { enqueueSnackbar } = useSnackbar();

  const fetchDeliveries = () => {
    if (!token) return;
    console.log('Fetching deliveries with token:', token);
    axios.get(`${API_BASE_URL}/api/deliveries`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => {
        console.log('Deliveries response:', res.data);
        setDeliveries(res.data);
      })
      .catch((error) => {
        console.error('Error fetching deliveries:', error);
        setError('Erreur lors du chargement des livraisons');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchDeliveries();
  }, [token]);

  // Utiliser les données en temps réel si disponibles
  useEffect(() => {
    if (realtimeDeliveries.length > 0) {
      setDeliveries(realtimeDeliveries);
    }
  }, [realtimeDeliveries]);

  const updateStatus = async (deliveryId: number, newStatus: string) => {
    if (!token) return;
    try {
      await axios.put(`${API_BASE_URL}/api/deliveries/${deliveryId}/status`, `"${newStatus}"`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      // Mettre à jour localement pour une réponse immédiate
      const updatedDelivery = deliveries.find(delivery => delivery.id === deliveryId);
      if (updatedDelivery) {
        updatedDelivery.statut = newStatus;
        dispatch(updateDelivery(updatedDelivery));
      }
      enqueueSnackbar('Statut de livraison mis à jour avec succès', { variant: 'success' });
    } catch (e) {
      setError('Erreur lors de la mise à jour du statut');
      enqueueSnackbar('Erreur lors de la mise à jour du statut', { variant: 'error' });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ASSIGNEE': return 'warning';
      case 'RAMASSEE': return 'info';
      case 'LIVREE': return 'success';
      default: return 'default';
    }
  };

  const shareLocation = () => {
    if (!navigator.geolocation) {
      enqueueSnackbar('La géolocalisation n\'est pas supportée', { variant: 'error' });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const driverId = deliveries[0]?.id ?? 0;
        websocketService.emitDeliveryLocation({ driverId, latitude, longitude });
        enqueueSnackbar('Position envoyée !', { variant: 'success' });
      },
      () => {
        enqueueSnackbar('Impossible de récupérer la position', { variant: 'error' });
      }
    );
  };

  return (
    <Fade in={true} timeout={500}>
      <Box mt={8} mx="auto" maxWidth={1000}>
        <Typography variant="h4" mb={4} textAlign="center">🚚 Livraisons</Typography>
        <Button 
          variant="outlined" 
          color="primary" 
          sx={{ mb: 2, borderRadius: 2, textTransform: 'none' }} 
          onClick={shareLocation}
        >
          📍 Partager ma position
        </Button>
        {loading && <LoadingSpinner message="Chargement des livraisons..." />}
        {error && <Alert severity="error">{error}</Alert>}
      <Slide direction="up" in={!loading} timeout={300}>
        <Paper elevation={3} sx={{ borderRadius: 2 }}>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: 'primary.main' }}>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>👤 Client</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>🏠 Adresse</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>💰 Montant</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>📊 Statut</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>⚡ Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {deliveries.map((delivery, index) => (
                <Fade in={true} timeout={300 + index * 100} key={delivery.id}>
                  <TableRow hover sx={{ '&:hover': { backgroundColor: 'action.hover' } }}>
                <TableCell>{delivery.order?.user?.nom}</TableCell>
                <TableCell>{delivery.order?.user?.adresse}</TableCell>
                <TableCell>
                  {((delivery.order?.prixTotal || 0) + SERVICE_FEE + DELIVERY_FEE).toLocaleString('fr-MA', { style: 'currency', currency: 'MAD' })}
                </TableCell>
                <TableCell>
                  <Chip label={delivery.statut} color={getStatusColor(delivery.statut) as any} />
                </TableCell>
                <TableCell>
                  {delivery.statut === 'ASSIGNEE' && (
                    <Button 
                      variant="contained" 
                      color="info" 
                      onClick={() => updateStatus(delivery.id, 'RAMASSEE')}
                      sx={{ borderRadius: 2, textTransform: 'none' }}
                    >
                      📦 Ramassé
                    </Button>
                  )}
                  {delivery.statut === 'RAMASSEE' && (
                    <Button 
                      variant="contained" 
                      color="success" 
                      onClick={() => updateStatus(delivery.id, 'LIVREE')}
                      sx={{ borderRadius: 2, textTransform: 'none' }}
                    >
                      🏠 Livré
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            </Fade>
          ))}
        </TableBody>
      </Table>
    </Paper>
  </Slide>
</Box>
</Fade>
);
};

export default DeliveryPage; 