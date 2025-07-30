import React, { useEffect, useState } from 'react';
import { Typography, Box, CircularProgress, Alert, Card, CardContent, Grid, Button, IconButton } from '@mui/material';
import LogoutButton from '../components/LogoutButton';
import { fetchMenu } from '../api/menuApi';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { addToCart } from '../store/cartSlice';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import CategoryModal from '../components/CategoryModal';
import { createCategory, updateCategory, deleteCategory } from '../api/menuApi';
import { Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import MenuItemModal from '../components/MenuItemModal';
import { createMenuItem, updateMenuItem, deleteMenuItem } from '../api/menuApi';

interface MenuItem {
  id: number;
  nom: string;
  description: string;
  prix: number;
  imageUrl?: string;
  disponible: boolean;
  category?: { id: number; nom: string };
}
interface Category {
  id: number;
  nom: string;
  menuItems: MenuItem[];
}

const MenuPage: React.FC = () => {
  const [menu, setMenu] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user, token } = useAppSelector(state => state.auth);
  const isAdmin = user?.role === 'ADMIN';
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editCategory, setEditCategory] = useState<Category | null>(null);
  const [deleteCategoryId, setDeleteCategoryId] = useState<number | null>(null);
  const [menuItemModalOpen, setMenuItemModalOpen] = useState(false);
  const [editMenuItem, setEditMenuItem] = useState<MenuItem | null>(null);
  const [editMenuItemCategoryId, setEditMenuItemCategoryId] = useState<number | null>(null);
  const [deleteMenuItemId, setDeleteMenuItemId] = useState<number | null>(null);
  const dispatch = useAppDispatch();

  useEffect(() => {
    fetchMenu()
      .then(setMenu)
      .catch(() => setError('Erreur lors du chargement du menu'))
      .finally(() => setLoading(false));
  }, []);

  const handleAddCategory = () => {
    setEditCategory(null);
    setCategoryModalOpen(true);
  };
  const handleEditCategory = (cat: Category) => {
    setEditCategory(cat);
    setCategoryModalOpen(true);
  };
  const handleDeleteCategory = (id: number) => {
    setDeleteCategoryId(id);
  };
  const handleCategorySubmit = async (data: { nom: string }) => {
    if (!token) return;
    try {
      if (editCategory) {
        await updateCategory(editCategory.id, data, token);
      } else {
        await createCategory(data, token);
      }
      setCategoryModalOpen(false);
      setEditCategory(null);
      fetchMenu().then(setMenu);
    } catch (e) {
      alert('Erreur lors de la sauvegarde de la catégorie');
    }
  };
  const handleConfirmDeleteCategory = async () => {
    if (!token || deleteCategoryId == null) return;
    try {
      await deleteCategory(deleteCategoryId, token);
      setDeleteCategoryId(null);
      fetchMenu().then(setMenu);
    } catch (e) {
      alert('Erreur lors de la suppression');
    }
  };

  const handleAddMenuItem = (categoryId: number) => {
    setEditMenuItem(null);
    setEditMenuItemCategoryId(categoryId);
    setMenuItemModalOpen(true);
  };
  const handleEditMenuItem = (item: MenuItem, categoryId: number) => {
    setEditMenuItem({ ...item, category: { id: categoryId, nom: '' } });
    setEditMenuItemCategoryId(categoryId);
    setMenuItemModalOpen(true);
  };
  const handleDeleteMenuItem = (id: number) => {
    setDeleteMenuItemId(id);
  };
  const handleMenuItemSubmit = async (data: any) => {
    if (!token) return;
    try {
      if (editMenuItem) {
        await updateMenuItem(editMenuItem.id, data, token);
      } else {
        await createMenuItem({ ...data, category: { id: editMenuItemCategoryId } }, token);
      }
      setMenuItemModalOpen(false);
      setEditMenuItem(null);
      setEditMenuItemCategoryId(null);
      fetchMenu().then(setMenu);
    } catch (e) {
      alert('Erreur lors de la sauvegarde du plat');
    }
  };
  const handleConfirmDeleteMenuItem = async () => {
    if (!token || deleteMenuItemId == null) return;
    try {
      await deleteMenuItem(deleteMenuItemId, token);
      setDeleteMenuItemId(null);
      fetchMenu().then(setMenu);
    } catch (e) {
      alert('Erreur lors de la suppression');
    }
  };

  return (
    <Box mt={8} mx="auto" maxWidth={900}>
      <LogoutButton />
      <Typography variant="h3" mb={4} textAlign="center" sx={{ color: '#fff', fontWeight: 900, textShadow: '0 2px 8px rgba(0,0,0,0.25)' }}>
        Notre Menu
      </Typography>
      {loading && <CircularProgress />}
      {error && <Alert severity="error">{error}</Alert>}
      {!loading && !error && menu.map(category => (
        <Box key={category.id} mb={4}>
          {/* Sous-titre professionnel avant chaque catégorie */}
          <Typography
            variant="h4"
            textAlign="left"
            sx={{
              color: '#fff',
              fontWeight: 800,
              textShadow: '0 2px 8px rgba(0,0,0,0.25)',
              background: 'linear-gradient(90deg, #fff 60%, #fbc02d 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              letterSpacing: 1.5,
              mb: 2,
              mt: 4,
              pl: 1
            }}
          >
            {(() => {
              const nom = category.nom.toLowerCase();
              if (nom.includes('taco')) return 'Nos Tacos';
              if (nom.includes('pizza')) return 'Nos Pizzas';
              if (nom.includes('burger')) return 'Nos Burgers';
              if (nom.includes('sandwich')) return 'Nos Sandwichs';
              if (nom.includes('salade')) return 'Nos Salades';
              if (nom.includes('passticio')) return 'Nos Passticios';
              if (nom.includes('boisson') || nom.includes('drink')) return 'Nos Boissons';
              return `Nos ${category.nom.charAt(0).toUpperCase() + category.nom.slice(1)}`;
            })()}
          </Typography>
          <Box display="flex" alignItems="center" mb={2}>
            {isAdmin && (
              <>
                <IconButton color="primary" size="small" onClick={() => handleEditCategory(category)}><EditIcon /></IconButton>
                <IconButton color="error" size="small" onClick={() => handleDeleteCategory(category.id)}><DeleteIcon /></IconButton>
                <Button startIcon={<AddIcon />} size="small" onClick={() => handleAddMenuItem(category.id)}>Ajouter un plat</Button>
              </>
            )}
          </Box>
          {/* Grille des produits de la catégorie */}
          <Grid container spacing={2}>
            {category.menuItems.map(item => (
              <Grid item xs={12} sm={6} md={4} key={item.id}>
                <Card>
                  <CardContent>
                    <Box display="flex" alignItems="center">
                      <Typography variant="h6" flexGrow={1}>{item.nom}</Typography>
                      {isAdmin && (
                        <>
                          <IconButton color="primary" size="small" onClick={() => handleEditMenuItem(item, category.id)}><EditIcon /></IconButton>
                          <IconButton color="error" size="small" onClick={() => handleDeleteMenuItem(item.id)}><DeleteIcon /></IconButton>
                        </>
                      )}
                    </Box>
                    <Typography variant="body2" color="text.secondary">{item.description}</Typography>
                    <Typography variant="subtitle1" color="primary">
                      {item.prix.toLocaleString('fr-MA', { style: 'currency', currency: 'MAD' })}
                    </Typography>
                    {!item.disponible && <Typography color="error">Indisponible</Typography>}
                    {item.disponible && !isAdmin && (
                      <Button
                        startIcon={<ShoppingCartIcon />}
                        size="small"
                        variant="contained"
                        sx={{ mt: 1 }}
                        onClick={() => dispatch(addToCart({ ...item, id: item.id.toString(), quantity: 1 }))}
                      >
                        Ajouter au panier
                      </Button>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
          {isAdmin && (
            <Button startIcon={<AddIcon />} size="small" sx={{ mt: 2 }} onClick={handleAddCategory}>
              Ajouter une catégorie
            </Button>
          )}
        </Box>
      ))}
      <CategoryModal
        open={categoryModalOpen}
        onClose={() => { setCategoryModalOpen(false); setEditCategory(null); }}
        onSubmit={handleCategorySubmit}
        initialValue={editCategory ? { nom: editCategory.nom } : undefined}
        isEdit={!!editCategory}
      />
      <MenuItemModal
        open={menuItemModalOpen}
        onClose={() => { setMenuItemModalOpen(false); setEditMenuItem(null); setEditMenuItemCategoryId(null); }}
        onSubmit={handleMenuItemSubmit}
        initialValue={editMenuItem || undefined}
        categories={menu.map(cat => ({ id: cat.id, nom: cat.nom }))}
        isEdit={!!editMenuItem}
      />
      <Dialog open={!!deleteCategoryId} onClose={() => setDeleteCategoryId(null)}>
        <DialogTitle>Confirmer la suppression</DialogTitle>
        <DialogContent>Voulez-vous vraiment supprimer cette catégorie ?</DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteCategoryId(null)}>Annuler</Button>
          <Button color="error" onClick={handleConfirmDeleteCategory}>Supprimer</Button>
        </DialogActions>
      </Dialog>
      <Dialog open={!!deleteMenuItemId} onClose={() => setDeleteMenuItemId(null)}>
        <DialogTitle>Confirmer la suppression</DialogTitle>
        <DialogContent>Voulez-vous vraiment supprimer ce plat ?</DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteMenuItemId(null)}>Annuler</Button>
          <Button color="error" onClick={handleConfirmDeleteMenuItem}>Supprimer</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default MenuPage; 