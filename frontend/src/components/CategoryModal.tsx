import React, { useState, useEffect } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField } from '@mui/material';

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: { nom: string }) => void;
  initialValue?: { nom: string };
  isEdit?: boolean;
}

const CategoryModal: React.FC<Props> = ({ open, onClose, onSubmit, initialValue, isEdit }) => {
  const [nom, setNom] = useState(initialValue?.nom || '');

  useEffect(() => {
    setNom(initialValue?.nom || '');
  }, [initialValue, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ nom });
  };

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>{isEdit ? 'Éditer la catégorie' : 'Ajouter une catégorie'}</DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent>
          <TextField
            label="Nom de la catégorie"
            value={nom}
            onChange={e => setNom(e.target.value)}
            fullWidth
            required
            autoFocus
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Annuler</Button>
          <Button type="submit" variant="contained">Valider</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default CategoryModal; 