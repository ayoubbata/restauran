import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box, Chip, Fade } from '@mui/material';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAppSelector } from '../store/hooks';
import LogoutButton from './LogoutButton';

const Navigation: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAppSelector(state => state.auth);

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'ADMIN': return '👑';
      case 'CUISINE': return '👨‍🍳';
      case 'LIVREUR': return '🚚';
      case 'CLIENT': return '👤';
      default: return '👤';
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'ADMIN': return 'error';
      case 'CUISINE': return 'warning';
      case 'LIVREUR': return 'info';
      case 'CLIENT': return 'success';
      default: return 'default';
    }
  };

  const navItems = [
    { path: '/menu', label: '🍽️ Menu', roles: ['CLIENT', 'ADMIN'] },
    { path: '/orders-tracking', label: '📦 Suivi de commande', roles: ['CLIENT'] },
    { path: '/dashboard', label: '📊 Dashboard', roles: ['ADMIN'] },
    { path: '/orders-history', label: '📋 Historique', roles: ['ADMIN'] },
    { path: '/kitchen', label: '👨‍🍳 Cuisine', roles: ['CUISINE', 'ADMIN'] },
    { path: '/delivery', label: '🚚 Livraison', roles: ['LIVREUR', 'ADMIN'] },
    { path: '/delivery-approval', label: '🚚 Commandes à livrer', roles: ['LIVREUR'] },
    { path: '/delivery-history', label: '📋 Historique livraisons', roles: ['LIVREUR'] },
    // Nouveau bouton gestion des menus
    { path: '/admin-menus', label: '🛠️ Gestion des menus', roles: ['ADMIN'] },
  ];

  const filteredNavItems = navItems.filter(item => 
    item.roles.includes(user?.role || 'CLIENT')
  );

  return (
    <Fade in={true} timeout={500}>
      <AppBar position="fixed" elevation={3} sx={{ backgroundColor: 'primary.main' }}>
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 'bold' }}>
            🍕 Restaurant Manager
          </Typography>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {filteredNavItems.map((item) => (
              <Button
                key={item.path}
                color="inherit"
                onClick={() => navigate(item.path)}
                sx={{
                  borderRadius: 2,
                  textTransform: 'none',
                  backgroundColor: location.pathname === item.path ? 'rgba(255,255,255,0.1)' : 'transparent',
                  '&:hover': {
                    backgroundColor: 'rgba(255,255,255,0.2)',
                  }
                }}
              >
                {item.label}
              </Button>
            ))}
            
            {user && (
              <Chip
                label={`${getRoleIcon(user.role)} ${user.nom}`}
                color={getRoleColor(user.role) as any}
                size="small"
                sx={{ fontWeight: 'bold' }}
              />
            )}
            
            {user?.role === 'CUISINE' && (
              <Button component={Link} to="/admin/orders" color="secondary" variant="contained" sx={{ ml: 2, fontWeight: 700 }}>
                Commandes à valider
              </Button>
            )}

            <LogoutButton />
          </Box>
        </Toolbar>
      </AppBar>
    </Fade>
  );
};

export default Navigation; 