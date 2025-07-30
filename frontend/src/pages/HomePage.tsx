import React, { useState } from 'react';
import { Box, Typography, Grid, Card, CardContent, Button, TextField, Alert, CircularProgress, Avatar } from '@mui/material';
import { useAppDispatch } from '../store/hooks';
import { loginUser } from '../store/authSlice';
import { useNavigate } from 'react-router-dom';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import RestaurantIcon from '@mui/icons-material/Restaurant';
import DeliveryDiningIcon from '@mui/icons-material/DeliveryDining';
import PersonIcon from '@mui/icons-material/Person';

const roles = [
  {
    label: 'Administrateur',
    role: 'ADMIN',
    color: '#d32f2f',
    icon: <AdminPanelSettingsIcon fontSize="large" />, 
    email: 'admin@restaurant.com',
    description: 'Gestion complète du restaurant, des utilisateurs et des statistiques.'
  },
  {
    label: 'Cuisine',
    role: 'CUISINE',
    color: '#fbc02d',
    icon: <RestaurantIcon fontSize="large" />, 
    email: 'cuisine@restaurant.com',
    description: 'Préparation des commandes et gestion de la cuisine.'
  },
  {
    label: 'Livreur',
    role: 'LIVREUR',
    color: '#1976d2',
    icon: <DeliveryDiningIcon fontSize="large" />, 
    email: 'livreur@restaurant.com',
    description: 'Suivi et livraison des commandes clients.'
  },
  {
    label: 'Client',
    role: 'CLIENT',
    color: '#43a047',
    icon: <PersonIcon fontSize="large" />, 
    email: 'client@restaurant.com',
    description: 'Commande et suivi de vos plats préférés.'
  },
];

const roleRedirect = {
  ADMIN: '/dashboard',
  CUISINE: '/kitchen',
  LIVREUR: '/delivery',
  CLIENT: '/menu',
};

const HomePage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  // Un état par carte
  const [formStates, setFormStates] = useState(
    roles.map(r => ({
      email: r.email,
      password: '',
      loading: false,
      error: '',
      success: false,
    }))
  );

  const handleChange = (idx: number, field: 'email' | 'password', value: string) => {
    setFormStates(prev => prev.map((f, i) => i === idx ? { ...f, [field]: value } : f));
  };

  const handleSubmit = async (idx: number) => {
    setFormStates(prev => prev.map((f, i) => i === idx ? { ...f, loading: true, error: '', success: false } : f));
    const { email, password } = formStates[idx];
    try {
      await dispatch(loginUser({ email, password })).unwrap();
      setFormStates(prev => prev.map((f, i) => i === idx ? { ...f, loading: false, error: '', success: true } : f));
      setTimeout(() => navigate(roleRedirect[roles[idx].role as keyof typeof roleRedirect]), 800);
    } catch (err: any) {
      setFormStates(prev => prev.map((f, i) => i === idx ? { ...f, loading: false, error: err?.message || 'Erreur de connexion', success: false } : f));
    }
  };

  return (
    <Box minHeight="100vh" sx={{
      background: 'linear-gradient(120deg, #f5f7fa 0%, #c3cfe2 100%)',
      py: 6,
    }}>
      <Typography variant="h3" align="center" fontWeight={700} mb={2} color="#222">
        Bienvenue sur le portail Restaurant
      </Typography>
      <Typography variant="h6" align="center" mb={6} color="#555">
        Choisissez votre espace pour vous authentifier
      </Typography>
      <Grid container spacing={4} justifyContent="center">
        {roles.map((role, idx) => (
          <Grid item xs={12} sm={6} md={3} key={role.role}>
            <Card sx={{
              borderTop: `6px solid ${role.color}`,
              boxShadow: 6,
              borderRadius: 3,
              minHeight: 420,
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              p: 2,
              background: '#fff',
            }}>
              <Avatar sx={{ bgcolor: role.color, width: 64, height: 64, mb: 2 }}>
                {role.icon}
              </Avatar>
              <Typography variant="h5" fontWeight={600} color={role.color} mb={1}>
                {role.label}
              </Typography>
              <Typography variant="body2" color="#666" mb={2} align="center">
                {role.description}
              </Typography>
              <Box component="form" width="100%" mt={1} onSubmit={e => { e.preventDefault(); handleSubmit(idx); }}>
                <TextField
                  label="Email"
                  type="email"
                  value={formStates[idx].email}
                  onChange={e => handleChange(idx, 'email', e.target.value)}
                  fullWidth
                  margin="normal"
                  autoComplete="username"
                  InputProps={{ style: { background: '#f9f9f9' } }}
                />
                <TextField
                  label="Mot de passe"
                  type="password"
                  value={formStates[idx].password}
                  onChange={e => handleChange(idx, 'password', e.target.value)}
                  fullWidth
                  margin="normal"
                  autoComplete="current-password"
                  InputProps={{ style: { background: '#f9f9f9' } }}
                />
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  fullWidth
                  sx={{ mt: 2, background: role.color, fontWeight: 600, fontSize: 16, py: 1.2, borderRadius: 2, boxShadow: 2 }}
                  disabled={formStates[idx].loading}
                >
                  {formStates[idx].loading ? <CircularProgress size={24} color="inherit" /> : 'Se connecter'}
                </Button>
                {formStates[idx].error && <Alert severity="error" sx={{ mt: 2 }}>{formStates[idx].error}</Alert>}
                {formStates[idx].success && <Alert severity="success" sx={{ mt: 2 }}>Connexion réussie !</Alert>}
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default HomePage; 