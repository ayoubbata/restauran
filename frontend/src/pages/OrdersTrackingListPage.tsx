import React, { useEffect, useState } from 'react';
import { Box, Typography, Paper, Button, Table, TableHead, TableRow, TableCell, TableBody, CircularProgress, Alert } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '../store/hooks';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';

const OrdersTrackingListPage: React.FC = () => {
  const { token } = useAppSelector(state => state.auth);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState<any>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      try {
        const res = await fetch('http://localhost:8082/api/orders', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) throw new Error('Erreur lors du chargement des commandes');
        const data = await res.json();
        setOrders(data);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [token]);

  if (loading) return <Box mt={8} textAlign="center"><CircularProgress /></Box>;
  if (error) return <Alert severity="error">{error}</Alert>;

  const handleDelete = async (orderId: number) => {
    try {
      const res = await fetch(`http://localhost:8082/api/orders/${orderId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Erreur lors de la suppression de la commande');
      setOrders(orders.filter(o => o.id !== orderId));
      setDeleteDialogOpen(false);
      setOrderToDelete(null);
    } catch (e: any) {
      setError(e.message);
    }
  };

  // Détermine la commande actuelle (la plus récente non livrée/refusée)
  let currentOrderId: number | undefined = undefined;
  for (let i = orders.length - 1; i >= 0; i--) {
    const o: any = orders[i];
    if (o.statut !== 'LIVREE' && o.statut !== 'REFUSEE') {
      currentOrderId = o.id;
      break;
    }
  }

  return (
    <Box mt={8} mx="auto" maxWidth={900}>
      <Typography variant="h4" mb={3} textAlign="center">Mes suivis de commande</Typography>
      <Paper sx={{ p: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Date</TableCell>
              <TableCell>Statut</TableCell>
              <TableCell>Total</TableCell>
              <TableCell>Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {orders.map(order => (
              <TableRow key={order.id} sx={order.id === currentOrderId ? { backgroundColor: '#e3f2fd' } : {}}>
                <TableCell>{order.id}</TableCell>
                <TableCell>{order.createdAt ? new Date(order.createdAt).toLocaleString('fr-FR') : ''}</TableCell>
                <TableCell>{order.statut}</TableCell>
                <TableCell>{order.prixTotal ? order.prixTotal.toLocaleString('fr-MA', { style: 'currency', currency: 'MAD' }) : ''}</TableCell>
                <TableCell>
                  <Button variant="contained" color="primary" onClick={() => navigate(`/order/${order.id}/tracking`)} sx={{ mr: 1 }}>
                    Suivre
                  </Button>
                  <Button variant="outlined" color="info" startIcon={<EditIcon />} sx={{ mr: 1 }} onClick={() => alert('Fonctionnalité à implémenter : édition de la commande')}>Modifier</Button>
                  <Button variant="outlined" color="error" startIcon={<DeleteIcon />} onClick={() => { setOrderToDelete(order); setDeleteDialogOpen(true); }}>Supprimer</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
      {/* Dialog de confirmation suppression */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Confirmer la suppression</DialogTitle>
        <DialogContent>
          Voulez-vous vraiment supprimer la commande n°{orderToDelete?.id} ? Cette action est irréversible.
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Annuler</Button>
          <Button color="error" onClick={() => handleDelete(orderToDelete.id)}>Supprimer</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default OrdersTrackingListPage; 