import React, { useEffect, useState } from 'react';
import { Box, Typography, Paper, Button, Snackbar, Alert, Chip, Divider, TextField, Checkbox, FormControlLabel } from '@mui/material';
import { getAllOrders } from '../api/orderApi';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RestaurantIcon from '@mui/icons-material/Restaurant';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import { useAppSelector } from '../store/hooks';

const AdminOrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({ open: false, message: '', severity: 'success' });
  const [acceptChecked, setAcceptChecked] = useState<{ [orderId: number]: boolean }>({});
  const [adminComment, setAdminComment] = useState<{ [orderId: number]: string }>({});
  const { token, user } = useAppSelector(state => state.auth);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const data = await getAllOrders();
      console.log('DEBUG ADMIN - Commandes reçues:', data);
      setOrders(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, []);

  const handleValidate = async (orderId: number) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify('EN_PREPARATION'),
      });
      if (!res.ok) throw new Error(await res.text());
      setSnackbar({ open: true, message: 'Commande validée avec succès !', severity: 'success' });
      fetchOrders();
      // Notification WebSocket ou autre ici si besoin
    } catch (e: any) {
      setSnackbar({ open: true, message: e.message, severity: 'error' });
    }
  };

  const handleRefuse = async (orderId: number) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify('REFUSEE'),
      });
      if (!res.ok) throw new Error(await res.text());
      setSnackbar({ open: true, message: 'Commande refusée.', severity: 'success' });
      fetchOrders();
    } catch (e: any) {
      setSnackbar({ open: true, message: e.message, severity: 'error' });
    }
  };

  const handleAcceptCheck = (orderId: number, checked: boolean) => {
    setAcceptChecked(prev => ({ ...prev, [orderId]: checked }));
  };
  const handleAdminComment = (orderId: number, value: string) => {
    setAdminComment(prev => ({ ...prev, [orderId]: value }));
  };

  return (
    <Box mt={8} mx="auto" maxWidth={900}>
      <Typography variant="h4" mb={4} textAlign="center">Commandes à valider</Typography>
      {error && <Alert severity="error">{error}</Alert>}
      {loading && <Typography>Chargement...</Typography>}
      {!loading && orders.length === 0 && !error && (
        <Alert severity="info">Aucune commande reçue de l'API (retour vide).</Alert>
      )}
      {!loading && orders.length > 0 && orders.filter((o: any) => o.statut === 'EN_ATTENTE').length === 0 && !error && (
        <Alert severity="info">Aucune commande en attente de validation.</Alert>
      )}
      {!loading && orders.filter((o: any) => o.statut === 'EN_ATTENTE').length > 0 && (
        orders.filter((o: any) => o.statut === 'EN_ATTENTE').map((order: any) => (
          <Paper key={order.id} sx={{ p: 3, mb: 3, boxShadow: 4 }}>
            <Typography variant="h6" mb={1}>Commande #{order.id}</Typography>
            <Divider sx={{ mb: 2 }} />
            <Box mb={2}>
              <Chip icon={<CheckCircleIcon color="success" />} label="Commande reçue" color="default" sx={{ mr: 1 }} />
              <Chip icon={<RestaurantIcon sx={{ color: '#ff9800' }} />} label="Préparation" sx={{ bgcolor: '#fff3e0', mr: 1 }} />
              <Chip icon={<LocalShippingIcon sx={{ color: '#1976d2' }} />} label="En livraison" sx={{ bgcolor: '#e3f2fd', mr: 1 }} />
            </Box>
            <Typography><b>Nom client :</b> {order.clientNom}</Typography>
            <Typography><b>Prénom :</b> {order.clientPrenom}</Typography>
            <Typography><b>Téléphone :</b> {order.clientTelephone}</Typography>
            <Typography><b>Email :</b> {order.clientEmail || <i>Non renseigné</i>}</Typography>
            <Typography><b>Adresse de livraison :</b> {order.adresse}</Typography>
            <Typography><b>Date :</b> {order.createdAt ? new Date(order.createdAt).toLocaleString('fr-FR') : ''}</Typography>
            <Typography><b>Montant total :</b> {order.prixTotal} MAD</Typography>
            <Divider sx={{ my: 2 }} />
            <Typography variant="subtitle1" mb={1}>Détails de la commande :</Typography>
            <ul>
              {order.items && order.items.map((item: any) => (
                <li key={item.id}>{item.menuItem?.nom} x {item.quantite}</li>
              ))}
            </ul>
            <Box mt={2}>
              {user?.role === 'CUISINE' && (
                <>
                  <FormControlLabel
                    control={<Checkbox checked={!!acceptChecked[order.id]} onChange={e => handleAcceptCheck(order.id, e.target.checked)} />}
                    label="J'accepte et je valide cette commande."
                  />
                  <TextField
                    label="Commentaire (facultatif)"
                    value={adminComment[order.id] || ''}
                    onChange={e => handleAdminComment(order.id, e.target.value)}
                    fullWidth
                    multiline
                    minRows={2}
                    sx={{ my: 1 }}
                  />
                  <Box mt={2} display="flex" gap={2}>
                    <Button
                      variant="contained"
                      color="success"
                      onClick={() => handleValidate(order.id)}
                      disabled={!acceptChecked[order.id]}
                    >
                      Valider la commande
                    </Button>
                    <Button
                      variant="contained"
                      color="error"
                      onClick={() => handleRefuse(order.id)}
                      disabled={!acceptChecked[order.id]}
                    >
                      Refuser la commande
                    </Button>
                  </Box>
                </>
              )}
            </Box>
          </Paper>
        ))
      )}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert severity={snackbar.severity} sx={{ width: '100%' }}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
};

export default AdminOrdersPage; 