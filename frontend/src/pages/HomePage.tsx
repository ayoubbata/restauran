import React, { useState } from 'react';
import { Box, Typography, Grid, Card, CardContent, Button, TextField, Alert, CircularProgress, Avatar } from '@mui/material';
import { useAppDispatch } from '../store/hooks';
import { loginUser } from '../store/authSlice';
import { useNavigate } from 'react-router-dom';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import RestaurantIcon from '@mui/icons-material/Restaurant';
import DeliveryDiningIcon from '@mui/icons-material/DeliveryDining';
import PersonIcon from '@mui/icons-material/Person';

// Interfaces pour les types de données
interface MenuItem {
  id: number;
  nom: string;
  description: string;
  type: string;
  image: string;
  categories: Array<{ nom: string; prix: number }>;
  supplements: Array<{ nom: string; prix: number; image: string }>;
  disponible: boolean;
  source: 'static' | 'api';
}

interface Category {
  id: number;
  nom: string;
  menuItems: MenuItem[];
}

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

  const runSyncTest = () => {
    console.log('🧪 Test de synchronisation localStorage');
    
    // 1. Vérifier l'état actuel
    console.log('📋 État actuel du localStorage:');
    const currentData = localStorage.getItem('menuModifications');
    if (currentData) {
      const parsed = JSON.parse(currentData);
      console.log('✅ Données trouvées:', Object.keys(parsed).length, 'éléments');
      console.log('📊 Contenu:', parsed);
    } else {
      console.log('❌ Aucune donnée trouvée');
    }

    // 2. Ajouter un menu de test
    console.log('\n➕ Ajout d\'un menu de test...');
    const testMenu = {
      id: Date.now(),
      nom: 'Test Tacos Simple',
      description: 'Tacos de test simple',
      type: 'Tacos',
      image: '/images/tacos-poulet.jpg',
      categories: [
        { nom: 'L', prix: 30 },
        { nom: 'XL', prix: 45 }
      ],
      supplements: [
        { nom: 'Fromage', prix: 3, image: '/images/fromage.jpg' }
      ],
      disponible: true,
      source: 'static'
    };

    const savedModifications = localStorage.getItem('menuModifications') || '{}';
    const modifications = JSON.parse(savedModifications);
    modifications[testMenu.id] = testMenu;
    localStorage.setItem('menuModifications', JSON.stringify(modifications));

    console.log('✅ Menu ajouté:', testMenu.nom);
    console.log('💾 Total des menus:', Object.keys(modifications).length);

    // 3. Simuler la logique de MenuPage
    console.log('\n🔄 Simulation de MenuPage...');
    const apiMenu: Category[] = []; // Menu API vide pour le test
    let modifiedMenu: Category[] = apiMenu;

    const modificationsToProcess = JSON.parse(localStorage.getItem('menuModifications') || '{}');
    console.log('📝 Modifications à traiter:', Object.keys(modificationsToProcess).length);

    Object.values(modificationsToProcess).forEach((modification: any, index: number) => {
      console.log(`🔍 Traitement élément ${index + 1}:`, modification.nom);
      
      if (modification && !modification.deleted && modification.source === 'static') {
        console.log('✅ Élément valide:', modification.nom);
        
        let categoryName = modification.type;
        if (categoryName === '__NEW__') {
          categoryName = 'Autre';
        }
        
        let targetCategory = modifiedMenu.find((cat: Category) => 
          cat.nom.toLowerCase() === categoryName.toLowerCase()
        );
        
        if (!targetCategory) {
          targetCategory = {
            id: Date.now() + Math.random(),
            nom: categoryName,
            menuItems: []
          };
          modifiedMenu.push(targetCategory);
          console.log('📁 Nouvelle catégorie créée:', categoryName);
        } else {
          console.log('📁 Catégorie existante trouvée:', categoryName);
        }
        
        const newMenuItem: MenuItem = {
          id: modification.id,
          nom: modification.nom,
          description: modification.description,
          type: modification.type || 'Autre',
          image: modification.image,
          categories: modification.categories || [{ nom: 'Standard', prix: modification.categories?.[0]?.prix || 0 }],
          supplements: modification.supplements || [],
          disponible: modification.disponible,
          source: 'static'
        };
        
        targetCategory.menuItems.push(newMenuItem);
        console.log('✅ Menu ajouté dans la catégorie:', newMenuItem.nom, '->', targetCategory.nom);
      } else {
        console.log('❌ Élément ignoré:', modification.nom);
      }
    });

    // 4. Afficher le résultat final
    console.log('\n🎯 Menu final généré:');
    if (modifiedMenu.length === 0) {
      console.log('❌ Aucune catégorie trouvée');
    } else {
      modifiedMenu.forEach((category: Category) => {
        console.log(`📂 Catégorie: ${category.nom} (${category.menuItems.length} éléments)`);
        category.menuItems.forEach((item: MenuItem) => {
          const prix = item.categories?.[0]?.prix || 0;
          console.log(`  - ${item.nom}: ${prix} dh`);
        });
      });
    }

    console.log('\n✅ Test terminé ! Vérifiez maintenant votre application React.');
    alert('Test de synchronisation terminé ! Vérifiez la console pour les résultats.');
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
      
      {/* Bouton de test de synchronisation */}
      <Box textAlign="center" mb={4}>
        <Button
          variant="outlined"
          color="secondary"
          onClick={runSyncTest}
          sx={{
            borderColor: '#9c27b0',
            color: '#9c27b0',
            fontWeight: 600,
            px: 3,
            py: 1.5,
            borderRadius: 2,
            '&:hover': {
              borderColor: '#7b1fa2',
              backgroundColor: '#f3e5f5'
            }
          }}
        >
          🧪 Tester la synchronisation localStorage
        </Button>
      </Box>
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