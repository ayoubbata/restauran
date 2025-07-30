import React, { useState, useEffect } from 'react';
import { Box, Typography, Button, TextField, Card, CardContent, CardActions, Grid, IconButton } from '@mui/material';
import { Edit as EditIcon, Delete as DeleteIcon, Add as AddIcon } from '@mui/icons-material';
import MenuItemModal from '../components/MenuItemModal';
import { useAppSelector } from '../store/hooks';
import { createMenuItem, fetchCategories, fetchMenu, updateMenuItem, deleteMenuItem } from '../api/menuApi';
import Snackbar from '@mui/material/Snackbar';

// Définition locale du type CategoryOption
interface CategoryOption { id: number; nom: string; }

interface MenuItem {
  id: number;
  nom: string;
  description: string;
  prix: number;
  imageUrl?: string;
  disponible: boolean;
  category?: { id: number; nom: string };
  source: 'static' | 'api'; // Ajout du champ source
}

const DEFAULT_TYPES = ['Tacos', 'Pizza', 'Burger', 'Sandwich', 'Salade', 'Passticio', 'Boisson'];

const AdminMenusPage: React.FC = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [types, setTypes] = useState<string[]>(DEFAULT_TYPES);
  const [showTypeInput, setShowTypeInput] = useState(false);
  const [newType, setNewType] = useState('');
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const user = useAppSelector(state => state.auth.user);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({ open: false, message: '', severity: 'success' });
  const token = useAppSelector(state => state.auth.token) || '';

  const handleAddType = () => {
    if (newType && !types.includes(newType)) {
      setTypes([...types, newType]);
      setNewType('');
      setShowTypeInput(false);
    }
  };

  const loadMenuItems = async () => {
    try {
      setLoading(true);
      
      // Plats statiques avec les vrais prix exacts du menu client
      const defaultStaticItems = [
        // Pizzas - Grandes
        { id: 1, nom: 'Pizza Margherita Grande', description: 'Tomate, mozzarella, basilic frais - Grande', prix: 30, disponible: true, category: { nom: 'Pizza Grande' }, source: 'static' },
        { id: 2, nom: 'Pizza 4 Saisons Grande', description: 'Tomate, mozzarella, jambon, champignons, artichauts, olives - Grande', prix: 52, disponible: true, category: { nom: 'Pizza Grande' }, source: 'static' },
        { id: 3, nom: 'Pizza Fruits de Mer Grande', description: 'Tomate, mozzarella, fruits de mer - Grande', prix: 49, disponible: true, category: { nom: 'Pizza Grande' }, source: 'static' },
        
        // Pizzas - Petites
        { id: 4, nom: 'Pizza Margherita Petite', description: 'Tomate, mozzarella, basilic frais - Petite', prix: 22, disponible: true, category: { nom: 'Pizza Petite' }, source: 'static' },
        { id: 5, nom: 'Pizza 4 Saisons Petite', description: 'Tomate, mozzarella, jambon, champignons, artichauts, olives - Petite', prix: 39, disponible: true, category: { nom: 'Pizza Petite' }, source: 'static' },
        { id: 6, nom: 'Pizza Fruits de Mer Petite', description: 'Tomate, mozzarella, fruits de mer - Petite', prix: 36, disponible: true, category: { nom: 'Pizza Petite' }, source: 'static' },
        
        // Burgers - Prix uniques
        { id: 7, nom: 'Cheese Burger', description: 'Pain, steak, cheddar, salade, sauce burger', prix: 35, disponible: true, category: { nom: 'Burger' }, source: 'static' },
        { id: 8, nom: 'Crispy Burger', description: 'Pain, poulet croustillant, salade, sauce maison', prix: 44, disponible: true, category: { nom: 'Burger' }, source: 'static' },
        { id: 9, nom: 'Black Burger', description: 'Pain noir, steak, cheddar, oignons caramélisés, sauce BBQ', prix: 56, disponible: true, category: { nom: 'Burger' }, source: 'static' },
        
        // Tacos - L
        { id: 10, nom: 'Tacos Mixte L', description: 'Galette, viande mixte, sauce fromagère - L', prix: 38, disponible: true, category: { nom: 'Tacos L' }, source: 'static' },
        { id: 11, nom: 'Tacos Poulet L', description: 'Galette, poulet, sauce fromagère - L', prix: 32, disponible: true, category: { nom: 'Tacos L' }, source: 'static' },
        { id: 12, nom: 'Tacos Viande Hachée L', description: 'Galette, viande hachée, sauce fromagère - L', prix: 34, disponible: true, category: { nom: 'Tacos L' }, source: 'static' },
        
        // Tacos - XL
        { id: 13, nom: 'Tacos Mixte XL', description: 'Galette, viande mixte, sauce fromagère - XL', prix: 50, disponible: true, category: { nom: 'Tacos XL' }, source: 'static' },
        { id: 14, nom: 'Tacos Poulet XL', description: 'Galette, poulet, sauce fromagère - XL', prix: 44, disponible: true, category: { nom: 'Tacos XL' }, source: 'static' },
        { id: 15, nom: 'Tacos Viande Hachée XL', description: 'Galette, viande hachée, sauce fromagère - XL', prix: 46, disponible: true, category: { nom: 'Tacos XL' }, source: 'static' },
        
        // Sandwichs - Mini
        { id: 16, nom: 'Sandwich Poulet Mini', description: 'Pain, poulet, crudités, sauce maison - Mini', prix: 23, disponible: true, category: { nom: 'Sandwich Mini' }, source: 'static' },
        { id: 17, nom: 'Sandwich Thon Mini', description: 'Pain, thon, crudités, sauce maison - Mini', prix: 20, disponible: true, category: { nom: 'Sandwich Mini' }, source: 'static' },
        { id: 18, nom: 'Sandwich Mixte Mini', description: 'Pain, viande mixte, crudités, sauce maison - Mini', prix: 25, disponible: true, category: { nom: 'Sandwich Mini' }, source: 'static' },
        
        // Sandwichs - Grand
        { id: 19, nom: 'Sandwich Poulet Grand', description: 'Pain, poulet, crudités, sauce maison - Grand', prix: 33, disponible: true, category: { nom: 'Sandwich Grand' }, source: 'static' },
        { id: 20, nom: 'Sandwich Thon Grand', description: 'Pain, thon, crudités, sauce maison - Grand', prix: 30, disponible: true, category: { nom: 'Sandwich Grand' }, source: 'static' },
        { id: 21, nom: 'Sandwich Mixte Grand', description: 'Pain, viande mixte, crudités, sauce maison - Grand', prix: 35, disponible: true, category: { nom: 'Sandwich Grand' }, source: 'static' },
        
        // Passticios - Prix uniques
        { id: 22, nom: 'Passticio Poulet', description: 'Pâtes gratinées au poulet, sauce maison', prix: 35, disponible: true, category: { nom: 'Passticio' }, source: 'static' },
        { id: 23, nom: 'Passticio Viande Hachée', description: 'Pâtes gratinées à la viande hachée, sauce maison', prix: 38, disponible: true, category: { nom: 'Passticio' }, source: 'static' },
        { id: 24, nom: 'Passticio Mixte', description: 'Pâtes gratinées aux viandes mixtes, sauce maison', prix: 43, disponible: true, category: { nom: 'Passticio' }, source: 'static' },
        
        // Salades - Prix uniques
        { id: 25, nom: 'Salade Rapide', description: 'Salade composée fraîche et rapide', prix: 31, disponible: true, category: { nom: 'Salade' }, source: 'static' },
        { id: 26, nom: 'Salade Fruit de Mer', description: 'Salade aux fruits de mer, fraîcheur garantie', prix: 41, disponible: true, category: { nom: 'Salade' }, source: 'static' },
        { id: 27, nom: 'Salade César', description: 'Salade César classique, poulet, croûtons, parmesan', prix: 43, disponible: true, category: { nom: 'Salade' }, source: 'static' },
        
        // Boissons - Prix uniques
        { id: 28, nom: 'Coca Cola', description: 'Boisson gazeuse rafraîchissante', prix: 8, disponible: true, category: { nom: 'Boisson' }, source: 'static' },
        { id: 29, nom: 'Fanta', description: "Boisson gazeuse à l'orange", prix: 8, disponible: true, category: { nom: 'Boisson' }, source: 'static' },
        { id: 30, nom: 'Sprite', description: 'Boisson gazeuse citron-lime', prix: 8, disponible: true, category: { nom: 'Boisson' }, source: 'static' },
        { id: 31, nom: 'Pepsi', description: 'Boisson gazeuse au cola', prix: 8, disponible: true, category: { nom: 'Boisson' }, source: 'static' },
        { id: 32, nom: "Jus d'Orange", description: "Jus d'orange frais", prix: 16, disponible: true, category: { nom: 'Boisson' }, source: 'static' },
        { id: 33, nom: "Jus Citron", description: 'Jus de citron frais', prix: 14, disponible: true, category: { nom: 'Boisson' }, source: 'static' },
        
        // Accompagnements - Prix uniques
        { id: 34, nom: 'Frites', description: 'Portion de frites', prix: 15, disponible: true, category: { nom: 'Accompagnement' }, source: 'static' },
        
        // Suppléments individuels - Prix uniques
        { id: 35, nom: 'Fromage', description: 'Supplément fromage', prix: 5, disponible: true, category: { nom: 'Supplément' }, source: 'static' },
        { id: 36, nom: 'Tacos Gratiné', description: 'Supplément tacos gratiné', prix: 10, disponible: true, category: { nom: 'Supplément' }, source: 'static' },
        { id: 37, nom: 'Extra Oignon', description: 'Supplément oignon', prix: 3, disponible: true, category: { nom: 'Supplément' }, source: 'static' },
        { id: 38, nom: 'Extra Tomate', description: 'Supplément tomate', prix: 3, disponible: true, category: { nom: 'Supplément' }, source: 'static' },
        { id: 39, nom: 'Extra Laitue', description: 'Supplément laitue', prix: 3, disponible: true, category: { nom: 'Supplément' }, source: 'static' }
      ];
      
      // Charger les modifications sauvegardées depuis localStorage
      const savedModifications = localStorage.getItem('menuModifications');
      let modifiedStaticItems = defaultStaticItems;
      
      if (savedModifications) {
        try {
          const modifications = JSON.parse(savedModifications);
          console.log('Modifications chargées:', modifications);
          modifiedStaticItems = defaultStaticItems
            .filter(item => !modifications[item.id]?.deleted) // Exclure les éléments supprimés
            .map(item => {
              const modification = modifications[item.id];
              if (modification && !modification.deleted) {
                // Correction : forcer category à être un objet
                let mergedCategory = modification.category;
                if (mergedCategory && typeof mergedCategory === 'string') {
                  mergedCategory = { nom: mergedCategory };
                }
                const mergedItem = { ...item, ...modification, category: mergedCategory ?? item.category };
                // Log spécial pour debug
                if (item.category?.nom === 'Supplément') {
                  console.log(`🔧 SUPPLEMENT FUSION - ${item.nom} - Prix final: ${mergedItem.prix}, Catégorie:`, mergedItem.category);
                }
                return mergedItem;
              }
              return item;
            });
        } catch (error) {
          console.error('Erreur lors du chargement des modifications:', error);
        }
      }
      
      let apiItems: any[] = [];
      
      // Essayer de récupérer les plats de l'API (optionnel)
      try {
        const apiData = await fetchMenu();
        apiItems = apiData.flatMap((category: any) => 
          (category.menuItems || []).map((item: any) => ({
            ...item,
            category: category,
            source: 'api'
          }))
        );
      } catch (apiError) {
        console.log('API non disponible, utilisation des plats statiques uniquement');
      }
      
      // Combiner les plats statiques modifiés et API
      const allItems = [...modifiedStaticItems, ...apiItems];
      
      // Log pour vérifier les suppléments
      const supplements = allItems.filter(item => item.category?.nom === 'Supplément');
      console.log('🔧 SUPPLEMENTS CHARGES:', supplements.map(s => ({ nom: s.nom, prix: s.prix, id: s.id })));
      
      // Log pour voir tous les suppléments attendus
      const expectedSupplements = defaultStaticItems.filter(item => item.category?.nom === 'Supplément');
      console.log('🔧 SUPPLEMENTS ATTENDUS:', expectedSupplements.map(s => ({ nom: s.nom, prix: s.prix, id: s.id })));
      
      // Log pour voir les suppléments manquants
      const missingSupplements = expectedSupplements.filter(expected => 
        !supplements.some(loaded => loaded.id === expected.id)
      );
      if (missingSupplements.length > 0) {
        console.log('🔧 SUPPLEMENTS MANQUANTS:', missingSupplements.map(s => ({ nom: s.nom, prix: s.prix, id: s.id })));
        console.log('🔧 SUPPLEMENTS MANQUANTS - IDs:', missingSupplements.map(s => s.id));
        // --- SUPPRESSION DE LA RESTAURATION AUTOMATIQUE ---
        // On n'efface plus les modifications, on laisse l'admin gérer
      }
      
      // Log pour debug la liste finale
      console.log('🔧 LISTE FINALE DES PLATS:', [...modifiedStaticItems, ...apiItems]);
      setMenuItems([...modifiedStaticItems, ...apiItems]);
    } catch (error) {
      console.error('Error loading menu items:', error);
      setSnackbar({ open: true, message: 'Erreur lors du chargement des plats', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleAddMenu = async (data: any) => {
    try {
      console.log('Sending data to API:', data);
      
      // Essayer d'ajouter via l'API
      try {
        await createMenuItem(data, token || undefined);
        setSnackbar({ open: true, message: 'Menu ajouté avec succès !', severity: 'success' });
      } catch (apiError) {
        // Si l'API n'est pas disponible, ajouter localement
        const newItem = {
          ...data,
          id: Date.now(), // ID temporaire
          source: 'static' as const
        };
        setMenuItems(prevItems => [...prevItems, newItem]);
        setSnackbar({ open: true, message: 'Menu ajouté localement (API non disponible)', severity: 'success' });
      }
      
      setModalOpen(false);
      // Recharger les données
      loadMenuItems();
      
      // Recharger les catégories de manière sécurisée
      try {
        const categoriesData = await fetchCategories();
        setCategories(categoriesData);
      } catch (error) {
        console.log('Impossible de recharger les catégories');
      }
    } catch (e) {
      console.error('Error adding menu:', e);
      setSnackbar({ open: true, message: 'Erreur lors de l\'ajout du menu', severity: 'error' });
    }
  };

  const handleEditMenu = async (data: any) => {
    try {
      if (!editingItem) return;
      console.log('Updating menu item:', editingItem.id, data);
      
      if (editingItem.source === 'api') {
        // Pour les plats API, utiliser l'API
        await updateMenuItem(editingItem.id, data, token || undefined);
        setSnackbar({ open: true, message: 'Menu modifié avec succès !', severity: 'success' });
      } else {
        // Pour les plats statiques, mettre à jour l'état local et sauvegarder dans localStorage
        setMenuItems(prevItems => 
          prevItems.map(item => 
            item.id === editingItem.id 
              ? { ...item, ...data }
              : item
          )
        );
        // Sauvegarder la modification dans localStorage
        const savedModifications = localStorage.getItem('menuModifications');
        const modifications = savedModifications ? JSON.parse(savedModifications) : {};
        // Sauvegarder tous les champs pour garantir la fusion et la structure
        modifications[editingItem.id] = {
          id: editingItem.id,
          nom: data.nom ?? editingItem.nom,
          description: data.description ?? editingItem.description,
          prix: data.prix ?? editingItem.prix,
          imageUrl: data.imageUrl ?? editingItem.imageUrl,
          disponible: data.disponible ?? editingItem.disponible,
          category: typeof (data.category ?? editingItem.category) === 'string'
            ? { nom: data.category ?? editingItem.category }
            : (data.category ?? editingItem.category)
        };
        console.log('Modification sauvegardée (structure complète):', modifications[editingItem.id]);
        localStorage.setItem('menuModifications', JSON.stringify(modifications));
        setSnackbar({ open: true, message: 'Menu statique modifié avec succès !', severity: 'success' });
        // Log du localStorage
        console.log('menuModifications localStorage:', localStorage.getItem('menuModifications'));
        // Forcer le rechargement complet
        setTimeout(() => {
          window.location.reload();
        }, 200);
      }
      
      setEditingItem(null);
    } catch (e) {
      console.error('Error updating menu:', e);
      setSnackbar({ open: true, message: 'Erreur lors de la modification du menu', severity: 'error' });
    }
  };

  const handleDeleteMenu = async (itemId: number) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce plat ?')) {
      return;
    }
    
    try {
      const item = menuItems.find(item => item.id === itemId);
      
      if (item?.source === 'api') {
        // Pour les plats API, utiliser l'API
        await deleteMenuItem(itemId, token || undefined);
        setSnackbar({ open: true, message: 'Menu supprimé avec succès !', severity: 'success' });
      } else {
        // Pour les plats statiques, supprimer de l'état local et sauvegarder dans localStorage
        setMenuItems(prevItems => prevItems.filter(item => item.id !== itemId));
        
        // Sauvegarder la suppression dans localStorage
        const savedModifications = localStorage.getItem('menuModifications');
        const modifications = savedModifications ? JSON.parse(savedModifications) : {};
        modifications[itemId] = { deleted: true };
        localStorage.setItem('menuModifications', JSON.stringify(modifications));
        
        setSnackbar({ open: true, message: 'Menu statique supprimé avec succès !', severity: 'success' });
      }
    } catch (e) {
      console.error('Error deleting menu:', e);
      setSnackbar({ open: true, message: 'Erreur lors de la suppression du menu', severity: 'error' });
    }
  };

  useEffect(() => {
    // Charger les catégories de manière sécurisée
    const loadCategories = async () => {
      try {
        const categoriesData = await fetchCategories();
        setCategories(categoriesData);
      } catch (error) {
        console.log('Impossible de charger les catégories depuis l\'API, utilisation des catégories par défaut');
        // Catégories par défaut basées sur les plats statiques
        const defaultCategories = [
          { id: 1, nom: 'Pizza Grande' },
          { id: 2, nom: 'Pizza Petite' },
          { id: 3, nom: 'Burger' },
          { id: 4, nom: 'Tacos L' },
          { id: 5, nom: 'Tacos XL' },
          { id: 6, nom: 'Sandwich Mini' },
          { id: 7, nom: 'Sandwich Grand' },
          { id: 8, nom: 'Passticio' },
          { id: 9, nom: 'Salade' },
          { id: 10, nom: 'Boisson' },
          { id: 11, nom: 'Accompagnement' },
          { id: 12, nom: 'Supplément' }
        ];
        setCategories(defaultCategories);
      }
    };
    
    loadCategories();
    loadMenuItems();
  }, []);

  return (
    <Box mt={10} mx="auto" maxWidth={1200}>
      <Typography variant="h4" mb={4} textAlign="center">
        Gestion des menus
      </Typography>
      
      <Box mb={2}>
        <Button variant="outlined" onClick={() => setShowTypeInput(!showTypeInput)} sx={{ mr: 2 }}>
          Ajouter un type de menu
        </Button>
        {showTypeInput && (
          <Box display="inline-flex" alignItems="center" gap={1}>
            <TextField size="small" label="Nouveau type" value={newType} onChange={e => setNewType(e.target.value)} />
            <Button variant="contained" size="small" onClick={handleAddType}>Ajouter</Button>
          </Box>
        )}
      </Box>
      
      <Box sx={{ mb: 3, display: 'flex', gap: 2 }}>
        <Button 
          variant="contained" 
          color="primary" 
          onClick={() => setModalOpen(true)}
          startIcon={<AddIcon />}
        >
          Ajouter un nouveau menu
        </Button>
        <Button 
          variant="outlined" 
          color="secondary" 
          onClick={() => {
            if (window.confirm('Êtes-vous sûr de vouloir réinitialiser tous les plats aux valeurs par défaut ?')) {
              localStorage.removeItem('menuModifications');
              loadMenuItems();
              setSnackbar({ open: true, message: 'Plats réinitialisés avec succès !', severity: 'success' });
            }
          }}
        >
          Réinitialiser les plats
        </Button>
      </Box>

      {/* Liste des plats existants */}
      <Typography variant="h5" mb={2}>
        Plats existants ({menuItems.length})
      </Typography>
      
      {loading ? (
        <Typography>Chargement...</Typography>
      ) : (
        <Grid container spacing={2}>
          {menuItems.map((item) => (
            <Grid item xs={12} sm={6} md={4} key={item.id}>
              <Card>
                <CardContent>
                  {item.imageUrl && (
                    <Box mb={1}>
                      <img
                        src={item.imageUrl}
                        alt={item.nom}
                        style={{ maxWidth: 120, maxHeight: 120, borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}
                      />
                    </Box>
                  )}
                  <Typography variant="h6" gutterBottom>
                    {item.nom}
                    {item.source === 'static' && (
                      <span style={{ 
                        fontSize: '0.7em', 
                        backgroundColor: '#e3f2fd', 
                        color: '#1976d2', 
                        padding: '2px 6px', 
                        borderRadius: '4px', 
                        marginLeft: '8px' 
                      }}>
                        STATIQUE
                      </span>
                    )}
                    {item.source === 'api' && (
                      <span style={{ 
                        fontSize: '0.7em', 
                        backgroundColor: '#e8f5e8', 
                        color: '#2e7d32', 
                        padding: '2px 6px', 
                        borderRadius: '4px', 
                        marginLeft: '8px' 
                      }}>
                        API
                      </span>
                    )}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    {item.description}
                  </Typography>
                  <Typography variant="h6" color="primary">
                    {item.prix} MAD
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Catégorie: {item.category?.nom || 'Non définie'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Statut: {item.disponible ? 'Disponible' : 'Non disponible'}
                  </Typography>
                </CardContent>
                <CardActions>
                  <IconButton 
                    color="primary" 
                    onClick={() => setEditingItem(item)}
                    size="small"
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton 
                    color="error" 
                    onClick={() => handleDeleteMenu(item.id)}
                    size="small"
                  >
                    <DeleteIcon />
                  </IconButton>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Modal pour ajouter un nouveau plat */}
      <MenuItemModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleAddMenu}
        categories={categories}
        types={types}
      />

      {/* Modal pour modifier un plat existant */}
      <MenuItemModal
        open={!!editingItem}
        onClose={() => setEditingItem(null)}
        onSubmit={handleEditMenu}
        initialValue={editingItem}
        categories={categories}
        types={types}
        isEdit={true}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={2000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        message={snackbar.message}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      />
    </Box>
  );
};

export default AdminMenusPage; 