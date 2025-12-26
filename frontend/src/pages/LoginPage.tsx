import React, { useState } from 'react';
import { Box, Typography, Grid, Card, CardContent, Button, TextField, Alert, CircularProgress, Avatar } from '@mui/material';
import { useAppDispatch } from '../store/hooks';
import { loginUser } from '../store/authSlice';
import { useNavigate } from 'react-router-dom';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import RestaurantIcon from '@mui/icons-material/Restaurant';
import DeliveryDiningIcon from '@mui/icons-material/DeliveryDining';
import PersonIcon from '@mui/icons-material/Person';
import { keyframes } from '@emotion/react';

const roles = [
  {
    label: 'Administrateur',
    role: 'ADMIN',
    color: '#d32f2f',
    icon: <AdminPanelSettingsIcon fontSize="large" />, 
    email: 'admin@restaurant.com',
    description: 'Accès complet à la gestion du restaurant, des utilisateurs et des statistiques.'
  },
  {
    label: 'Cuisine',
    role: 'CUISINE',
    color: '#fbc02d',
    icon: <RestaurantIcon fontSize="large" />, 
    email: 'cuisine@restaurant.com',
    description: 'Préparation des commandes et gestion de la cuisine en temps réel.'
  },
  {
    label: 'Livreur',
    role: 'LIVREUR',
    color: '#1976d2',
    icon: <DeliveryDiningIcon fontSize="large" />, 
    email: 'livreur@restaurant.com',
    description: 'Suivi et livraison des commandes aux clients.'
  },
  {
    label: 'Client',
    role: 'CLIENT',
    color: '#388e3c',
    icon: <PersonIcon fontSize="large" />, 
    email: 'client@restaurant.com',
    description: 'Commande de plats, suivi et historique personnel.'
  },
];

const roleRedirect: Record<string, string> = {
  ADMIN: '/dashboard',
  CUISINE: '/kitchen',
  LIVREUR: '/delivery',
  CLIENT: '/menu',
};

// Animation shimmer
const shimmer = keyframes`
  0% { background-position: -500px 0; }
  100% { background-position: 500px 0; }
`;

const LoginPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [formStates, setFormStates] = useState(
    roles.map(r => ({ email: r.email, password: '', loading: false, error: '', success: false }))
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
    <Box
      minHeight="100vh"
      display="flex"
      flexDirection="column"
      justifyContent="center"
      alignItems="center"
      sx={{
        position: 'relative',
        zIndex: 1,
      }}
    >
      {/* Overlay flou et sombre */}
      <Box
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          backgroundImage: `url(${process.env.PUBLIC_URL || ''}/images/restaurant.jpg)`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'blur(8px) brightness(0.7)',
          zIndex: 0,
        }}
      />
      {/* Overlay sombre supplémentaire pour le contraste */}
      <Box
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(0,0,0,0.35)',
          zIndex: 1,
        }}
      />
      <Box sx={{ position: 'relative', zIndex: 2, width: '100%' }}>
        <Typography
          variant="h3"
          align="center"
          sx={{
            color: 'transparent',
            fontWeight: 1000,
            fontFamily: 'Montserrat, Arial, sans-serif',
            textTransform: 'capitalize',
            mb: 2,
            mt: 0,
            fontSize: { xs: '2.1rem', md: '2.6rem', lg: '3rem' },
            letterSpacing: 1.1,
            background: 'linear-gradient(90deg, #16213e 20%, #23395d 50%, #1a237e 80%)',
            backgroundSize: '200% 100%',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            animation: `${shimmer} 2.5s linear infinite`,
          }}
        >
          Bienvenue à l’espace Restaurant
        </Typography>
        <Typography
          variant="subtitle1"
          align="center"
          sx={{
            color: 'transparent',
            fontWeight: 900,
            fontFamily: 'Montserrat, Arial, sans-serif',
            fontSize: { xs: '1.08rem', md: '1.22rem' },
            letterSpacing: 0.8,
            mb: 5,
            textTransform: 'capitalize',
            background: 'linear-gradient(90deg, #23395d 20%, #1a237e 50%, #16213e 80%)',
            backgroundSize: '200% 100%',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            animation: `${shimmer} 2.5s linear infinite`,
          }}
        >
          Choisissez votre espace et connectez-vous avec vos identifiants
        </Typography>
        <Grid container spacing={4} justifyContent="center" alignItems="center" maxWidth={1200} sx={{ width: '100%', margin: '0 auto' }}>
          {roles.map((role, idx) => (
            <Grid item xs={12} sm={6} md={3} key={role.role} display="flex" justifyContent="center">
              <Card sx={{ borderTop: `6px solid ${role.color}`, boxShadow: 8, borderRadius: 3, background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(2px)' }}>
                <CardContent>
                  <Box display="flex" flexDirection="column" alignItems="center" mb={2}>
                    <Avatar sx={{ bgcolor: role.color, width: 56, height: 56, mb: 1 }}>
                      {role.icon}
                    </Avatar>
                    <Typography variant="h6" fontWeight={700} color={role.color} mb={1}>{role.label}</Typography>
                    <Typography variant="body2" color="text.secondary" mb={2} textAlign="center">{role.description}</Typography>
                  </Box>
                  <TextField
                    label="Email"
                    type="email"
                    value={formStates[idx].email}
                    onChange={e => handleChange(idx, 'email', e.target.value)}
                    fullWidth
                    margin="normal"
                    autoComplete="username"
                  />
                  <TextField
                    label="Mot de passe"
                    type="password"
                    value={formStates[idx].password}
                    onChange={e => handleChange(idx, 'password', e.target.value)}
                    fullWidth
                    margin="normal"
                    autoComplete="current-password"
                  />
                  {formStates[idx].error && <Alert severity="error" sx={{ mt: 2 }}>{formStates[idx].error}</Alert>}
                  {formStates[idx].success && <Alert severity="success" sx={{ mt: 2 }}>Connexion réussie !</Alert>}
                  <Button
                    variant="contained"
                    color="primary"
                    fullWidth
                    sx={{ mt: 2, fontWeight: 700, bgcolor: role.color, ':hover': { bgcolor: role.color } }}
                    onClick={() => handleSubmit(idx)}
                    disabled={formStates[idx].loading}
                    size="large"
                  >
                    {formStates[idx].loading ? <CircularProgress size={24} color="inherit" /> : 'Connexion'}
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>
    </Box>
  );
};

export default LoginPage; 