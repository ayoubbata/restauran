import React, { useEffect, useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Box } from '@mui/material';

interface SupplementData {
  nom: string;
  prix: number;
  image: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: SupplementData) => void;
  initialValue?: SupplementData;
  isEdit?: boolean;
}

const SupplementModal: React.FC<Props> = ({ open, onClose, onSubmit, initialValue, isEdit }) => {
  const [nom, setNom] = useState(initialValue?.nom || '');
  const [prix, setPrix] = useState<number>(initialValue?.prix ?? 0);
  const [image, setImage] = useState(initialValue?.image || '');

  useEffect(() => {
    setNom(initialValue?.nom || '');
    setPrix(initialValue?.prix ?? 0);
    setImage(initialValue?.image || '');
  }, [initialValue, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ nom: nom.trim(), prix: Number(prix), image: image.trim() || '/images/fromage.jpg' });
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{isEdit ? 'Modifier le supplément' : 'Ajouter un supplément'}</DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent>
          <TextField
            label="Nom du supplément"
            value={nom}
            onChange={e => setNom(e.target.value)}
            fullWidth
            required
            margin="dense"
          />
          <TextField
            label="Prix (dh)"
            type="number"
            value={prix}
            onChange={e => setPrix(Number(e.target.value))}
            fullWidth
            required
            margin="dense"
            inputProps={{ min: 0, step: 0.5 }}
          />
          <Box mt={1}>
            <TextField
              label="URL de l'image"
              value={image}
              onChange={e => setImage(e.target.value)}
              fullWidth
              margin="dense"
              placeholder="/images/fromage.jpg"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Annuler</Button>
          <Button type="submit" variant="contained">Valider</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default SupplementModal;


