import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Rating,
  Typography,
  Box,
  TextField,
  Alert,
  Fade
} from '@mui/material';
import axios from 'axios';
import { useAppSelector } from '../store/hooks';
import { useSnackbar } from 'notistack';

interface RatingModalProps {
  open: boolean;
  onClose: () => void;
  orderId: number;
  orderItems: Array<{ menuItem: { nom: string }; quantite: number }>;
}

const RatingModal: React.FC<RatingModalProps> = ({ open, onClose, orderId, orderItems }) => {
  const { token } = useAppSelector(state => state.auth);
  const { enqueueSnackbar } = useSnackbar();
  const [rating, setRating] = useState<number | null>(null);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!rating) {
      enqueueSnackbar('Veuillez donner une note', { variant: 'warning' });
      return;
    }

    setSubmitting(true);
    try {
      await axios.post(
        'http://localhost:8080/api/orders/rating',
        {
          orderId,
          rating,
          comment
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      
      enqueueSnackbar('Merci pour votre avis !', { variant: 'success' });
      onClose();
      setRating(null);
      setComment('');
    } catch (error) {
      enqueueSnackbar('Erreur lors de l\'envoi de votre avis', { variant: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!submitting) {
      onClose();
      setRating(null);
      setComment('');
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <Fade in={open} timeout={300}>
        <Box>
          <DialogTitle sx={{ textAlign: 'center' }}>
            ⭐ Évaluez votre commande #{orderId}
          </DialogTitle>
          
          <DialogContent>
            <Box mb={3}>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                Votre commande :
              </Typography>
              {orderItems.map((item, index) => (
                <Typography key={index} variant="body2">
                  • {item.menuItem.nom} x{item.quantite}
                </Typography>
              ))}
            </Box>

            <Box mb={3}>
              <Typography component="legend" gutterBottom>
                Note globale :
              </Typography>
              <Rating
                name="rating"
                value={rating}
                onChange={(_, newValue) => setRating(newValue)}
                size="large"
                sx={{ fontSize: '2rem' }}
              />
              {rating && (
                <Typography variant="body2" color="textSecondary" mt={1}>
                  {rating === 1 && 'Très déçu'}
                  {rating === 2 && 'Déçu'}
                  {rating === 3 && 'Moyen'}
                  {rating === 4 && 'Satisfait'}
                  {rating === 5 && 'Très satisfait'}
                </Typography>
              )}
            </Box>

            <TextField
              fullWidth
              multiline
              rows={3}
              label="Commentaire (optionnel)"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Partagez votre expérience..."
            />

            <Alert severity="info" sx={{ mt: 2 }}>
              💡 Votre avis nous aide à améliorer nos services !
            </Alert>
          </DialogContent>

          <DialogActions sx={{ p: 3 }}>
            <Button 
              onClick={handleClose} 
              disabled={submitting}
              sx={{ borderRadius: 2, textTransform: 'none' }}
            >
              Annuler
            </Button>
            <Button
              onClick={handleSubmit}
              variant="contained"
              disabled={!rating || submitting}
              sx={{ borderRadius: 2, textTransform: 'none' }}
            >
              {submitting ? 'Envoi...' : 'Envoyer mon avis'}
            </Button>
          </DialogActions>
        </Box>
      </Fade>
    </Dialog>
  );
};

export default RatingModal; 