import React from 'react';
import { Typography, Box } from '@mui/material';
import DeliveryMap from '../components/DeliveryMap';

const DashboardPage: React.FC = () => (
  <Box mt={8} textAlign="center">
    <Typography variant="h4">Tableau de bord</Typography>
    <Box mt={4}>
      <Typography variant="h6" mb={2}>Suivi des livreurs en temps réel</Typography>
      <DeliveryMap />
    </Box>
    {/* TODO: afficher les stats, commandes, etc. */}
  </Box>
);

export default DashboardPage; 