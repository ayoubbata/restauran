import React, { useEffect, useState } from 'react';
import { Box, Typography, Paper, Alert, Table, TableHead, TableRow, TableCell, TableBody, Button, Chip, ToggleButton, ToggleButtonGroup, TextField, Fade, Slide } from '@mui/material';
import axios from 'axios';
import { API_BASE_URL } from '../config/api';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { useSnackbar } from 'notistack';
import { updateOrder } from '../store/realtimeSlice';
import { websocketService } from '../services/websocketService';
import LoadingSpinner from '../components/LoadingSpinner';

interface OrderItem {
  menuItem: { nom: string };
  quantite: number;
}
interface Order {
  id: number;
  createdAt: string;
  statut: string;
  prixTotal: number;
  items: OrderItem[];
  user: { nom: string; prenom?: string };
  clientNom?: string;
  clientPrenom?: string;
}

const KitchenPage: React.FC = () => {
  const { token } = useAppSelector(state => state.auth);
  const { orders: realtimeOrders } = useAppSelector(state => state.realtime);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const dispatch = useAppDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const fetchOrders = () => {
    if (!token) return;
    // Utiliser l'API consolidée du backend (port 8082)
    axios.get(`${API_BASE_URL}/api/orders/all`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => setOrders(res.data))
      .catch(() => setError('Erreur lors du chargement des commandes'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrders();
    // Sync locale quand la livraison est marquée livrée
    const onDelivered = (e: any) => {
      const id = e?.detail?.orderId;
      if (!id) return;
      setOrders(prev => prev.map(o => o.id === id ? { ...o, statut: 'LIVREE' } : o));
    };
    window.addEventListener('order-delivered', onDelivered as any);
    // Écouter aussi les messages backend
    const unsub1 = websocketService.subscribe('order-status-change', (o: any) => {
      if (o?.id) setOrders(prev => prev.map(x => x.id === o.id ? { ...x, statut: o.statut } : x));
    });
    const unsub2 = websocketService.subscribe('order-update', (o: any) => {
      if (o?.id) setOrders(prev => prev.map(x => x.id === o.id ? { ...x, statut: o.statut } : x));
    });
    return () => {
      window.removeEventListener('order-delivered', onDelivered as any);
      unsub1?.();
      unsub2?.();
    };
  }, [token]);

  // Utiliser les données en temps réel si disponibles
  useEffect(() => {
    if (realtimeOrders.length > 0) {
      setOrders(realtimeOrders);
    }
  }, [realtimeOrders]);

  const updateStatus = async (orderId: number, newStatus: string) => {
    if (!token) return;
    try {
      await axios.put(`${API_BASE_URL}/api/orders/${orderId}/status`, `"${newStatus}"`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      // Mettre à jour localement pour une réponse immédiate
      const updatedOrder = orders.find(order => order.id === orderId);
      if (updatedOrder) {
        updatedOrder.statut = newStatus;
        dispatch(updateOrder(updatedOrder));
      }
      enqueueSnackbar('Statut mis à jour avec succès', { variant: 'success' });
    } catch (e) {
      setError('Erreur lors de la mise à jour du statut');
      enqueueSnackbar('Erreur lors de la mise à jour du statut', { variant: 'error' });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'EN_ATTENTE': return 'warning';
      case 'EN_PREPARATION': return 'info';
      case 'PRETE': return 'success';
      case 'TERMINEE': return 'default';
      default: return 'default';
    }
  };

  const filteredOrders = orders.filter(order =>
    (!statusFilter || order.statut === statusFilter) &&
    (order.user?.nom?.toLowerCase().includes(search.toLowerCase()) ||
     order.items.some(item => item.menuItem.nom.toLowerCase().includes(search.toLowerCase())))
  );

  const getClientName = (order: Order) => {
    const fromClient = [order.clientNom, order.clientPrenom].filter(Boolean).join(' ').trim();
    if (fromClient) return fromClient;
    const fromUser = [order.user?.nom, order.user?.prenom].filter(Boolean).join(' ').trim();
    return fromUser || order.user?.nom || '—';
  };

  return (
    <Fade in={true} timeout={500}>
      <Box mt={8} mx="auto" maxWidth={1000}>
        <Typography variant="h4" mb={4} textAlign="center">👨‍🍳 Cuisine - Commandes</Typography>
        {loading && <LoadingSpinner message="Chargement des commandes..." />}
        {error && <Alert severity="error">{error}</Alert>}
      {/* Filtres supprimés à la demande */}
      <Slide direction="up" in={!loading} timeout={300}>
        <Paper elevation={3} sx={{ borderRadius: 2 }}>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: 'primary.main' }}>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>👤 Client</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>📅 Date</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>🍽️ Plats</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>📊 Statut</TableCell>
                {/* Colonne Actions supprimée */}
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredOrders.map((order, index) => (
                <Fade in={true} timeout={300 + index * 100} key={order.id}>
                  <TableRow hover sx={{ '&:hover': { backgroundColor: 'action.hover' } }}>
                <TableCell>{getClientName(order)}</TableCell>
                <TableCell>{order.createdAt ? new Date(order.createdAt).toLocaleString('fr-MA') : ''}</TableCell>
                <TableCell>
                  {order.items.map((item, idx) => (
                    <div key={idx}>{item.menuItem.nom} x {item.quantite}</div>
                  ))}
                </TableCell>
                <TableCell>
                  <Chip label={order.statut} color={getStatusColor(order.statut) as any} />
                </TableCell>
                {/* Colonne Actions supprimée */}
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

export default KitchenPage; 