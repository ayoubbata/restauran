import React, { useEffect, useState } from 'react';
import { Box, Typography, Paper, Table, TableHead, TableRow, TableCell, TableBody, CircularProgress, Alert, Chip } from '@mui/material';
import { useAppSelector } from '../store/hooks';

const DeliveryHistoryPage: React.FC = () => {
  const { token } = useAppSelector(state => state.auth);
  const [deliveries, setDeliveries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDeliveryHistory = async () => {
      setLoading(true);
      try {
        const res = await fetch('http://localhost:8082/api/deliveries/history', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) throw new Error('Erreur lors du chargement de l\'historique');
        const data = await res.json();
        setDeliveries(data);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };
    fetchDeliveryHistory();
  }, [token]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'EN_ATTENTE': return 'warning';
      case 'EN_LIVRAISON': return 'info';
      case 'LIVREE': return 'success';
      case 'REFUSEE': return 'error';
      default: return 'default';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'EN_ATTENTE': return 'En attente';
      case 'EN_LIVRAISON': return 'En livraison';
      case 'LIVREE': return 'Livrée';
      case 'REFUSEE': return 'Refusée';
      default: return status;
    }
  };

  if (loading) return <Box mt={8} textAlign="center"><CircularProgress /></Box>;
  if (error) return <Alert severity="error">{error}</Alert>;

  return (
    <Box mt={8} mx="auto" maxWidth={1200}>
      <Typography variant="h4" gutterBottom>
        Historique de mes livraisons
      </Typography>
      
      <Paper sx={{ p: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID Commande</TableCell>
              <TableCell>Client</TableCell>
              <TableCell>Adresse</TableCell>
              <TableCell>Prix Total</TableCell>
              <TableCell>Date de création</TableCell>
              <TableCell>Statut</TableCell>
              <TableCell>Heure de ramassage</TableCell>
              <TableCell>Heure de livraison</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {deliveries.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  <Typography variant="body1" color="text.secondary">
                    Aucune livraison dans votre historique
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              deliveries.map((delivery) => (
                <TableRow key={delivery.id}>
                  <TableCell>{delivery.order?.id}</TableCell>
                  <TableCell>
                    {delivery.order?.clientNom} {delivery.order?.clientPrenom}
                  </TableCell>
                  <TableCell>
                    {delivery.order?.address?.street}, {delivery.order?.address?.city}
                  </TableCell>
                  <TableCell>{delivery.order?.prixTotal} €</TableCell>
                  <TableCell>
                    {delivery.order?.createdAt ? 
                      new Date(delivery.order.createdAt).toLocaleString('fr-FR') : 
                      'N/A'
                    }
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={getStatusLabel(delivery.statut)} 
                      color={getStatusColor(delivery.statut) as any}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    {delivery.pickupTime ? 
                      new Date(delivery.pickupTime).toLocaleString('fr-FR') : 
                      'N/A'
                    }
                  </TableCell>
                  <TableCell>
                    {delivery.deliveredTime ? 
                      new Date(delivery.deliveredTime).toLocaleString('fr-FR') : 
                      'N/A'
                    }
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Paper>
    </Box>
  );
};

export default DeliveryHistoryPage; 