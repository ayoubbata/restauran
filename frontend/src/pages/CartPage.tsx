import React, { useState } from 'react';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { removeFromCart, updateQuantity, resetCart } from '../store/cartSlice';
import { Box, Typography, IconButton, Button, TextField, Table, TableHead, TableRow, TableCell, TableBody, Paper, Alert, Radio, RadioGroup, FormControlLabel, FormControl, FormLabel, Dialog, DialogTitle, DialogContent, DialogActions, Chip, Divider, Fade, Avatar } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import LocalPizzaIcon from '@mui/icons-material/LocalPizza';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
// Fix icône Leaflet pour React
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import RestaurantIcon from '@mui/icons-material/Restaurant';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PaymentIcon from '@mui/icons-material/Payment';
import FlagIcon from '@mui/icons-material/Flag';
import InputAdornment from '@mui/material/InputAdornment';

// Utilitaire pour extraire un message d'erreur lisible
function getErrorMessage(err: any): string {
  if (!err) return '';
  if (typeof err === 'string') return err;
  if (typeof err === 'object') {
    if (err.error) return err.error;
    if (err.message) return err.message;
    if (typeof err.status === 'string') return err.status;
    return JSON.stringify(err);
  }
  return String(err);
}

const CartPage: React.FC = () => {
  const { items } = useAppSelector(state => state.cart);
  const { token } = useAppSelector(state => state.auth);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState(false);
  const [address, setAddress] = React.useState('');
  const [suggestions, setSuggestions] = React.useState<any[]>([]);
  const [coordinates, setCoordinates] = React.useState<{ lat: number; lng: number } | null>(null);
  const [showPayment, setShowPayment] = React.useState(false);
  const [paymentMethod, setPaymentMethod] = React.useState<'CASH' | 'CARD'>('CASH');
  const [card, setCard] = React.useState({ number: '', name: '', expiry: '', cvc: '' });
  const [openClientForm, setOpenClientForm] = useState(false);
  const [clientForm, setClientForm] = useState({ nom: '', prenom: '', telephone: '', email: '' });
  const [clientFormError, setClientFormError] = useState('');

  const SERVICE_FEE = 5;
  const DELIVERY_FEE = 10;
  const subtotal = items.reduce((sum, item) => sum + item.prix * item.quantity, 0);
  const total = subtotal + SERVICE_FEE + DELIVERY_FEE;

  const handleClientFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setClientForm({ ...clientForm, [e.target.name]: e.target.value });
  };

  const handleClientPhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/[^0-9]/g, '');
    if (value.startsWith('212')) value = value.slice(3);
    if (value.startsWith('+212')) value = value.slice(4);
    setClientForm(f => ({ ...f, telephone: '+212' + value }));
  };

  const handleClientFormSubmit = () => {
    if (!clientForm.nom.trim() || !clientForm.prenom.trim() || !/^\+212[5-7][0-9]{8}$/.test(clientForm.telephone)) {
      setClientFormError('Veuillez remplir tous les champs obligatoires et un numéro marocain valide.');
      return;
    }
    setClientFormError('');
    setOpenClientForm(false);
    setShowPayment(true);
  };

  const handleOrder = async () => {
    if (!token) return;
    if (!address || address.trim() === '') {
      setError('Veuillez saisir une adresse de livraison.');
      return;
    }
    setOpenClientForm(true);
  };

  const handlePaymentSubmit = async () => {
    if (!address || address.trim() === '') {
      setError('Veuillez saisir une adresse de livraison.');
      return;
    }
    try {
      const res = await axios.post('http://localhost:8082/api/orders', {
        prixTotal: subtotal,
        prixService: SERVICE_FEE,
        prixLivraison: DELIVERY_FEE,
        totalPayer: total,
        items: items.map(i => {
          // Créer les instructions spéciales basées sur les options
          const instructions = [];
          if (i.options) {
            if (i.options.cheese) instructions.push('Fromage en plus');
            if (i.options.fries) instructions.push('Frites en plus');
            if (i.options.onion) instructions.push('Extra oignon');
            if (i.options.tomato) instructions.push('Extra tomate');
            if (i.options.lettuce) instructions.push('Extra laitue');
            if (i.options.gratin) instructions.push('Gratiné');
            if (i.options.size) instructions.push(`Taille: ${i.options.size}`);
          }
          return {
            menuItemId: i.menuItemId || parseInt(i.id, 10),
            quantity: i.quantity,
            specialInstructions: instructions.join(', ')
          };
        }),
        statut: 'EN_ATTENTE',
        adresse: address,
        latitude: coordinates?.lat,
        longitude: coordinates?.lng,
        paymentMethod,
        card: paymentMethod === 'CARD' ? card : undefined,
        clientNom: clientForm.nom,
        clientPrenom: clientForm.prenom,
        clientTelephone: clientForm.telephone,
        clientEmail: clientForm.email,
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      dispatch(resetCart());
      setSuccess(true);
      setError(null);
      setShowPayment(false);
      const orderId = res.data.id;
      navigate(`/order/${orderId}/tracking`);
    } catch (err: any) {
      let msg = 'Erreur lors de la validation de la commande';
      if (err?.response?.data) {
        msg = getErrorMessage(err.response.data);
      }
      setError(msg);
    }
  };

  async function reverseGeocode(lat: number, lng: number): Promise<string> {
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
    const data = await res.json();
    return data.display_name || '';
  }

  function LocationMarker() {
    useMapEvents({
      click: async (e) => {
        setCoordinates({ lat: e.latlng.lat, lng: e.latlng.lng });
        const address = await reverseGeocode(e.latlng.lat, e.latlng.lng);
        setAddress(address);
      },
    });
    return coordinates === null ? null : (
      <Marker
        position={[coordinates.lat, coordinates.lng]}
        draggable={true}
        eventHandlers={{
          dragend: async (e) => {
            const marker = e.target;
            const position = marker.getLatLng();
            setCoordinates({ lat: position.lat, lng: position.lng });
            const address = await reverseGeocode(position.lat, position.lng);
            setAddress(address);
          }
        }}
        icon={L.icon({ iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png' })}
      />
    );
  }

  return (
    <Box mt={8} mx="auto" maxWidth={800}>
      <Typography variant="h4" mb={4} textAlign="center">Mon panier</Typography>
      {error && <Alert severity="error">{typeof error === 'object' ? getErrorMessage(error) : error}</Alert>}
      {success && <Alert severity="success">Votre commande a été confirmée !</Alert>}
      <Paper>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Plat</TableCell>
              <TableCell>Prix</TableCell>
              <TableCell>Quantité</TableCell>
              <TableCell>Total</TableCell>
              <TableCell></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map(item => (
              <TableRow key={item.id}>
                <TableCell>
                  <Box display="flex" alignItems="center">
                    <LocalPizzaIcon color="primary" sx={{ mr: 1 }} />
                    <Box>
                      <Typography variant="subtitle1" fontWeight={600}>{item.nom}</Typography>
                      {item.options && item.options.cheese && (
                        <Box display="flex" alignItems="center" mt={0.5}>
                          <AddCircleOutlineIcon fontSize="small" color="warning" sx={{ mr: 0.5 }} />
                          <Typography variant="caption" color="warning.main" fontWeight={500}>
                            Fromage en plus
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  </Box>
                </TableCell>
                <TableCell>{item.prix.toLocaleString('fr-MA', { style: 'currency', currency: 'MAD' })}</TableCell>
                <TableCell>
                  <TextField
                    type="number"
                    value={item.quantity}
                    onChange={e => dispatch(updateQuantity({ id: item.id, quantity: Number(e.target.value) }))}
                    inputProps={{ min: 1 }}
                    size="small"
                    sx={{ width: 60 }}
                  />
                </TableCell>
                <TableCell>{(item.prix * item.quantity).toLocaleString('fr-MA', { style: 'currency', currency: 'MAD' })}</TableCell>
                <TableCell>
                  <IconButton color="error" onClick={() => dispatch(removeFromCart(item.id))}><DeleteIcon /></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
      <Box mt={2}>
        <Paper sx={{ p: 3, mb: 2 }}>
          <Typography variant="h6" mb={2}>Livraison</Typography>
          {/* Champ d'autocomplétion maison pour l'adresse */}
          <TextField
            label="Adresse de livraison"
            value={address}
            onChange={async (e) => {
              setAddress(e.target.value);
              if (e.target.value.length > 2) {
                const res = await fetch(`http://localhost:8082/api/geocode?q=${encodeURIComponent(e.target.value)}`);
                if (!res.ok) {
                  setSuggestions([]);
                  return;
                }
                const text = await res.text();
                if (!text || text.trim() === "") {
                  setSuggestions([]);
                  return;
                }
                let data = [];
                try {
                  data = JSON.parse(text);
                } catch (e) {
                  setSuggestions([]);
                  return;
                }
                setSuggestions(data);
              } else {
                setSuggestions([]);
              }
            }}
            fullWidth
            required
            sx={{ mb: 2 }}
          />
          {suggestions.length > 0 && (
            <Paper sx={{ position: 'absolute', zIndex: 1000, width: '100%' }}>
              {suggestions.map((s: any) => (
                <Box
                  key={s.place_id}
                  sx={{ p: 1, cursor: 'pointer', '&:hover': { bgcolor: '#f0f0f0' } }}
                  onClick={() => {
                    setAddress(s.display_name);
                    setCoordinates({ lat: parseFloat(s.lat), lng: parseFloat(s.lon) });
                    setSuggestions([]);
                  }}
                >
                  {s.display_name}
                </Box>
              ))}
            </Paper>
          )}
          {suggestions.length === 0 && address.length > 2 && (
            <Box sx={{ p: 1, color: 'text.secondary' }}>
              Aucune adresse trouvée au Maroc.
            </Box>
          )}
          {coordinates && (
            <Box sx={{ my: 2 }}>
              <MapContainer center={coordinates || [33.5731, -7.5898]} zoom={13} style={{ height: 200, width: '100%' }}>
                <TileLayer
                  attribution='&copy; OpenStreetMap contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <LocationMarker />
              </MapContainer>
            </Box>
          )}
        </Paper>
        {/* Modal de paiement */}
        <Dialog open={showPayment} onClose={() => setShowPayment(false)} TransitionComponent={Fade}>
          <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, bgcolor: '#f5f7fa', color: '#1976d2', fontWeight: 700 }}>
            <LocalShippingIcon sx={{ color: '#1976d2' }} /> Récapitulatif de la commande
          </DialogTitle>
          <DialogContent sx={{ bgcolor: '#f5f7fa', minWidth: 400 }}>
            {/* Image illustrative */}
            <Box display="flex" justifyContent="center" mb={2}>
              <Avatar src="/images/delivery-illustration.png" sx={{ width: 80, height: 80, bgcolor: '#fff' }} />
            </Box>
            {/* Étapes de livraison */}
            <Box mb={2} display="flex" gap={2} justifyContent="center">
              <Chip icon={<CheckCircleIcon sx={{ color: '#43a047' }} />} label="Commande reçue" color="success" />
              <Chip icon={<RestaurantIcon sx={{ color: '#ff9800' }} />} label="Préparation" sx={{ bgcolor: '#fff3e0' }} />
              <Chip icon={<LocalShippingIcon sx={{ color: '#1976d2' }} />} label="En livraison" sx={{ bgcolor: '#e3f2fd' }} />
              <Chip icon={<CheckCircleIcon sx={{ color: '#43a047' }} />} label="Livrée" sx={{ bgcolor: '#e8f5e9' }} />
            </Box>
            <Divider sx={{ my: 2 }} />
            {/* Prix */}
            <Box mb={2}>
              <Typography variant="subtitle1" color="text.secondary">Détail du paiement</Typography>
              <Box display="flex" justifyContent="space-between" mt={1}>
                <span>Prix de la commande :</span>
                <span>{subtotal.toLocaleString('fr-MA', { style: 'currency', currency: 'MAD' })}</span>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <span>Prix de service :</span>
                <span>{SERVICE_FEE.toLocaleString('fr-MA', { style: 'currency', currency: 'MAD' })}</span>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <span>Prix de livraison :</span>
                <span>{DELIVERY_FEE.toLocaleString('fr-MA', { style: 'currency', currency: 'MAD' })}</span>
              </Box>
              <Divider sx={{ my: 1 }} />
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Typography variant="h6" color="#1976d2" fontWeight={700}>Total à payer :</Typography>
                <Typography variant="h5" color="#1976d2" fontWeight={700}>{(total).toLocaleString('fr-MA', { style: 'currency', currency: 'MAD' })}</Typography>
              </Box>
            </Box>
            <Divider sx={{ my: 2 }} />
            {/* Choix du paiement */}
            <Box display="flex" alignItems="center" gap={2} mb={2}>
              <PaymentIcon color="primary" />
              <Typography variant="subtitle1" color="text.secondary">Mode de paiement</Typography>
            </Box>
            <FormControl component="fieldset" sx={{ mb: 2 }}>
              <RadioGroup row value={paymentMethod} onChange={e => setPaymentMethod(e.target.value as 'CASH' | 'CARD')}>
                <FormControlLabel value="CASH" control={<Radio />} label="Paiement à la livraison" />
                <FormControlLabel value="CARD" control={<Radio />} label="Paiement par carte bancaire" />
              </RadioGroup>
            </FormControl>
            {paymentMethod === 'CARD' && (
              <Fade in={paymentMethod === 'CARD'}>
                <Box>
                  <TextField label="Numéro de carte" value={card.number} onChange={e => setCard({ ...card, number: e.target.value })} fullWidth sx={{ mb: 2 }} />
                  <TextField label="Nom sur la carte" value={card.name} onChange={e => setCard({ ...card, name: e.target.value })} fullWidth sx={{ mb: 2 }} />
                  <Box display="flex" gap={2}>
                    <TextField label="Expiration" value={card.expiry} onChange={e => setCard({ ...card, expiry: e.target.value })} sx={{ flex: 1 }} />
                    <TextField label="CVC" value={card.cvc} onChange={e => setCard({ ...card, cvc: e.target.value })} sx={{ flex: 1 }} />
                  </Box>
                </Box>
              </Fade>
            )}
            {error && <Alert severity="error">{typeof error === 'object' ? getErrorMessage(error) : error}</Alert>}
          </DialogContent>
          <DialogActions sx={{ bgcolor: '#f5f7fa' }}>
            <Button onClick={() => setShowPayment(false)} color="secondary">Annuler</Button>
            <Button onClick={handlePaymentSubmit} variant="contained" color="primary" size="large" sx={{ fontWeight: 700, fontSize: 18, px: 4, boxShadow: 4 }}>
              Payer et valider
            </Button>
          </DialogActions>
        </Dialog>
        {/* Modal formulaire client obligatoire */}
        <Dialog open={openClientForm} onClose={() => setOpenClientForm(false)} PaperProps={{ sx: { borderRadius: 4, boxShadow: 12, background: 'linear-gradient(135deg, #fff 80%, #e3f2fd 100%)' } }}>
          <DialogTitle sx={{ textAlign: 'center', fontWeight: 700, fontSize: 24, color: '#1976d2', letterSpacing: 1, pb: 0 }}>
            <FlagIcon sx={{ color: '#c1272d', mr: 1, verticalAlign: 'middle' }} />
            Informations client
          </DialogTitle>
          <DialogContent sx={{ pt: 1 }}>
            <Box display="flex" gap={2} mb={1}>
              <TextField
                label="Nom"
                name="nom"
                value={clientForm.nom}
                onChange={handleClientFormChange}
                required
                fullWidth
                margin="normal"
                InputProps={{ sx: { borderRadius: 2, bgcolor: '#f5f5f5' } }}
              />
              <TextField
                label="Prénom"
                name="prenom"
                value={clientForm.prenom}
                onChange={handleClientFormChange}
                required
                fullWidth
                margin="normal"
                InputProps={{ sx: { borderRadius: 2, bgcolor: '#f5f5f5' } }}
              />
            </Box>
            <TextField
              label="Téléphone"
              name="telephone"
              value={clientForm.telephone.replace(/^\+212/, '')}
              onChange={handleClientPhoneChange}
              required
              fullWidth
              margin="normal"
              placeholder="6XXXXXXXX"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <img src="https://upload.wikimedia.org/wikipedia/commons/2/2c/Flag_of_Morocco.svg" alt="Maroc" style={{ width: 24, height: 16, marginRight: 4, borderRadius: 2, boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }} />
                    <span style={{ fontWeight: 700, color: '#1976d2', marginRight: 2 }}>+212</span>
                  </InputAdornment>
                ),
                sx: { borderRadius: 2, bgcolor: '#f5f5f5' },
                inputProps: { maxLength: 9, style: { paddingLeft: 0 } },
              }}
            />
            <TextField
              label="Email (facultatif)"
              name="email"
              value={clientForm.email}
              onChange={handleClientFormChange}
              fullWidth
              margin="normal"
              InputProps={{ sx: { borderRadius: 2, bgcolor: '#f5f5f5' } }}
            />
            {clientFormError && <Alert severity="error" sx={{ mt: 1 }}>{clientFormError}</Alert>}
          </DialogContent>
          <DialogActions sx={{ justifyContent: 'space-between', px: 3, pb: 2 }}>
            <Button onClick={() => setOpenClientForm(false)} sx={{ fontWeight: 600, color: '#c1272d' }}>Annuler</Button>
            <Button onClick={handleClientFormSubmit} variant="contained" sx={{ fontWeight: 700, borderRadius: 2, px: 4, bgcolor: '#1976d2', ':hover': { bgcolor: '#125ea2' } }}>Valider</Button>
          </DialogActions>
        </Dialog>
        <Box display="flex" justifyContent="flex-end" alignItems="center" mt={3} sx={{ position: 'sticky', bottom: 0, background: '#fff', zIndex: 10, p: 2, boxShadow: 3 }}>
          <Typography variant="h6" mr={3}>
            Total : {total.toLocaleString('fr-MA', { style: 'currency', currency: 'MAD' })}
          </Typography>
          <Button
            variant="contained"
            color="primary"
            sx={{ minWidth: 220, fontSize: 20, height: 56, boxShadow: 4, borderRadius: 2 }}
            disabled={items.length === 0}
            onClick={handleOrder}
          >
            Valider la commande
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default CartPage; 