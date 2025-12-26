import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControlLabel,
  Checkbox,
  Select,
  InputLabel,
  FormControl,
  Box,
  Typography,
  IconButton,
  Chip,
  Grid,
  MenuItem,
  Divider
} from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon } from '@mui/icons-material';

interface Category {
  nom: string;
  prix: number;
}

interface Supplement {
  nom: string;
  prix: number;
  image: string;
}

interface MenuItemFormData {
  nom: string;
  description: string;
  type: string;
  image: string;
  categories: Category[];
  supplements: Supplement[];
  disponible: boolean;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: MenuItemFormData) => void;
  initialValue?: MenuItemFormData;
  isEdit?: boolean;
}

const EXISTING_TYPES = ['Pizza', 'Tacos', 'Burger', 'Sandwich', 'Salade', 'Boisson', 'Dessert'];
const EXISTING_SUPPLEMENTS = [
  { nom: 'Fromage en plus', prix: 5, image: '/images/fromage.jpg' },
  { nom: 'Frites en plus', prix: 9, image: '/images/frites.jpg' },
  { nom: 'Extra oignon', prix: 3, image: '/images/extra-oignon.jpg' },
  { nom: 'Extra tomate', prix: 3, image: '/images/extra-tomate.jpg' },
  { nom: 'Tacos gratiné', prix: 10, image: '/images/extra-gratin.jpg' }
];

const AdvancedMenuModal: React.FC<Props> = ({ open, onClose, onSubmit, initialValue, isEdit }) => {
  const [formData, setFormData] = useState<MenuItemFormData>({
    nom: '',
    description: '',
    type: '',
    image: '',
    categories: [],
    supplements: [],
    disponible: true
  });

  // États pour les champs temporaires
  const [menuTypes, setMenuTypes] = useState<string[]>(EXISTING_TYPES);
  const [newTypeInput, setNewTypeInput] = useState('');
  const [newCategoryNom, setNewCategoryNom] = useState('');
  const [newCategoryPrix, setNewCategoryPrix] = useState('');
  const [newSupplementNom, setNewSupplementNom] = useState('');
  const [newSupplementPrix, setNewSupplementPrix] = useState('');
  const [newSupplementImage, setNewSupplementImage] = useState('');

  useEffect(() => {
    if (initialValue) {
      setFormData(initialValue);
      // Ajouter le type s'il n'existe pas
      if (initialValue.type && !menuTypes.includes(initialValue.type)) {
        setMenuTypes(prev => [...prev, initialValue.type]);
      }
    } else {
      setFormData({
        nom: '',
        description: '',
        type: '',
        image: '',
        categories: [],
        supplements: [],
        disponible: true
      });
    }
    // Réinitialiser les champs temporaires
    setNewTypeInput('');
    setNewCategoryNom('');
    setNewCategoryPrix('');
    setNewSupplementNom('');
    setNewSupplementPrix('');
    setNewSupplementImage('');
  }, [initialValue, open]);

  const handleInputChange = (field: keyof MenuItemFormData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleAddNewType = () => {
    if (newTypeInput && !menuTypes.includes(newTypeInput)) {
      setMenuTypes(prev => [...prev, newTypeInput]);
      setFormData(prev => ({ ...prev, type: newTypeInput }));
      setNewTypeInput('');
    }
  };

  const handleAddCategory = () => {
    if (newCategoryNom && newCategoryPrix) {
      const prix = parseFloat(newCategoryPrix);
      if (!isNaN(prix) && prix > 0) {
        const newCategory: Category = {
          nom: newCategoryNom,
          prix: prix
        };
        setFormData(prev => ({
          ...prev,
          categories: [...prev.categories, newCategory]
        }));
        setNewCategoryNom('');
        setNewCategoryPrix('');
      }
    }
  };

  const handleRemoveCategory = (index: number) => {
    setFormData(prev => ({
      ...prev,
      categories: prev.categories.filter((_, i) => i !== index)
    }));
  };

  const handleUpdateCategoryNom = (index: number, nom: string) => {
    setFormData(prev => ({
      ...prev,
      categories: prev.categories.map((c, i) => i === index ? { ...c, nom } : c)
    }));
  };

  const handleUpdateCategoryPrix = (index: number, prixStr: string) => {
    const prix = parseFloat(prixStr);
    if (isNaN(prix)) return;
    setFormData(prev => ({
      ...prev,
      categories: prev.categories.map((c, i) => i === index ? { ...c, prix } : c)
    }));
  };

  const handleAddExistingSupplement = (supplement: Supplement) => {
    if (!formData.supplements.some(s => s.nom === supplement.nom)) {
      setFormData(prev => ({
        ...prev,
        supplements: [...prev.supplements, supplement]
      }));
    }
  };

  const handleAddNewSupplement = () => {
    if (newSupplementNom && newSupplementPrix) {
      const prix = parseFloat(newSupplementPrix);
      if (!isNaN(prix) && prix > 0) {
        const newSupplement: Supplement = {
          nom: newSupplementNom,
          prix: prix,
          image: newSupplementImage || '/images/fromage.jpg'
        };
        setFormData(prev => ({
          ...prev,
          supplements: [...prev.supplements, newSupplement]
        }));
        setNewSupplementNom('');
        setNewSupplementPrix('');
        setNewSupplementImage('');
      }
    }
  };

  const handleRemoveSupplement = (index: number) => {
    setFormData(prev => ({
      ...prev,
      supplements: prev.supplements.filter((_, i) => i !== index)
    }));
  };

  const handleUpdateSupplementNom = (index: number, nom: string) => {
    setFormData(prev => ({
      ...prev,
      supplements: prev.supplements.map((s, i) => i === index ? { ...s, nom } : s)
    }));
  };

  const handleUpdateSupplementPrix = (index: number, prixStr: string) => {
    const prix = parseFloat(prixStr);
    if (isNaN(prix)) return;
    setFormData(prev => ({
      ...prev,
      supplements: prev.supplements.map((s, i) => i === index ? { ...s, prix } : s)
    }));
  };

  const handleUpdateSupplementImage = (index: number, file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData(prev => ({
        ...prev,
        supplements: prev.supplements.map((s, i) => i === index ? { ...s, image: String(reader.result || s.image) } : s)
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = () => {
    // Vérifier que le type n'est pas "__NEW__"
    if (formData.type === '__NEW__') {
      alert('Veuillez sélectionner un type de menu ou créer un nouveau type');
      return;
    }

    // Capturer aussi les champs en cours de saisie non ajoutés
    const finalCategories = [...formData.categories];
    if (newCategoryNom && newCategoryPrix) {
      const prix = parseFloat(newCategoryPrix);
      if (!isNaN(prix) && prix > 0) finalCategories.push({ nom: newCategoryNom, prix });
    }
    const finalSupplements = [...formData.supplements];
    if (newSupplementNom && newSupplementPrix) {
      const sPrix = parseFloat(newSupplementPrix);
      if (!isNaN(sPrix) && sPrix > 0) finalSupplements.push({ nom: newSupplementNom, prix: sPrix, image: newSupplementImage || '/images/fromage.jpg' });
    }

    const finalData = { ...formData, categories: finalCategories, supplements: finalSupplements };

    if (finalData.nom && finalData.description && finalData.type && finalData.categories.length > 0) {
      onSubmit(finalData);
    } else {
      alert('Veuillez remplir tous les champs obligatoires et ajouter au moins une catégorie');
    }
  };

  const isValid = formData.nom && formData.description && formData.type && formData.categories.length > 0;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        {isEdit ? 'Modifier le menu' : 'Ajouter un nouveau menu'}
      </DialogTitle>
      <DialogContent>
        <Box sx={{ mt: 2 }}>
          <Grid container spacing={2}>
            {/* Informations de base */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom sx={{ color: 'primary.main' }}>
                Informations du plat
              </Typography>
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Nom du plat"
                value={formData.nom}
                onChange={(e) => handleInputChange('nom', e.target.value)}
                margin="normal"
                required
                placeholder="ex: Tacos Poulet, Pizza Margherita"
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth margin="normal" required>
                <InputLabel>Type de menu</InputLabel>
                <Select
                  value={formData.type}
                  onChange={(e) => handleInputChange('type', e.target.value)}
                  label="Type de menu"
                >
                  {menuTypes.map((type) => (
                    <MenuItem key={type} value={type}>
                      {type}
                    </MenuItem>
                  ))}
                  <MenuItem value="__NEW__">+ Créer un nouveau type</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            {/* Ajouter un nouveau type */}
            {formData.type === '__NEW__' && (
              <Grid item xs={12} sm={6}>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                  <TextField
                    fullWidth
                    label="Nouveau type"
                    value={newTypeInput}
                    onChange={(e) => setNewTypeInput(e.target.value)}
                    placeholder="ex: Tacos, Pizza, Burger"
                  />
                  <IconButton
                    onClick={handleAddNewType}
                    disabled={!newTypeInput}
                    color="primary"
                  >
                    <AddIcon />
                  </IconButton>
                </Box>
              </Grid>
            )}

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description"
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                margin="normal"
                multiline
                rows={3}
                required
                placeholder="Description détaillée du plat"
              />
            </Grid>
            
            <Grid item xs={12}>
              <Box sx={{ mt: 2, mb: 2 }}>
                <Button variant="outlined" component="label" fullWidth>
                  Ajouter une image du plat
                  <input type="file" accept="image/*" hidden onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        handleInputChange('image', reader.result as string);
                      };
                      reader.readAsDataURL(file);
                    }
                  }} />
                </Button>
                {formData.image && (
                  <Box mt={1}>
                    <img 
                      src={formData.image} 
                      alt="aperçu plat" 
                      style={{ 
                        maxWidth: 200, 
                        maxHeight: 200, 
                        borderRadius: 8, 
                        boxShadow: '0 2px 8px rgba(0,0,0,0.08)' 
                      }} 
                    />
                  </Box>
                )}
              </Box>
            </Grid>
            
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.disponible}
                    onChange={(e) => handleInputChange('disponible', e.target.checked)}
                  />
                }
                label="Disponible"
              />
            </Grid>

            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
            </Grid>

            {/* Section Catégories */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom sx={{ color: 'primary.main' }}>
                Catégories et prix
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Ajoutez les différentes tailles/options avec leurs prix (ex: L, XL, Grande, Petite)
              </Typography>
              
              <Box sx={{ mb: 2 }}>
                {formData.categories.map((category, index) => (
                  <Box key={index} sx={{ display: 'flex', gap: 1, alignItems: 'center', mb: 1, flexWrap: 'wrap' }}>
                    <TextField
                      size="small"
                      label="Nom"
                      value={category.nom}
                      onChange={(e) => handleUpdateCategoryNom(index, e.target.value)}
                      sx={{ minWidth: 140 }}
                    />
                    <TextField
                      size="small"
                      type="number"
                      label="Prix (dh)"
                      value={category.prix}
                      onChange={(e) => handleUpdateCategoryPrix(index, e.target.value)}
                      sx={{ width: 120 }}
                      inputProps={{ min: 0, step: 0.5 }}
                    />
                    <IconButton color="error" onClick={() => handleRemoveCategory(index)}>
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                ))}
              </Box>
              
              <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
                <TextField
                  label="Nom de la catégorie"
                  value={newCategoryNom}
                  onChange={(e) => setNewCategoryNom(e.target.value)}
                  size="small"
                  placeholder="ex: L, XL, Grande, Petite"
                  sx={{ minWidth: 150 }}
                />
                <TextField
                  label="Prix (dh)"
                  type="number"
                  value={newCategoryPrix}
                  onChange={(e) => setNewCategoryPrix(e.target.value)}
                  size="small"
                  sx={{ width: 120 }}
                />
                <IconButton
                  onClick={handleAddCategory}
                  disabled={!newCategoryNom || !newCategoryPrix}
                  color="primary"
                >
                  <AddIcon />
                </IconButton>
              </Box>
            </Grid>

            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
            </Grid>

            {/* Section Suppléments */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom sx={{ color: 'secondary.main' }}>
                Suppléments
              </Typography>
              
              {/* Suppléments existants */}
              <Typography variant="subtitle2" gutterBottom>
                Suppléments existants :
              </Typography>
              <Box sx={{ mb: 2 }}>
                {EXISTING_SUPPLEMENTS.map((supplement, index) => (
                  <Chip
                    key={index}
                    label={`${supplement.nom} (+${supplement.prix} dh)`}
                    onClick={() => handleAddExistingSupplement(supplement)}
                    color="secondary"
                    variant="outlined"
                    sx={{ mr: 1, mb: 1, cursor: 'pointer' }}
                  />
                ))}
              </Box>

              {/* Suppléments sélectionnés */}
              <Typography variant="subtitle2" gutterBottom>
                Suppléments sélectionnés :
              </Typography>
              <Box sx={{ mb: 2 }}>
                {formData.supplements.map((supplement, index) => (
                  <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1, flexWrap: 'wrap' }}>
                    <TextField
                      size="small"
                      label="Nom"
                      value={supplement.nom}
                      onChange={(e) => handleUpdateSupplementNom(index, e.target.value)}
                      sx={{ minWidth: 160 }}
                    />
                    <TextField
                      size="small"
                      type="number"
                      label="Prix (dh)"
                      value={supplement.prix}
                      onChange={(e) => handleUpdateSupplementPrix(index, e.target.value)}
                      sx={{ width: 120 }}
                      inputProps={{ min: 0, step: 0.5 }}
                    />
                    <Button variant="outlined" component="label" size="small">
                      Changer l'image
                      <input type="file" accept="image/*" hidden onChange={(e) => handleUpdateSupplementImage(index, e.target.files?.[0] || null)} />
                    </Button>
                    {supplement.image && (
                      <img src={supplement.image} alt="supp" style={{ width: 36, height: 36, borderRadius: 6, objectFit: 'cover' }} />
                    )}
                    <IconButton color="error" onClick={() => handleRemoveSupplement(index)}>
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                ))}
              </Box>
              
              {/* Ajouter un nouveau supplément */}
              <Typography variant="subtitle2" gutterBottom>
                Ajouter un nouveau supplément :
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
                <TextField
                  label="Nom du supplément"
                  value={newSupplementNom}
                  onChange={(e) => setNewSupplementNom(e.target.value)}
                  size="small"
                  placeholder="ex: Sauce spéciale, Légumes"
                  sx={{ minWidth: 150 }}
                />
                <TextField
                  label="Prix (dh)"
                  type="number"
                  value={newSupplementPrix}
                  onChange={(e) => setNewSupplementPrix(e.target.value)}
                  size="small"
                  sx={{ width: 120 }}
                />
                <Button variant="outlined" component="label" size="small" sx={{ minWidth: 200 }}>
                  Image du supplément
                  <input type="file" accept="image/*" hidden onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        setNewSupplementImage(reader.result as string);
                      };
                      reader.readAsDataURL(file);
                    }
                  }} />
                </Button>
                {newSupplementImage && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <img 
                      src={newSupplementImage} 
                      alt="aperçu supplément" 
                      style={{ 
                        width: 40, 
                        height: 40, 
                        borderRadius: 6, 
                        objectFit: 'cover',
                        boxShadow: '0 1px 4px rgba(0,0,0,0.08)' 
                      }} 
                    />
                    <IconButton 
                      size="small" 
                      onClick={() => setNewSupplementImage('')}
                      color="error"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                )}
                <IconButton
                  onClick={handleAddNewSupplement}
                  disabled={!newSupplementNom || !newSupplementPrix}
                  color="secondary"
                >
                  <AddIcon />
                </IconButton>
              </Box>
            </Grid>
          </Grid>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Annuler</Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={!isValid}
        >
          {isEdit ? 'Modifier' : 'Ajouter'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AdvancedMenuModal; 