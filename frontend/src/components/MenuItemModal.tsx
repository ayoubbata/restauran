import React, { useState, useEffect } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, FormControlLabel, Checkbox, MenuItem, Select, InputLabel, FormControl, Box } from '@mui/material';

interface CategoryOption {
  id: number;
  nom: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  initialValue?: any;
  categories: CategoryOption[];
  isEdit?: boolean;
  types?: string[];
}

const PORTION_OPTIONS = ['Grande', 'Petite', 'L', 'XL', 'Mini', 'Grand', 'Standard'];

// Types pour portionTypes et suppléments
interface PortionType { label: string; }
interface Supplement { nom: string; image?: string; }

const MenuItemModal: React.FC<Props> = ({ open, onClose, onSubmit, initialValue, categories, isEdit, types }) => {
  const [nom, setNom] = useState(initialValue?.nom || '');
  const [description, setDescription] = useState(initialValue?.description || '');
  const [prix, setPrix] = useState(initialValue?.prix || 0);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>(initialValue?.imageUrl || '');
  const [imageUrlInput, setImageUrlInput] = useState(initialValue?.imageUrl || '');
  const [disponible, setDisponible] = useState(initialValue?.disponible ?? true);
  const [type, setType] = useState(initialValue?.type || initialValue?.category?.nom || '');
  const [portionTypes, setPortionTypes] = useState<PortionType[]>(initialValue?.portionTypes || []); // array of { label: string }
  const [portionTypeInput, setPortionTypeInput] = useState('');
  const [suppléments, setSuppléments] = useState<Supplement[]>(initialValue?.suppléments || []); // array of { nom: string, image: string }
  const [supNom, setSupNom] = useState('');
  const [supImage, setSupImage] = useState('');
  const [supImagePreview, setSupImagePreview] = useState('');
  const [commentaire, setCommentaire] = useState(initialValue?.commentaire || '');

  useEffect(() => {
    setNom(initialValue?.nom || '');
    setDescription(initialValue?.description || '');
    setPrix(initialValue?.prix || 0);
    setImagePreview(initialValue?.imageUrl || '');
    setImageUrlInput(initialValue?.imageUrl || '');
    setDisponible(initialValue?.disponible ?? true);
    setType(initialValue?.type || initialValue?.category?.nom || '');
    setPortionTypes(initialValue?.portionTypes || []);
    setPortionTypeInput('');
    setSuppléments(initialValue?.suppléments || []);
    setSupNom('');
    setSupImage('');
    setSupImagePreview('');
    setCommentaire(initialValue?.commentaire || '');
  }, [initialValue, open]);

  // Ajout d'un type de portion
  const handleAddPortionType = () => {
    if (portionTypeInput && !portionTypes.some((pt: PortionType) => pt.label === portionTypeInput)) {
      setPortionTypes([...portionTypes, { label: portionTypeInput }]);
      setPortionTypeInput('');
    }
  };
  // Suppression d'un type de portion
  const handleRemovePortionType = (label: string) => {
    setPortionTypes(portionTypes.filter((pt: PortionType) => pt.label !== label));
  };
  // Ajout d'un supplément
  const handleAddSupplement = () => {
    if (supNom) {
      setSuppléments([...suppléments, { nom: supNom, image: supImage }]);
      setSupNom('');
      setSupImage('');
      setSupImagePreview('');
    }
  };
  // Suppression d'un supplément
  const handleRemoveSupplement = (nom: string) => {
    setSuppléments(suppléments.filter((s: Supplement) => s.nom !== nom));
  };

  // Gestion de l'upload d'image
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        // Redimensionner l'image pour éviter les erreurs 500
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          const maxSize = 800; // Taille maximale
          let { width, height } = img;
          
          if (width > height) {
            if (width > maxSize) {
              height = (height * maxSize) / width;
              width = maxSize;
            }
          } else {
            if (height > maxSize) {
              width = (width * maxSize) / height;
              height = maxSize;
            }
          }
          
          canvas.width = width;
          canvas.height = height;
          ctx?.drawImage(img, 0, 0, width, height);
          
          const resizedImageUrl = canvas.toDataURL('image/jpeg', 0.7); // Qualité 70%
          setImagePreview(resizedImageUrl);
        };
        img.src = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  // Gestion de l'upload d'image pour le supplément
  const handleSupImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSupImage(reader.result as string);
        setSupImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = () => {
    console.log('=== FORM SUBMIT TRIGGERED ===');
    console.log('Current form data:', {
      nom, description, prix, imageUrl: imagePreview, disponible,
      type: type,
      portionTypes,
      suppléments
    });
    
    // Validation basique
    if (!nom.trim()) {
      alert('Le nom du plat est requis');
      return;
    }
    
    if (prix <= 0) {
      alert('Le prix doit être supérieur à 0');
      return;
    }
    
    // Priorité : image uploadée > image URL saisie > image d'origine
    let finalImageUrl = imagePreview;
    if (!finalImageUrl && imageUrlInput) finalImageUrl = imageUrlInput;
    
    // Préparer les données pour l'API
    const menuData = {
      nom: nom.trim(),
      description: description.trim(),
      prix: prix,
      imageUrl: finalImageUrl || null,
      disponible: disponible,
      category: { id: 1 } // Utiliser la catégorie créée
    };
    
    console.log('Sending to API:', menuData);
    onSubmit(menuData);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{isEdit ? 'Éditer le plat' : 'Ajouter un plat'}</DialogTitle>
      <DialogContent>
        <TextField
          label="Nom du plat"
          value={nom}
          onChange={e => setNom(e.target.value)}
          fullWidth
          autoFocus
          margin="normal"
          required
        />
        <TextField
          label="Description"
          value={description}
          onChange={e => setDescription(e.target.value)}
          fullWidth
          margin="normal"
        />
        <TextField
          label="Prix (MAD)"
          type="number"
          value={prix}
          onChange={e => setPrix(Number(e.target.value))}
          fullWidth
          margin="normal"
          inputProps={{ min: 0 }}
          required
        />
        {/* Champ d'upload d'image (remplace Image URL) */}
        <Box mt={2} mb={2}>
          <Button variant="outlined" component="label">
            Ajouter une image
            <input type="file" accept="image/*" hidden onChange={handleImageChange} />
          </Button>
          {imagePreview && (
            <Box mt={1}>
              <img src={imagePreview} alt="aperçu" style={{ maxWidth: 120, maxHeight: 120, borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }} />
            </Box>
          )}
          <TextField
            label="URL de l'image (optionnel)"
            value={imageUrlInput}
            onChange={e => setImageUrlInput(e.target.value)}
            fullWidth
            margin="normal"
            placeholder="https://..."
          />
        </Box>
        {/* Type du menu (tacos, pizza, etc.) */}
        <FormControl fullWidth margin="normal">
          <InputLabel>Type</InputLabel>
          <Select
            value={type}
            label="Type"
            onChange={e => setType(e.target.value as string)}
            required
          >
            {(types || []).map(opt => (
              <MenuItem key={opt} value={opt}>{opt}</MenuItem>
            ))}
          </Select>
        </FormControl>
        {/* Types de portion (grande, petite, etc.) */}
        <FormControl fullWidth margin="normal">
          <InputLabel>Type de portion</InputLabel>
          <Select
            value={portionTypeInput}
            label="Type de portion"
            onChange={e => setPortionTypeInput(e.target.value as string)}
          >
            {PORTION_OPTIONS.map(opt => (
              <MenuItem key={opt} value={opt}>{opt}</MenuItem>
            ))}
            <MenuItem value="Autre">Autre...</MenuItem>
          </Select>
        </FormControl>
        {portionTypeInput === 'Autre' && (
          <TextField
            label="Nouveau type de portion"
            value={portionTypeInput}
            onChange={e => setPortionTypeInput(e.target.value)}
            fullWidth
            margin="normal"
          />
        )}
        <Button onClick={handleAddPortionType} size="small" sx={{ mb: 1 }} variant="outlined">Ajouter ce type de portion</Button>
        <div style={{ marginBottom: 8 }}>
          {portionTypes.map((pt: PortionType) => (
            <span key={pt.label} style={{ marginRight: 8, background: '#eee', padding: '2px 8px', borderRadius: 8, display: 'inline-block' }}>
              {pt.label} <Button size="small" onClick={() => handleRemovePortionType(pt.label)} color="error">x</Button>
            </span>
          ))}
        </div>
        {/* Suppléments (facultatif) */}
        <TextField
          label="Nom du supplément (facultatif)"
          value={supNom}
          onChange={e => setSupNom(e.target.value)}
          fullWidth
          margin="normal"
        />
        <Box mt={1} mb={1}>
          <Button variant="outlined" component="label" size="small">
            Ajouter une image de supplément
            <input type="file" accept="image/*" hidden onChange={handleSupImageChange} />
          </Button>
          {supImagePreview && (
            <Box mt={1}>
              <img src={supImagePreview} alt="aperçu supplément" style={{ maxWidth: 48, maxHeight: 48, borderRadius: 6, boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }} />
            </Box>
          )}
        </Box>
        <Button onClick={handleAddSupplement} size="small" sx={{ mb: 1 }} variant="outlined">Ajouter ce supplément</Button>
        <div style={{ marginBottom: 8 }}>
          {suppléments.map((s: Supplement) => (
            <span key={s.nom} style={{ marginRight: 8, background: '#e3f2fd', padding: '2px 8px', borderRadius: 8, display: 'inline-block' }}>
              {s.nom} {s.image && <img src={s.image} alt="sup" style={{ width: 24, height: 24, objectFit: 'cover', borderRadius: 4, marginLeft: 4 }} />} <Button size="small" onClick={() => handleRemoveSupplement(s.nom)} color="error">x</Button>
            </span>
          ))}
        </div>
        {/* Commentaire (facultatif) */}
        <TextField
          label="Commentaire (facultatif)"
          value={commentaire}
          onChange={e => setCommentaire(e.target.value)}
          fullWidth
          margin="normal"
          multiline
          minRows={2}
        />
        <FormControlLabel
          control={<Checkbox checked={disponible} onChange={e => setDisponible(e.target.checked)} />}
          label="Disponible"
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Annuler</Button>
        <Button 
          onClick={handleSubmit} 
          variant="contained" 
          color="primary"
          sx={{ 
            backgroundColor: '#1976d2',
            color: 'white',
            '&:hover': { backgroundColor: '#1565c0' }
          }}
        >
          Valider
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default MenuItemModal; 