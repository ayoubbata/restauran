import React, { ReactElement } from 'react';
import { Box, Typography, Stepper, Step, StepLabel, Paper, Alert, CircularProgress, Chip, Button, Snackbar, Alert as MuiAlert } from '@mui/material';
import DeliveryMap from '../components/DeliveryMap';
import RealtimeNotification from '../components/RealtimeNotification';
import { websocketService } from '../services/websocketService';
import { useParams } from 'react-router-dom';
import { useAppSelector } from '../store/hooks';
import { useWebSocket } from '../hooks/useWebSocket';
import { useDelivery } from '../contexts/DeliveryContext';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import RestaurantIcon from '@mui/icons-material/Restaurant';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

const steps = ['Préparation', 'En livraison', 'Livrée'];

const statusToStep = (status: string) => {
  switch (status) {
    case 'EN_PREPARATION': return 0;
    case 'EN_LIVRAISON': return 1;
    case 'LIVREE': return 2;
    default: return 0;
  }
};

const OrderTrackingPage: React.FC = () => {
  const { orderId } = useParams();
  const { token } = useAppSelector(state => state.auth);
  const { deliveryState, startDelivery } = useDelivery();
  const [order, setOrder] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [notification, setNotification] = React.useState<string | null>(null);
  const [deliveryLocation, setDeliveryLocation] = React.useState<{lat: number, lng: number} | null>(null);
  const [feedback, setFeedback] = React.useState<{ open: boolean; type: 'success' | 'error'; message: string }>({ open: false, type: 'success', message: '' });

  // WebSocket pour updates temps réel
  useWebSocket();

  React.useEffect(() => {
    const fetchOrder = async () => {
      setLoading(true);
      try {
        const res = await fetch(`http://localhost:8082/api/orders/${orderId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) throw new Error('Erreur lors du chargement de la commande');
        const data = await res.json();
        setOrder(data);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
    // Mettre à jour automatiquement quand la livraison est marquée localement
    const onDelivered = (e: any) => {
      const id = e?.detail?.orderId;
      if (id && String(id) === String(orderId)) {
        setOrder((prev: any) => prev ? { ...prev, statut: 'LIVREE' } : prev);
      }
    };
    window.addEventListener('order-delivered', onDelivered as any);
    // Abonnement WebSocket pour recevoir le changement de statut depuis le backend
    const unsub1 = websocketService.subscribe('order-status-change', (o: any) => {
      if (String(o?.id) === String(orderId)) setOrder(o);
    });
    const unsub2 = websocketService.subscribe('order-update', (o: any) => {
      if (String(o?.id) === String(orderId)) setOrder(o);
    });
    return () => {
      window.removeEventListener('order-delivered', onDelivered as any);
      unsub1?.();
      unsub2?.();
    };
  }, [orderId, token]);

  // Démarrer automatiquement la livraison si la commande est en livraison
  React.useEffect(() => {
    if (order && order.statut === 'EN_LIVRAISON' && !deliveryState.isActive) {
      startDelivery(order);
    }
  }, [order, deliveryState.isActive, startDelivery]);

  // Si la livraison est marquée livrée dans le contexte, refléter immédiatement dans le statut affiché
  React.useEffect(() => {
    if (deliveryState.status === 'LIVREE') {
      setOrder((prev: any) => (prev ? { ...prev, statut: 'LIVREE' } : prev));
    }
  }, [deliveryState.status]);

  const userRole = useAppSelector(state => state.auth.user?.role);
  // Typage explicite pour les statuts
  const statusSteps: { key: OrderStatus; label: string; icon: ReactElement }[] = [
    { key: 'EN_ATTENTE', label: 'Commande reçue', icon: <CheckCircleIcon color="success" /> },
    { key: 'EN_PREPARATION', label: 'Préparation', icon: <RestaurantIcon sx={{ color: '#ff9800' }} /> },
    { key: 'EN_LIVRAISON', label: 'En livraison', icon: <LocalShippingIcon sx={{ color: '#1976d2' }} /> },
    { key: 'LIVREE', label: 'Livrée', icon: <CheckCircleIcon color="success" /> },
  ];

  type OrderStatus = 'EN_ATTENTE' | 'EN_PREPARATION' | 'EN_LIVRAISON' | 'LIVREE';

  const nextStatus: Record<OrderStatus, OrderStatus | undefined> = {
    EN_ATTENTE: 'EN_PREPARATION',
    EN_PREPARATION: 'EN_LIVRAISON',
    EN_LIVRAISON: 'LIVREE',
    LIVREE: undefined,
  };

  const canValidate = (role: string | undefined, statut: OrderStatus) => {

    if (!role) return false;
    if (statut === 'EN_ATTENTE' && (role === 'CUISINE' || role === 'ADMIN')) return true;
    if (statut === 'EN_PREPARATION' && (role === 'LIVREUR' || role === 'ADMIN')) return true;
    if (statut === 'EN_LIVRAISON' && (role === 'LIVREUR' || role === 'ADMIN')) return true;
    return false;
  };
  const handleValidateStep = async () => {
    

    if (!order) return;
    const statut = order.statut as OrderStatus;
    const next = nextStatus[statut];
    if (!next) return;
    const res = await fetch(`http://localhost:8082/api/orders/${order.id}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(next),
    });
    if (res.ok) {
      const updated = await res.json();
      setOrder(updated);
      setFeedback({ open: true, type: 'success', message: 'Étape validée avec succès !' });
    } else {
      const errorText = await res.text();
      setFeedback({ open: true, type: 'error', message: errorText || 'Erreur lors de la validation de la commande' });
    }
  };

  if (loading) return <Box mt={8} textAlign="center"><CircularProgress /></Box>;
  if (error) return <Alert severity="error">{error}</Alert>;
  if (!order) return <Alert severity="warning">Commande introuvable ou accès non autorisé.</Alert>;
  if (order.statut === 'REFUSEE') return <Alert severity="error">Votre commande a été refusée par l'administrateur.</Alert>;

  return (
    <Box mt={8} mx="auto" maxWidth={700}>
      <Typography variant="h4" mb={3} textAlign="center">Suivi de ma commande</Typography>
      <RealtimeNotification />
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" mb={2}>Statut de la commande</Typography>
        {order.statut === 'EN_ATTENTE' && (
          <Alert severity="info" sx={{ mb: 2 }}>
            Votre commande est en attente de validation par l'administrateur.
          </Alert>
        )}
        <Stepper activeStep={order.statut === 'EN_ATTENTE' ? -1 : statusToStep(order.statut)} alternativeLabel key={order.statut}>
          {steps.map((label, idx) => (
            <Step key={label} completed={order.statut !== 'EN_ATTENTE' && statusToStep(order.statut) > idx} active={order.statut !== 'EN_ATTENTE' && statusToStep(order.statut) === idx}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
        {/* Étapes de livraison */}
        <Box mb={2} display="flex" gap={2} justifyContent="center">
          <Chip
            icon={<CheckCircleIcon color="success" />}
            label="Commande reçue"
            color="default"
            variant="outlined"
            sx={{ fontWeight: 400, fontSize: 16, px: 2, py: 1 }}
          />
          <Chip
            icon={<RestaurantIcon sx={{ color: '#ff9800' }} />}
            label="Préparation"
            color={order.statut === 'EN_PREPARATION' || order.statut === 'EN_LIVRAISON' || order.statut === 'LIVREE' ? 'primary' : 'default'}
            variant={order.statut === 'EN_PREPARATION' || order.statut === 'EN_LIVRAISON' || order.statut === 'LIVREE' ? 'filled' : 'outlined'}
            sx={{ fontWeight: order.statut === 'EN_PREPARATION' || order.statut === 'EN_LIVRAISON' || order.statut === 'LIVREE' ? 700 : 400, fontSize: 16, px: 2, py: 1 }}
          />
          <Chip
            icon={<LocalShippingIcon sx={{ color: '#1976d2' }} />}
            label="En livraison"
            color={order.statut === 'EN_LIVRAISON' || order.statut === 'LIVREE' ? 'primary' : 'default'}
            variant={order.statut === 'EN_LIVRAISON' || order.statut === 'LIVREE' ? 'filled' : 'outlined'}
            sx={{ fontWeight: order.statut === 'EN_LIVRAISON' || order.statut === 'LIVREE' ? 700 : 400, fontSize: 16, px: 2, py: 1 }}
          />
          <Chip
            icon={<CheckCircleIcon color="success" />}
            label="Livrée"
            color={order.statut === 'LIVREE' ? 'primary' : 'default'}
            variant={order.statut === 'LIVREE' ? 'filled' : 'outlined'}
            sx={{ fontWeight: order.statut === 'LIVREE' ? 700 : 400, fontSize: 16, px: 2, py: 1 }}
          />
        </Box>
        {canValidate(userRole, order.statut as OrderStatus) && (
          <Box display="flex" justifyContent="center" mb={2}>
            <Button variant="contained" color="success" size="large" onClick={handleValidateStep}>
              Valider cette étape
            </Button>
          </Box>
        )}
        <Snackbar open={feedback.open} autoHideDuration={4000} onClose={() => setFeedback(f => ({ ...f, open: false }))}>
          <MuiAlert onClose={() => setFeedback(f => ({ ...f, open: false }))} severity={feedback.type} sx={{ width: '100%' }}>
            {feedback.message}
          </MuiAlert>
        </Snackbar>
        <Box mt={2}>
          <Typography>Adresse de livraison : <b>{order.adresse}</b></Typography>
          {order.scheduledTime && (
            <Typography>Livraison programmée : <b>{new Date(order.scheduledTime).toLocaleString('fr-FR')}</b></Typography>
          )}
        </Box>
      </Paper>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" mb={2}>Carte de livraison</Typography>
        {deliveryState.isActive && deliveryState.motoPosition && deliveryState.clientPosition ? (
          <Box sx={{ height: 400, position: 'relative' }}>
            <DeliveryMap 
              motoPosition={deliveryState.motoPosition}
              clientPosition={deliveryState.clientPosition}
              showMoto={true}
            />
            <Box sx={{ 
              position: 'absolute', 
              top: 10, 
              right: 10, 
              bgcolor: 'rgba(255,255,255,0.9)', 
              p: 1, 
              borderRadius: 1,
              zIndex: 1000
            }}>
              <Typography variant="body2" color="primary" fontWeight="bold">
                🛵 Moto en route
              </Typography>
            </Box>
          </Box>
        ) : (
          <DeliveryMap />
        )}
      </Paper>
    </Box>
  );
};

export default OrderTrackingPage; 