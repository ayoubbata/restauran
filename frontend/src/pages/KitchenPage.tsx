import React, { useEffect, useState } from 'react';
import { Box, Typography, Paper, Alert, Table, TableHead, TableRow, TableCell, TableBody, Button, Chip, ToggleButton, ToggleButtonGroup, TextField, Fade, Slide } from '@mui/material';
import axios from 'axios';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { useSnackbar } from 'notistack';
import { updateOrder } from '../store/realtimeSlice';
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
  user: { nom: string };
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
    axios.get('http://localhost:8080/api/orders/all', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => setOrders(res.data))
      .catch(() => setError('Erreur lors du chargement des commandes'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrders();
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
      await axios.put(`http://localhost:8080/api/orders/${orderId}/status`, `"${newStatus}"`, {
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

  return (
    <Fade in={true} timeout={500}>
      <Box mt={8} mx="auto" maxWidth={1000}>
        <Typography variant="h4" mb={4} textAlign="center">👨‍🍳 Cuisine - Commandes</Typography>
        {loading && <LoadingSpinner message="Chargement des commandes..." />}
        {error && <Alert severity="error">{error}</Alert>}
      <Box mb={2} display="flex" alignItems="center" gap={2}>
        <ToggleButtonGroup
          value={statusFilter}
          exclusive
          onChange={(_, v) => setStatusFilter(v)}
          size="small"
        >
          <ToggleButton value="">Tous</ToggleButton>
          <ToggleButton value="EN_ATTENTE">En attente</ToggleButton>
          <ToggleButton value="EN_PREPARATION">En préparation</ToggleButton>
          <ToggleButton value="PRETE">Prête</ToggleButton>
          <ToggleButton value="TERMINEE">Terminée</ToggleButton>
        </ToggleButtonGroup>
        <TextField
          size="small"
          label="Recherche"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </Box>
      <Slide direction="up" in={!loading} timeout={300}>
        <Paper elevation={3} sx={{ borderRadius: 2 }}>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: 'primary.main' }}>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>👤 Client</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>📅 Date</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>🍽️ Plats</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>📊 Statut</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>⚡ Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredOrders.map((order, index) => (
                <Fade in={true} timeout={300 + index * 100} key={order.id}>
                  <TableRow hover sx={{ '&:hover': { backgroundColor: 'action.hover' } }}>
                <TableCell>{order.user?.nom}</TableCell>
                <TableCell>{order.createdAt ? new Date(order.createdAt).toLocaleString('fr-MA') : ''}</TableCell>
                <TableCell>
                  {order.items.map((item, idx) => (
                    <div key={idx}>{item.menuItem.nom} x {item.quantite}</div>
                  ))}
                </TableCell>
                <TableCell>
                  <Chip label={order.statut} color={getStatusColor(order.statut) as any} />
                </TableCell>
                <TableCell>
                  {order.statut === 'EN_ATTENTE' && (
                    <Button 
                      variant="contained" 
                      color="info" 
                      onClick={() => updateStatus(order.id, 'EN_PREPARATION')}
                      sx={{ borderRadius: 2, textTransform: 'none' }}
                    >
                      🚀 Commencer
                    </Button>
                  )}
                  {order.statut === 'EN_PREPARATION' && (
                    <Button 
                      variant="contained" 
                      color="success" 
                      onClick={() => updateStatus(order.id, 'PRETE')}
                      sx={{ borderRadius: 2, textTransform: 'none' }}
                    >
                      ✅ Prêt
                    </Button>
                  )}
                  {order.statut === 'PRETE' && (
                    <Button 
                      variant="contained" 
                      color="inherit" 
                      onClick={() => updateStatus(order.id, 'TERMINEE')}
                      sx={{ borderRadius: 2, textTransform: 'none' }}
                    >
                      🎉 Terminé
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

export default KitchenPage; 