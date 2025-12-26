import React, { useState, useEffect } from 'react';
import { Card, CardMedia, CardContent, Typography, CardActions, Button, Grid, ToggleButton, ToggleButtonGroup, Box, Checkbox, FormControlLabel, TextField } from '@mui/material';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { addToCart, removeFromCart } from '../store/cartSlice';
import { useNavigate } from 'react-router-dom';
import { fetchMenuItems } from '../api/menuApi';

// Données statiques du menu (comme avant)
const publicUrl = process.env.PUBLIC_URL || '';

const pizzas = [
  {
    nom: 'Pizza Margherita',
    description: 'Tomate, mozzarella, basilic frais.',
    prix: { petite: 22, grande: 30 },
    image: `${publicUrl}/images/pizza-margherita.jpg`,
  },
  {
    nom: 'Pizza Fruits de Mer',
    description: 'Tomate, mozzarella, fruits de mer.',
    prix: { petite: 36, grande: 49 },
    image: `${publicUrl}/images/pizza-fruits-de-mer.jpg`,
  },
  {
    nom: 'Pizza 4 Seasons',
    description: 'Tomate, mozzarella, jambon, champignons, artichauts, olives.',
    prix: { petite: 39, grande: 52 },
    image: `${publicUrl}/images/pizza-4-seasons.jpg`,
  },
  // Burgers
  {
    nom: 'Cheese Burger',
    description: 'Pain, steak, cheddar, salade, sauce burger.',
    prix: { unique: 35 },
    image: `${publicUrl}/images/cheeseburger.jpg`,
  },
  {
    nom: 'Crispy Burger',
    description: 'Pain, poulet croustillant, salade, sauce maison.',
    prix: { unique: 44 },
    image: `${publicUrl}/images/crispyburger.jpg`,
  },
  {
    nom: 'Black Burger',
    description: 'Pain noir, steak, cheddar, oignons caramélisés, sauce BBQ.',
    prix: { unique: 56 },
    image: `${publicUrl}/images/blackburger.jpg`,
  },
  // Tacos
  {
    nom: 'Tacos Mixte',
    description: 'Galette, viande mixte, sauce fromagère.',
    prix: { L: 38, XL: 50 },
    image: `${publicUrl}/images/tacos-mixte.jpg`,
  },
  {
    nom: 'Tacos Poulet',
    description: 'Galette, poulet, sauce fromagère.',
    prix: { L: 32, XL: 44 },
    image: `${publicUrl}/images/tacos-poulet.jpg`,
  },
  {
    nom: 'Tacos Viande Hachée',
    description: 'Galette, viande hachée, sauce fromagère.',
    prix: { L: 34, XL: 46 },
    image: `${publicUrl}/images/tacos-viande-hachee.jpg`,
  },
  // Sandwichs
  {
    nom: 'Sandwich Poulet',
    description: 'Pain, poulet, crudités, sauce maison.',
    prix: { mini: 23, grand: 33 },
    image: `${publicUrl}/images/sandwich-poulet.jpg`,
  },
  {
    nom: 'Sandwich Thon',
    description: 'Pain, thon, crudités, sauce maison.',
    prix: { mini: 20, grand: 30 },
    image: `${publicUrl}/images/sandwich-thon.jpg`,
  },
  {
    nom: 'Sandwich Mixte',
    description: 'Pain, viande mixte, crudités, sauce maison.',
    prix: { mini: 32, grand: 42 },
    image: `${publicUrl}/images/sandwich-mixte.jpg`,
  },
  // Passticios
  {
    nom: 'Passticio Poulet',
    description: 'Pâtes gratinées au poulet, sauce maison.',
    prix: { unique: 35 },
    image: `${publicUrl}/images/passticio-poulet.jpg`,
  },
  {
    nom: 'Passticio Viande Hachée',
    description: 'Pâtes gratinées à la viande hachée, sauce maison.',
    prix: { unique: 38 },
    image: `${publicUrl}/images/passticio-viande-hachee.jpg`,
  },
  {
    nom: 'Passticio Mixte',
    description: 'Pâtes gratinées aux viandes mixtes, sauce maison.',
    prix: { unique: 43 },
    image: `${publicUrl}/images/passticio-mixte.jpg`,
  },
  // Salades
  {
    nom: 'Salade Rapide',
    description: 'Salade composée fraîche et rapide.',
    prix: { unique: 31 },
    image: `${publicUrl}/images/salade-rapide.jpg`,
  },
  {
    nom: 'Salade Fruit de Mer',
    description: 'Salade aux fruits de mer, fraîcheur garantie.',
    prix: { unique: 41 },
    image: `${publicUrl}/images/salade-fruit-de-mer.jpg`,
  },
  {
    nom: 'Salade César',
    description: 'Salade César classique, poulet, croûtons, parmesan.',
    prix: { unique: 43 },
    image: `${publicUrl}/images/salade-cesar.jpg`,
  },
  // Boissons
  {
    nom: 'Coca Cola',
    description: 'Boisson gazeuse rafraîchissante.',
    prix: { unique: 8 },
    image: `${publicUrl}/images/coca-cola.jpg`,
  },
  {
    nom: 'Fanta',
    description: "Boisson gazeuse à l'orange.",
    prix: { unique: 8 },
    image: `${publicUrl}/images/fanta.jpg`,
  },
  {
    nom: 'Sprite',
    description: 'Boisson gazeuse citron-lime.',
    prix: { unique: 8 },
    image: `${publicUrl}/images/sprite.jpg`,
  },
  {
    nom: 'Pepsi',
    description: 'Boisson gazeuse au cola.',
    prix: { unique: 8 },
    image: `${publicUrl}/images/pepsi.jpg`,
  },
  {
    nom: "Jus d'Orange",
    description: "Jus d'orange frais.",
    prix: { unique: 16 },
    image: `${publicUrl}/images/jus-orange.jpg`,
  },
  {
    nom: "Jus Citron",
    description: 'Jus de citron frais.',
    prix: { unique: 14 },
    image: `${publicUrl}/images/jus-citron.jpg`,
  },
];

interface MenuClientProps {
  adminManage?: boolean;
  onEdit?: (item: any) => void;
  onDelete?: (idOrName: number | string, item?: any) => void;
}

const MenuClient: React.FC<MenuClientProps> = ({ adminManage = false, onEdit, onDelete }) => {
  const normalizeName = (s: string) => String(s || '').toLowerCase().replace(/\s+/g, '');
  const [selectedSizes, setSelectedSizes] = useState<{ [key: number]: string }>({});
  const [quantities, setQuantities] = useState<{ [key: number]: number }>({});
  const [cheeseOptions, setCheeseOptions] = useState<{ [key: string]: boolean }>({});
  const [friesOptions, setFriesOptions] = useState<{ [key: number]: boolean }>({});
  const [onionOptions, setOnionOptions] = useState<{ [key: number]: boolean }>({});
  const [tomatoOptions, setTomatoOptions] = useState<{ [key: number]: boolean }>({});
  const [lettuceOptions, setLettuceOptions] = useState<{ [key: number]: boolean }>({});
  const [gratinOptions, setGratinOptions] = useState<{ [key: number]: boolean }>({});
  const [dynamicSuppSelections, setDynamicSuppSelections] = useState<{ [key: number]: { [key: number]: boolean } }>({});
  const [allMenuItems, setAllMenuItems] = useState<any[]>([]);
  const dispatch = useAppDispatch();
  const cartItems = useAppSelector(state => state.cart.items);
  const { user } = useAppSelector(state => state.auth);
  const navigate = useNavigate();

  // Charger le menu: base statique + ajouts/modifs locales + fallback API (respect des masques)
  useEffect(() => {
    const loadAllMenuItems = async () => {
      try {
        const newMenusJson = localStorage.getItem('menuItems');
        const newMenus = newMenusJson ? JSON.parse(newMenusJson) : [];
        const deletedNamesJson = localStorage.getItem('deletedNames');
        const deletedNames: string[] = deletedNamesJson ? JSON.parse(deletedNamesJson) : [];
        const deletedKeysJson = localStorage.getItem('deletedKeys');
        const deletedKeys: string[] = deletedKeysJson ? JSON.parse(deletedKeysJson) : [];
        const deletedSet = new Set<string>([
          ...deletedNames.map(n => normalizeName(n)),
          ...deletedKeys,
        ]);

        const byName = new Map<string, any>();
        // 1) statique d'origine
        pizzas.forEach((p) => {
          if (!p?.nom) return;
          byName.set(String(p.nom).toLowerCase(), { ...p, source: 'static' });
        });

        // 2) tes ajouts locaux (prioritaires sur le statique)
        (Array.isArray(newMenus) ? newMenus : []).forEach((raw: any) => {
          const nom = raw?.nom || raw?.name;
          if (!nom) return;
          let categories = undefined as any[] | undefined;
          if (Array.isArray(raw.categories) && raw.categories.length > 0) {
            categories = raw.categories.map((c: any) => ({ name: c?.name || c?.nom, price: c?.price ?? c?.prix }));
          }
          let supplements = undefined as any[] | undefined;
          if (Array.isArray(raw.supplements) && raw.supplements.length > 0) {
            supplements = raw.supplements.map((s: any) => ({ name: s?.name || s?.nom, price: s?.price ?? s?.prix, image: s?.image }));
          }
          byName.set(String(nom).toLowerCase(), {
            id: raw.id,
            nom,
            description: raw.description,
            type: raw.type,
            image: raw.image || raw.imageUrl,
            prix: raw.prix,
            categories,
            supplements,
            disponible: raw.disponible !== false,
            source: 'local',
          });
        });

        // 3) fallback API: ne complète que les plats absents
        try {
          const apiItems = await fetchMenuItems();
          (Array.isArray(apiItems) ? apiItems : []).forEach((raw: any) => {
            const nom = raw?.nom;
            if (!nom) return;
            const key = String(nom).toLowerCase();
            if (!byName.has(key)) {
              byName.set(key, {
                id: raw.id,
                nom: raw.nom,
                description: raw.description,
                type: raw.type,
                image: raw.imageUrl,
                prix: raw.prix,
                disponible: raw.disponible !== false,
                source: 'api',
              });
            }
          });
        } catch {}

        // Appliquer les masques
        let combinedMenus = Array.from(byName.values()).filter(item => !deletedSet.has(normalizeName(item.nom)));
        // Retirer « Tacos gratiné » si saisi comme plat
        combinedMenus = combinedMenus.filter(item => {
          const n = String(item.nom || '').toLowerCase();
          return !(n.includes('tacos') && n.includes('gratin'));
        });
        setAllMenuItems(combinedMenus);
      } catch (error) {
        console.error('Erreur chargement menus:', error);
        setAllMenuItems(pizzas);
      }
    };

    loadAllMenuItems();
    const onUpdate = () => loadAllMenuItems();
    window.addEventListener('menuItemsUpdated', onUpdate);
    return () => window.removeEventListener('menuItemsUpdated', onUpdate);
  }, []);

  const handleSizeChange = (index: number, size: string) => {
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

  const handleDynamicSuppChange = (index: number, suppIdx: number, checked: boolean) => {
    setDynamicSuppSelections((prev) => ({
      ...prev,
      [index]: { ...(prev[index] || {}), [suppIdx]: checked },
    }));
  };

  const handleAddToCart = (pizza: any, size: string, quantity: number, idx: number) => {
    let prixBase: number = 0;

    // Nouvelle structure avec categories (support nom/prix et name/price)
    if (pizza.categories && Array.isArray(pizza.categories)) {
      const selectedCategory = pizza.categories.find((cat: any) => (cat.name || cat.nom) === size);
      if (selectedCategory) {
        prixBase = (selectedCategory.price ?? selectedCategory.prix) ?? 0;
      } else if (pizza.categories.length > 0) {
        const firstCat = pizza.categories[0];
        prixBase = (firstCat.price ?? firstCat.prix) ?? 0;
      }
    } else if (typeof pizza.prix === 'number') {
      // Ancienne structure avec prix direct
      prixBase = pizza.prix;
    } else if (pizza.prix && typeof pizza.prix === 'object') {
      // Ancienne structure avec prix par taille
      if (pizza.prix[size]) {
        prixBase = pizza.prix[size];
      } else if (pizza.prix.unique) {
        prixBase = pizza.prix.unique;
      } else {
        const first = Object.values(pizza.prix).find(v => typeof v === 'number');
        prixBase = first ? Number(first) : 0;
      }
    } else if (pizza.price) {
      prixBase = pizza.price;
    }

    // Suppléments fixes
    let supplementsPrix = 0;
    const cheese = cheeseOptions[idx] || false;
    const fries = friesOptions[idx] || false;
    const onion = onionOptions[idx] || false;
    const tomato = tomatoOptions[idx] || false;
    const lettuce = lettuceOptions[idx] || false;
    const gratin = gratinOptions[idx] || false;
    if (cheese) supplementsPrix += 5;
    if (fries) supplementsPrix += 9;
    if (onion) supplementsPrix += 3;
    if (tomato) supplementsPrix += 3;
    if (lettuce) supplementsPrix += 2;
    if (gratin) supplementsPrix += 10;

    // Suppléments dynamiques
    const dynamicSelections = dynamicSuppSelections[idx] || {};
    const selectedDynamicSuppNames: string[] = [];
    if (pizza.supplements && Array.isArray(pizza.supplements)) {
      pizza.supplements.forEach((supp: any, sIdx: number) => {
        if (dynamicSelections[sIdx]) {
          supplementsPrix += (supp.price ?? supp.prix) ?? 0;
          selectedDynamicSuppNames.push(supp.name || supp.nom);
        }
      });
    }

    const prixTotal = prixBase + supplementsPrix;

    // Construire l'identifiant unique basé sur plat + taille + suppléments
    const selectedFixedSupps: string[] = [];
    if (cheese) selectedFixedSupps.push('Fromage en plus');
    if (fries) selectedFixedSupps.push('Frites en plus');
    if (onion) selectedFixedSupps.push('Extra oignon');
    if (tomato) selectedFixedSupps.push('Extra tomate');
    if (lettuce) selectedFixedSupps.push('Extra laitue');
    if (gratin) selectedFixedSupps.push('Tacos gratiné');
    const allSupps = [...selectedFixedSupps, ...selectedDynamicSuppNames];
    const id = getItemId(pizza, size, allSupps);

    const menuItemId = pizza.id ? Number(pizza.id) : 1;
    console.log('Ajout au panier:', JSON.stringify({ id, menuItemId, prixBase, supplementsPrix, prixTotal }));
    dispatch(addToCart({
      id,
      menuItemId,
      nom: pizza.nom + (size && size !== 'unique' ? ` (${size})` : ''),
      prix: prixTotal,
      quantity: quantity,
      imageUrl: pizza.image || pizza.imageUrl || '/images/default-food.jpg',
      disponible: true,
      options: {
        cheese,
        fries,
        onion,
        tomato,
        lettuce,
        gratin,
        size,
        dynamicSupplements: selectedDynamicSuppNames,
      },
    }));
  };

  // Adapter getItemId pour inclure les suppléments sélectionnés
  const getItemId = (pizza: any, size: string, selectedSupps: string[]) => {
    return `${pizza.nom}|${size}|${selectedSupps.sort().join(',')}`;
  };

  const total = cartItems.reduce((sum, item) => sum + item.prix * item.quantity, 0);

  return (
    <Box sx={{ padding: 3, maxWidth: 1200, margin: '0 auto' }}>
      {/* Message pour l'administrateur */}
      {user?.role === 'ADMIN' && (
        <Box sx={{ 
          bgcolor: 'info.main', 
          color: 'white', 
          p: 2, 
          mb: 3, 
          borderRadius: 2, 
          textAlign: 'center',
          fontWeight: 'bold'
        }}>
          🏢 Mode Consultation - Administrateur
        </Box>
      )}
      
      <Typography variant="h4" gutterBottom textAlign="center" sx={{ mb: 4 }}>
        Notre Carte
      </Typography>
      
      {/* Regroupement par famille et affichage des sous-titres */}
      {(() => {
        // Regroupement par famille - inclut à la fois le nom et le type
        const KNOWN_TYPES = ['Pizza', 'Burger', 'Tacos', 'Sandwich', 'Passticio', 'Salade', 'Boisson', 'Dessert'];
        const familles = [
          { nom: 'Nos Pizzas', filtre: (p: any) => p.nom.toLowerCase().includes('pizza') || (p.type && p.type.toLowerCase() === 'pizza') },
          { nom: 'Nos Burgers', filtre: (p: any) => p.nom.toLowerCase().includes('burger') || (p.type && p.type.toLowerCase() === 'burger') },
          { nom: 'Nos Tacos', filtre: (p: any) => p.nom.toLowerCase().includes('tacos') || (p.type && p.type.toLowerCase() === 'tacos') },
          { nom: 'Nos Sandwichs', filtre: (p: any) => p.nom.toLowerCase().includes('sandwich') || (p.type && p.type.toLowerCase() === 'sandwich') },
          { nom: 'Nos Passticios', filtre: (p: any) => p.nom.toLowerCase().includes('passticio') || (p.type && p.type.toLowerCase() === 'passticio') },
          { nom: 'Nos Salades', filtre: (p: any) => p.nom.toLowerCase().includes('salade') || (p.type && p.type.toLowerCase() === 'salade') },
          { nom: 'Nos Boissons', filtre: (p: any) => p.nom.toLowerCase().includes('coca') || p.nom.toLowerCase().includes('fanta') || p.nom.toLowerCase().includes('sprite') || p.nom.toLowerCase().includes('pepsi') || p.nom.toLowerCase().includes('jus') || (p.type && p.type.toLowerCase() === 'boisson') },
          { nom: 'Nos Desserts', filtre: (p: any) => p.nom.toLowerCase().includes('dessert') || (p.type && p.type.toLowerCase() === 'dessert') },
        ];

        // Détecter les types supplémentaires non standards pour créer des sections dynamiques sans doublons
        const allTypes = new Set<string>();
        allMenuItems.forEach((p: any) => { if (p.type) allTypes.add(String(p.type)); });
        const dynamicOnlyTypes = Array.from(allTypes).filter(t => !KNOWN_TYPES.map(x => x.toLowerCase()).includes(t.toLowerCase()));
        const dynamicFamilles = dynamicOnlyTypes.map(type => ({
          nom: `Nos ${type}`,
          filtre: (p: any) => p.type && p.type.toLowerCase() === type.toLowerCase()
        }));

        const allFamilles = [...familles, ...dynamicFamilles];

        return allFamilles.map(famille => {
          const produits = allMenuItems.filter(famille.filtre);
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
                        {(() => {
                          // Gérer l'ancienne structure (prix) et la nouvelle (categories)
                          if (pizza.categories && Array.isArray(pizza.categories)) {
                            // Nouvelle structure avec categories
                            return (
                              <Box sx={{ mt: 2 }}>
                                <ToggleButtonGroup
                                  value={selectedSizes[idx] || (pizza.categories[0]?.name || pizza.categories[0]?.nom || 'unique')}
                                  exclusive
                                  onChange={(_, value) => value && handleSizeChange(idx, value)}
                                  size="small"
                                >
                                  {pizza.categories.map((cat: any, catIdx: number) => (
                                    <ToggleButton key={catIdx} value={cat.name || cat.nom}>
                                      {(cat.name || cat.nom)} ({(cat.price ?? cat.prix) ?? 0} dh)
                                    </ToggleButton>
                                  ))}
                                </ToggleButtonGroup>
                              </Box>
                            );
                          } else if (pizza.prix && typeof pizza.prix === 'object' && (pizza.prix.petite || pizza.prix.grande || pizza.prix.L || pizza.prix.XL || pizza.prix.mini || pizza.prix.grand)) {
                            // Ancienne structure avec prix
                            return (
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
                            );
                          } else {
                            // Prix unique
                            const prix = (pizza.categories?.[0]?.price ?? pizza.categories?.[0]?.prix) || pizza.prix?.unique || pizza.prix;
                            return (
                              <Box sx={{ mt: 2 }}>
                                <Typography variant="subtitle1" fontWeight={600} color="primary">
                                  {prix} dh
                                </Typography>
                              </Box>
                            );
                          }
                        })()}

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
                                label="Extra laitue (+2 dh)"
                              />
                            </Box>
                          </>
                        )}

                        {/* Suppléments dynamiques des nouveaux menus ajoutés via l'admin panel */}
                        {pizza.supplements && Array.isArray(pizza.supplements) && pizza.supplements.length > 0 && (
                          <Box sx={{ mt: 2 }}>
                            {pizza.supplements.map((supplement: any, suppIdx: number) => (
                              <Box key={suppIdx} sx={{ mt: 1, display: 'flex', alignItems: 'center' }}>
                                <img 
                                  src={supplement.image || '/images/default-supplement.jpg'} 
                                  alt={supplement.name || supplement.nom} 
                                  style={{ 
                                    width: 32, 
                                    height: 32, 
                                    marginRight: 8, 
                                    borderRadius: 6, 
                                    objectFit: 'cover', 
                                    boxShadow: '0 1px 4px rgba(0,0,0,0.08)' 
                                  }} 
                                />
                                <FormControlLabel
                                  control={
                                    <Checkbox
                                      checked={(dynamicSuppSelections[idx]?.[suppIdx]) || false}
                                      onChange={e => handleDynamicSuppChange(idx, suppIdx, e.target.checked)}
                                      color="primary"
                                    />
                                  }
                                  label={`${(supplement.name || supplement.nom)} (+${(supplement.price ?? supplement.prix) ?? 0} dh)`}
                                />
                              </Box>
                            ))}
                          </Box>
                        )}
                      </CardContent>
                      <CardActions>
                        {(() => {
                          // Boutons d'admin: modifier / supprimer
                          if (user?.role === 'ADMIN') {
                            if (adminManage) {
                              return (
                                <Box sx={{ display: 'flex', gap: 1, width: '100%' }}>
                                  <Button
                                    variant="contained"
                                    color="primary"
                                    onClick={() => onEdit && onEdit(pizza)}
                                    fullWidth
                                  >
                                    Modifier
                                  </Button>
                                  <Button
                                    variant="outlined"
                                    color="error"
                                    onClick={() => onDelete && onDelete((pizza.id ?? pizza.nom), pizza)}
                                    fullWidth
                                  >
                                    Supprimer
                                  </Button>
                                </Box>
                              );
                            }
                            return (
                              <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ width: '100%', fontStyle: 'italic' }}>
                                Mode consultation - Administrateur
                              </Typography>
                            );
                          }
                          
                          // Taille sélectionnée selon la structure des données
                          const size = (pizza.categories && Array.isArray(pizza.categories))
                            ? (selectedSizes[idx] || (pizza.categories[0]?.name || pizza.categories[0]?.nom || 'unique'))
                            : (pizza.prix && typeof pizza.prix === 'object'
                                ? (selectedSizes[idx] || (pizza.prix.petite ? 'petite' : pizza.prix.L ? 'L' : 'mini'))
                                : 'unique');
                          const cheese = cheeseOptions[idx] || false;
                          const fries = friesOptions[idx] || false;
                          const onion = onionOptions[idx] || false;
                          const tomato = tomatoOptions[idx] || false;
                          const lettuce = lettuceOptions[idx] || false;
                          const gratin = gratinOptions[idx] || false;
                          const dynamicSelections = dynamicSuppSelections[idx] || {};
                          const selectedDynamicSuppNames: string[] = [];
                          if (pizza.supplements && Array.isArray(pizza.supplements)) {
                            pizza.supplements.forEach((supp: any, sIdx: number) => {
                              if (dynamicSelections[sIdx]) selectedDynamicSuppNames.push(supp.name || supp.nom);
                            });
                          }
                          const selectedFixedSupps: string[] = [];
                          if (cheese) selectedFixedSupps.push('Fromage en plus');
                          if (fries) selectedFixedSupps.push('Frites en plus');
                          if (onion) selectedFixedSupps.push('Extra oignon');
                          if (tomato) selectedFixedSupps.push('Extra tomate');
                          if (lettuce) selectedFixedSupps.push('Extra laitue');
                          if (gratin) selectedFixedSupps.push('Tacos gratiné');
                          const id = getItemId(pizza, size, [...selectedFixedSupps, ...selectedDynamicSuppNames]);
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
      {/* Bandeau total panier en bas - masqué pour l'administrateur */}
      {cartItems.length > 0 && user?.role !== 'ADMIN' && (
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