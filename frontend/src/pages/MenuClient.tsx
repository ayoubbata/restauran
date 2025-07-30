import React, { useState } from 'react';
import { Card, CardMedia, CardContent, Typography, CardActions, Button, Grid, ToggleButton, ToggleButtonGroup, Box, Checkbox, FormControlLabel, TextField } from '@mui/material';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { addToCart, removeFromCart } from '../store/cartSlice';
import { useNavigate } from 'react-router-dom';

// Données statiques du menu (comme avant)
const pizzas = [
  {
    nom: 'Pizza Margherita',
    description: 'Tomate, mozzarella, basilic frais.',
    prix: { petite: 22, grande: 30 },
    image: '/images/pizza-margherita.jpg',
  },
  {
    nom: 'Pizza Fruits de Mer',
    description: 'Tomate, mozzarella, fruits de mer.',
    prix: { petite: 36, grande: 49 },
    image: '/images/pizza-fruits-de-mer.jpg',
  },
  {
    nom: 'Pizza 4 Seasons',
    description: 'Tomate, mozzarella, jambon, champignons, artichauts, olives.',
    prix: { petite: 39, grande: 52 },
    image: '/images/pizza-4-seasons.jpg',
  },
  // Burgers
  {
    nom: 'Cheese Burger',
    description: 'Pain, steak, cheddar, salade, sauce burger.',
    prix: { unique: 35 },
    image: '/images/cheeseburger.jpg',
  },
  {
    nom: 'Crispy Burger',
    description: 'Pain, poulet croustillant, salade, sauce maison.',
    prix: { unique: 44 },
    image: '/images/crispyburger.jpg',
  },
  {
    nom: 'Black Burger',
    description: 'Pain noir, steak, cheddar, oignons caramélisés, sauce BBQ.',
    prix: { unique: 56 },
    image: '/images/blackburger.jpg',
  },
  // Tacos
  {
    nom: 'Tacos Mixte',
    description: 'Galette, viande mixte, sauce fromagère.',
    prix: { L: 38, XL: 50 },
    image: '/images/tacos-mixte.jpg',
  },
  {
    nom: 'Tacos Poulet',
    description: 'Galette, poulet, sauce fromagère.',
    prix: { L: 32, XL: 44 },
    image: '/images/tacos-poulet.jpg',
  },
  {
    nom: 'Tacos Viande Hachée',
    description: 'Galette, viande hachée, sauce fromagère.',
    prix: { L: 34, XL: 46 },
    image: '/images/tacos-viande-hachee.jpg',
  },
  // Sandwichs
  {
    nom: 'Sandwich Poulet',
    description: 'Pain, poulet, crudités, sauce maison.',
    prix: { mini: 23, grand: 33 },
    image: '/images/sandwich-poulet.jpg',
  },
  {
    nom: 'Sandwich Thon',
    description: 'Pain, thon, crudités, sauce maison.',
    prix: { mini: 20, grand: 30 },
    image: '/images/sandwich-thon.jpg',
  },
  {
    nom: 'Sandwich Mixte',
    description: 'Pain, viande mixte, crudités, sauce maison.',
    prix: { mini: 32, grand: 42 },
    image: '/images/sandwich-mixte.jpg',
  },
  // Passticios
  {
    nom: 'Passticio Poulet',
    description: 'Pâtes gratinées au poulet, sauce maison.',
    prix: { unique: 35 },
    image: '/images/passticio-poulet.jpg',
  },
  {
    nom: 'Passticio Viande Hachée',
    description: 'Pâtes gratinées à la viande hachée, sauce maison.',
    prix: { unique: 38 },
    image: '/images/passticio-viande-hachee.jpg',
  },
  {
    nom: 'Passticio Mixte',
    description: 'Pâtes gratinées aux viandes mixtes, sauce maison.',
    prix: { unique: 43 },
    image: '/images/passticio-mixte.jpg',
  },
  // Salades
  {
    nom: 'Salade Rapide',
    description: 'Salade composée fraîche et rapide.',
    prix: { unique: 31 },
    image: '/images/salade-rapide.jpg',
  },
  {
    nom: 'Salade Fruit de Mer',
    description: 'Salade aux fruits de mer, fraîcheur garantie.',
    prix: { unique: 41 },
    image: '/images/salade-fruit-de-mer.jpg',
  },
  {
    nom: 'Salade César',
    description: 'Salade César classique, poulet, croûtons, parmesan.',
    prix: { unique: 43 },
    image: '/images/salade-cesar.jpg',
  },
  // Boissons
  {
    nom: 'Coca Cola',
    description: 'Boisson gazeuse rafraîchissante.',
    prix: { unique: 8 },
    image: '/images/coca-cola.jpg',
  },
  {
    nom: 'Fanta',
    description: "Boisson gazeuse à l'orange.",
    prix: { unique: 8 },
    image: '/images/fanta.jpg',
  },
  {
    nom: 'Sprite',
    description: 'Boisson gazeuse citron-lime.',
    prix: { unique: 8 },
    image: '/images/sprite.jpg',
  },
  {
    nom: 'Pepsi',
    description: 'Boisson gazeuse au cola.',
    prix: { unique: 8 },
    image: '/images/pepsi.jpg',
  },
  {
    nom: "Jus d'Orange",
    description: "Jus d'orange frais.",
    prix: { unique: 16 },
    image: '/images/jus-orange.jpg',
  },
  {
    nom: "Jus Citron",
    description: 'Jus de citron frais.',
    prix: { unique: 14 },
    image: '/images/jus-citron.jpg',
  },
];

const MenuClient: React.FC = () => {
  const [selectedSizes, setSelectedSizes] = useState<{ [key: number]: 'petite' | 'grande' | 'L' | 'XL' | 'mini' | 'grand' }>({});
  const [quantities, setQuantities] = useState<{ [key: number]: number }>({});
  const [cheeseOptions, setCheeseOptions] = useState<{ [key: string]: boolean }>({});
  const [friesOptions, setFriesOptions] = useState<{ [key: number]: boolean }>({});
  const [onionOptions, setOnionOptions] = useState<{ [key: number]: boolean }>({});
  const [tomatoOptions, setTomatoOptions] = useState<{ [key: number]: boolean }>({});
  const [lettuceOptions, setLettuceOptions] = useState<{ [key: number]: boolean }>({});
  const [gratinOptions, setGratinOptions] = useState<{ [key: number]: boolean }>({});
  const dispatch = useAppDispatch();
  const cartItems = useAppSelector(state => state.cart.items);
  const navigate = useNavigate();

  const handleSizeChange = (index: number, size: 'petite' | 'grande' | 'L' | 'XL' | 'mini' | 'grand') => {
    setSelectedSizes((prev) => ({ ...prev, [index]: size }));
  };

  const handleQuantityChange = (index: number, value: number) => {
    setQuantities((prev) => ({ ...prev, [index]: value }));
  };

  const handleCheeseChange = (index: number, checked: boolean) => {
    setCheeseOptions((prev) => ({ ...prev, [index]: checked }));
  };

  const handleFriesChange = (index: number, checked: boolean) => {
    setFriesOptions((prev) => ({ ...prev, [index]: checked }));
  };

  const handleOnionChange = (index: number, checked: boolean) => {
    setOnionOptions((prev) => ({ ...prev, [index]: checked }));
  };

  const handleTomatoChange = (index: number, checked: boolean) => {
    setTomatoOptions((prev) => ({ ...prev, [index]: checked }));
  };

  const handleLettuceChange = (index: number, checked: boolean) => {
    setLettuceOptions((prev) => ({ ...prev, [index]: checked }));
  };

  const handleGratinChange = (index: number, checked: boolean) => {
    setGratinOptions((prev) => ({ ...prev, [index]: checked }));
  };

  const handleAddToCart = (pizza: any, size: 'petite' | 'grande' | 'L' | 'XL' | 'mini' | 'grand' | 'unique', quantity: number, idx: number) => {
    let prix: number = 0;
    if (typeof pizza.prix === 'number') {
      prix = pizza.prix;
    } else if (pizza.prix && typeof pizza.prix === 'object') {
      if (pizza.prix[size]) {
        prix = pizza.prix[size];
      } else if (pizza.prix.unique) {
        prix = pizza.prix.unique;
      } else {
        const first = Object.values(pizza.prix).find(v => typeof v === 'number');
        prix = first ? Number(first) : 0;
      }
    } else if (pizza.price) {
      prix = pizza.price;
    }
    const menuItemId = pizza.id ? Number(pizza.id) : 1;
    console.log('Ajout au panier:', JSON.stringify({ id: pizza.id ? String(pizza.id) : "1", menuItemId, prix }));
    dispatch(addToCart({
      id: pizza.id ? String(pizza.id) : "1",
      menuItemId,
      nom: pizza.nom + (size !== 'unique' ? ` (${size})` : ''),
      prix: prix,
      quantity: quantity,
      imageUrl: pizza.image || pizza.imageUrl || '/images/default-food.jpg',
      disponible: true,
      options: [],
    }));
  };

  // Adapter getItemId pour inclure les suppléments sélectionnés
  const getItemId = (pizza: any, size: string, selectedSupps: string[]) => {
    return `${pizza.nom}|${size}|${selectedSupps.sort().join(',')}`;
  };

  const total = cartItems.reduce((sum, item) => sum + item.prix * item.quantity, 0);

  return (
    <Box sx={{ padding: 3, maxWidth: 1200, margin: '0 auto' }}>
      <Typography variant="h4" gutterBottom textAlign="center" sx={{ mb: 4 }}>
        Notre Carte
      </Typography>
      
      {/* Regroupement par famille et affichage des sous-titres */}
      {(() => {
        // Regroupement par famille
        const familles = [
          { nom: 'Nos Pizzas', filtre: (p: any) => p.nom.toLowerCase().includes('pizza') },
          { nom: 'Nos Burgers', filtre: (p: any) => p.nom.toLowerCase().includes('burger') },
          { nom: 'Nos Tacos', filtre: (p: any) => p.nom.toLowerCase().includes('tacos') },
          { nom: 'Nos Sandwichs', filtre: (p: any) => p.nom.toLowerCase().includes('sandwich') },
          { nom: 'Nos Passticios', filtre: (p: any) => p.nom.toLowerCase().includes('passticio') },
          { nom: 'Nos Salades', filtre: (p: any) => p.nom.toLowerCase().includes('salade') },
          { nom: 'Nos Boissons', filtre: (p: any) => p.nom.toLowerCase().includes('coca') || p.nom.toLowerCase().includes('fanta') || p.nom.toLowerCase().includes('sprite') || p.nom.toLowerCase().includes('pepsi') || p.nom.toLowerCase().includes('jus') },
        ];
        return familles.map(famille => {
          const produits = pizzas.filter(famille.filtre);
          if (produits.length === 0) return null;
          return (
            <Box key={famille.nom} mb={6}>
              <Box display="flex" justifyContent="center" width="100%" mb={2} mt={3}>
                <Typography
                  variant="h5"
                  sx={{
                    color: '#222',
                    fontWeight: 700,
                    fontFamily: 'Playfair Display, Merriweather, Lora, Montserrat, Arial, sans-serif',
                    fontStyle: 'italic',
                    letterSpacing: 1.5,
                    textShadow: '0 1px 4px rgba(0,0,0,0.08)',
                    background: 'none',
                    WebkitBackgroundClip: 'unset',
                    WebkitTextFillColor: 'unset',
                    mb: 2,
                    mt: 3,
                    py: 0.5,
                    borderRadius: 12,
                    boxShadow: '0 2px 8px 0 rgba(0,0,0,0.04)',
                    textTransform: 'capitalize',
                    fontSize: { xs: '1.2rem', md: '1.5rem', lg: '1.9rem' },
                    display: 'inline-block',
                    px: 3,
                    backgroundColor: 'rgba(255,255,255,0.92)'
                  }}
                >
                  {famille.nom}
                </Typography>
              </Box>
              <Grid container spacing={4} justifyContent="center">
                {produits.map((pizza: any, idx: number) => (
                  <Grid item xs={12} sm={6} md={4} key={pizza.nom}>
                    <Card sx={{ maxWidth: 345, m: 'auto', boxShadow: 3 }}>
                      <CardMedia
                        component="img"
                        height="200"
                        image={pizza.image || '/images/default-food.jpg'}
                        alt={pizza.nom}
                        sx={{ objectFit: 'cover' }}
                      />
                      <CardContent>
                        <Typography gutterBottom variant="h6" component="div">
                          {pizza.nom}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {pizza.description}
                        </Typography>
                        {/* Affichage du prix */}
                        {pizza.prix && typeof pizza.prix === 'object' && (pizza.prix.petite || pizza.prix.grande || pizza.prix.L || pizza.prix.XL || pizza.prix.mini || pizza.prix.grand) ? (
                          <Box sx={{ mt: 2 }}>
                            <ToggleButtonGroup
                              value={selectedSizes[idx] || (pizza.prix.petite ? 'petite' : pizza.prix.L ? 'L' : 'mini')}
                              exclusive
                              onChange={(_, value) => value && handleSizeChange(idx, value)}
                              size="small"
                            >
                              {pizza.prix.petite && (
                                <ToggleButton value="petite">
                                  Petite ({pizza.prix.petite} dh)
                                </ToggleButton>
                              )}
                              {pizza.prix.grande && (
                                <ToggleButton value="grande">
                                  Grande ({pizza.prix.grande} dh)
                                </ToggleButton>
                              )}
                              {pizza.prix.L && (
                                <ToggleButton value="L">
                                  L ({pizza.prix.L} dh)
                                </ToggleButton>
                              )}
                              {pizza.prix.XL && (
                                <ToggleButton value="XL">
                                  XL ({pizza.prix.XL} dh)
                                </ToggleButton>
                              )}
                              {pizza.prix.mini && (
                                <ToggleButton value="mini">
                                  Mini ({pizza.prix.mini} dh)
                                </ToggleButton>
                              )}
                              {pizza.prix.grand && (
                                <ToggleButton value="grand">
                                  Grand ({pizza.prix.grand} dh)
                                </ToggleButton>
                              )}
                            </ToggleButtonGroup>
                          </Box>
                        ) : (
                          <Box sx={{ mt: 2 }}>
                            <Typography variant="subtitle1" fontWeight={600} color="primary">
                              {pizza.prix && typeof pizza.prix === 'object' ? pizza.prix.unique : pizza.prix} dh
                            </Typography>
                          </Box>
                        )}

                        <Box sx={{ mt: 2 }}>
                          <TextField
                            label="Quantité"
                            type="number"
                            size="small"
                            value={quantities[idx] || 1}
                            onChange={e => handleQuantityChange(idx, Math.max(1, Number(e.target.value)))}
                            inputProps={{ min: 1, style: { width: 60 } }}
                          />
                        </Box>
                        {/* Option fromage en plus uniquement pour pizzas, burgers, sandwichs, passticios */}
                        {(
                          pizza.nom.toLowerCase().includes('pizza') ||
                          pizza.nom.toLowerCase().includes('burger') ||
                          pizza.nom.toLowerCase().includes('sandwich') ||
                          pizza.nom.toLowerCase().includes('passticio')
                        ) && (
                          <Box sx={{ mt: 1, display: 'flex', alignItems: 'center' }}>
                            <img src="/images/fromage.jpg" alt="Fromage" style={{ width: 32, height: 32, marginRight: 8, borderRadius: 6, objectFit: 'cover', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }} />
                            <FormControlLabel
                              control={
                                <Checkbox
                                  checked={cheeseOptions[idx] || false}
                                  onChange={e => handleCheeseChange(idx, e.target.checked)}
                                  color="primary"
                                />
                              }
                              label="Fromage en plus (+5 dh)"
                            />
                          </Box>
                        )}
                        {/* Option Tacos gratiné uniquement pour tacos */}
                        {pizza.nom.toLowerCase().includes('tacos') && (
                          <Box sx={{ mt: 1, display: 'flex', alignItems: 'center' }}>
                            <img src="/images/tacos-gratine.jpg" alt="Tacos Gratiné" style={{ width: 32, height: 32, marginRight: 8, borderRadius: 6, objectFit: 'cover', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }} />
                            <FormControlLabel
                              control={
                                <Checkbox
                                  checked={gratinOptions[idx] || false}
                                  onChange={e => handleGratinChange(idx, e.target.checked)}
                                  color="warning"
                                />
                              }
                              label="Tacos gratiné (+10 dh)"
                            />
                          </Box>
                        )}
                        {/* Option frites uniquement pour burgers, tacos, sandwichs */}
                        {(
                          pizza.nom.toLowerCase().includes('burger') ||
                          pizza.nom.toLowerCase().includes('tacos') ||
                          pizza.nom.toLowerCase().includes('sandwich')
                        ) && (
                          <Box sx={{ mt: 1, display: 'flex', alignItems: 'center' }}>
                            <img src="/images/frites.jpg" alt="Frites" style={{ width: 32, height: 32, marginRight: 8, borderRadius: 6, objectFit: 'cover', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }} />
                            <FormControlLabel
                              control={
                                <Checkbox
                                  checked={friesOptions[idx] || false}
                                  onChange={e => handleFriesChange(idx, e.target.checked)}
                                  color="warning"
                                />
                              }
                              label="Frites en plus (+9 dh)"
                            />
                          </Box>
                        )}
                        {/* Options extras pour burgers, tacos, sandwichs, salades */}
                        {(
                          pizza.nom.toLowerCase().includes('burger') ||
                          pizza.nom.toLowerCase().includes('tacos') ||
                          pizza.nom.toLowerCase().includes('sandwich') ||
                          pizza.nom.toLowerCase().includes('salade')
                        ) && (
                          <>
                            <Box sx={{ mt: 1, display: 'flex', alignItems: 'center' }}>
                              <img src="/images/extra-oignon.jpg" alt="Oignon" style={{ width: 32, height: 32, marginRight: 8, borderRadius: 6, objectFit: 'cover', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }} />
                              <FormControlLabel
                                control={
                                  <Checkbox
                                    checked={onionOptions[idx] || false}
                                    onChange={e => handleOnionChange(idx, e.target.checked)}
                                    color="secondary"
                                  />
                                }
                                label="Extra oignon (+3 dh)"
                              />
                            </Box>
                            <Box sx={{ mt: 1, display: 'flex', alignItems: 'center' }}>
                              <img src="/images/extra-tomate.jpg" alt="Tomate" style={{ width: 32, height: 32, marginRight: 8, borderRadius: 6, objectFit: 'cover', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }} />
                              <FormControlLabel
                                control={
                                  <Checkbox
                                    checked={tomatoOptions[idx] || false}
                                    onChange={e => handleTomatoChange(idx, e.target.checked)}
                                    color="error"
                                  />
                                }
                                label="Extra tomate (+3 dh)"
                              />
                            </Box>
                            <Box sx={{ mt: 1, display: 'flex', alignItems: 'center' }}>
                              <img src="/images/extra-lettuce.jpg" alt="Laitue" style={{ width: 32, height: 32, marginRight: 8, borderRadius: 6, objectFit: 'cover', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }} />
                              <FormControlLabel
                                control={
                                  <Checkbox
                                    checked={lettuceOptions[idx] || false}
                                    onChange={e => handleLettuceChange(idx, e.target.checked)}
                                    color="success"
                                  />
                                }
                                label="Extra laitue (+3 dh)"
                              />
                            </Box>
                          </>
                        )}
                      </CardContent>
                      <CardActions>
                        {(() => {
                          const size = pizza.prix && typeof pizza.prix === 'object' ? (selectedSizes[idx] || (pizza.prix.petite ? 'petite' : pizza.prix.L ? 'L' : 'mini')) : 'unique';
                          const cheese = cheeseOptions[idx] || false;
                          const fries = friesOptions[idx] || false;
                          const onion = onionOptions[idx] || false;
                          const tomato = tomatoOptions[idx] || false;
                          const lettuce = lettuceOptions[idx] || false;
                          const gratin = gratinOptions[idx] || false;
                          const id = getItemId(pizza, size, []); // No supplements selected for this item in the cart
                          const inCart = cartItems.some(item => item.id === id);
                          if (inCart) {
                            return (
                              <Button
                                variant="outlined"
                                color="error"
                                fullWidth
                                onClick={() => dispatch(removeFromCart(id))}
                              >
                                Retirer du panier
                              </Button>
                            );
                          } else {
                            return (
                              <Button
                                variant="contained"
                                color="primary"
                                fullWidth
                                onClick={() => handleAddToCart(pizza, size, quantities[idx] || 1, idx)}
                              >
                                Ajouter au panier
                              </Button>
                            );
                          }
                        })()}
                      </CardActions>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Box>
          );
        });
      })()}
      {/* Bandeau total panier en bas */}
      {cartItems.length > 0 && (
        <Box
          sx={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            bgcolor: 'primary.main',
            color: 'white',
            p: 2,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            zIndex: 1000,
          }}
        >
          <Typography variant="h6">
            Total: {total.toLocaleString('fr-MA', { style: 'currency', currency: 'MAD' })}
          </Typography>
          <Button
            variant="contained"
            color="secondary"
            onClick={() => navigate('/cart')}
            sx={{ ml: 2 }}
          >
            Voir le panier ({cartItems.length} articles)
          </Button>
        </Box>
      )}
    </Box>
  );
};

export default MenuClient; 