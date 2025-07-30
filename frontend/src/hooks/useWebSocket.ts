import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { websocketService } from '../services/websocketService';
import { updateOrder, updateDelivery } from '../store/realtimeSlice';
import { useSnackbar } from 'notistack';

export const useWebSocket = () => {
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'EN_ATTENTE': return '⏳';
      case 'EN_PREPARATION': return '👨‍🍳';
      case 'PRETE': return '✅';
      case 'TERMINEE': return '🎉';
      case 'ASSIGNEE': return '🚚';
      case 'RAMASSEE': return '📦';
      case 'LIVREE': return '🏠';
      default: return '📋';
    }
  };

  const getStatusMessage = (type: string, data: any) => {
    switch (type) {
      case 'order-update':
        return `${getStatusIcon(data.statut)} Commande #${data.id} - ${data.statut}`;
      case 'new-order':
        return `🆕 Nouvelle commande #${data.id} reçue !`;
      case 'order-status-change':
        return `${getStatusIcon(data.statut)} Statut commande #${data.id} → ${data.statut}`;
      case 'delivery-update':
        return `${getStatusIcon(data.statut)} Livraison #${data.id} - ${data.statut}`;
      case 'kitchen-update':
        return `👨‍🍳 Commande #${data.id} en cuisine - ${data.statut}`;
      default:
        return 'Mise à jour reçue';
    }
  };

  useEffect(() => {
    // S'abonner aux événements de commandes
    const unsubscribeOrderUpdate = websocketService.subscribe('order-update', (order: any) => {
      dispatch(updateOrder(order));
      enqueueSnackbar(getStatusMessage('order-update', order), { 
        variant: 'info',
        autoHideDuration: 4000,
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    });

    const unsubscribeNewOrder = websocketService.subscribe('new-order', (order: any) => {
      dispatch(updateOrder(order));
      enqueueSnackbar(getStatusMessage('new-order', order), { 
        variant: 'success',
        autoHideDuration: 6000,
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    });

    const unsubscribeOrderStatusChange = websocketService.subscribe('order-status-change', (order: any) => {
      dispatch(updateOrder(order));
      enqueueSnackbar(getStatusMessage('order-status-change', order), { 
        variant: 'warning',
        autoHideDuration: 5000,
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    });

    // S'abonner aux événements de livraison
    const unsubscribeDeliveryUpdate = websocketService.subscribe('delivery-update', (delivery: any) => {
      dispatch(updateDelivery(delivery));
      enqueueSnackbar(getStatusMessage('delivery-update', delivery), { 
        variant: 'info',
        autoHideDuration: 4000,
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    });

    // S'abonner aux événements de cuisine
    const unsubscribeKitchenUpdate = websocketService.subscribe('kitchen-update', (order: any) => {
      dispatch(updateOrder(order));
      enqueueSnackbar(getStatusMessage('kitchen-update', order), { 
        variant: 'info',
        autoHideDuration: 4000,
        anchorOrigin: { vertical: 'top', horizontal: 'right' }
      });
    });

    // Nettoyer les abonnements
    return () => {
      unsubscribeOrderUpdate();
      unsubscribeNewOrder();
      unsubscribeOrderStatusChange();
      unsubscribeDeliveryUpdate();
      unsubscribeKitchenUpdate();
    };
  }, [dispatch, enqueueSnackbar]);
}; 