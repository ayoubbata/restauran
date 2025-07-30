import React, { useEffect, useState } from 'react';
import { Box, Typography, Paper, Button, Table, TableHead, TableRow, TableCell, TableBody, CircularProgress, Alert, Dialog, DialogTitle, DialogContent, DialogActions, Chip, Snackbar, Alert as MuiAlert } from '@mui/material';
import { useAppSelector } from '../store/hooks';
import { MapContainer, TileLayer, Marker, Polyline, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import { useDelivery } from '../contexts/DeliveryContext';

const DeliveryApprovalPage: React.FC = () => {
  const { token } = useAppSelector(state => state.auth);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [actionType, setActionType] = useState<'accept' | 'refuse' | null>(null);
  // Position simulée du livreur (exemple Casablanca)
  const [livreurPos, setLivreurPos] = useState<{ lat: number; lng: number } | null>(null);
  const [chooseLocationOpen, setChooseLocationOpen] = useState(false);
  const [showAnimation, setShowAnimation] = useState(false);
  const [animationPos, setAnimationPos] = useState<{ lat: number; lng: number } | null>(null);
  const [animationInterval, setAnimationInterval] = useState<any>(null);
  const [animationArrived, setAnimationArrived] = useState(false);
  const [errorAnimation, setErrorAnimation] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const { startDelivery, deliveryState, stopDelivery } = useDelivery();

  // DEBUG: Add console logging for all state changes
  console.log('=== DELIVERY PAGE DEBUG ===');
  console.log('orders:', orders);
  console.log('selectedOrder:', selectedOrder);
  console.log('showAnimation:', showAnimation);
  console.log('chooseLocationOpen:', chooseLocationOpen);
  console.log('livreurPos:', livreurPos);
  console.log('animationPos:', animationPos);
  console.log('errorAnimation:', errorAnimation);
  console.log('successMsg:', successMsg);

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      try {
        const res = await fetch('http://localhost:8082/api/orders/livreur', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) throw new Error('Erreur lors du chargement des commandes');
        const data = await res.json();
        console.log('=== ORDERS FETCHED ===', data);
        setOrders(data);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
    
    // Rafraîchir automatiquement toutes les 10 secondes
    const interval = setInterval(fetchOrders, 10000);
    
    return () => clearInterval(interval);
  }, [token]);

  // Nettoyage des intervalles lors du démontage du composant
  useEffect(() => {
    return () => {
      if (animationInterval) {
        clearInterval(animationInterval);
      }
    };
  }, [animationInterval]);

  const handleAction = (order: any, type: 'accept' | 'refuse') => {
    setSelectedOrder(order);
    setActionType(type);
    if (type === 'accept') {
      // Initialiser la position du livreur proche du client
      const clientLat = order.address?.latitude || 33.5731;
      const clientLng = order.address?.longitude || -7.5898;
      setLivreurPos({ 
        lat: clientLat - 0.01, 
        lng: clientLng - 0.01 
      });
      setChooseLocationOpen(true);
    } else {
      setDialogOpen(true);
    }
  };

  const calculateDistance = (from: { lat: number; lng: number }, to: { lat: number; lng: number }) => {
    const toRad = (deg: number) => deg * Math.PI / 180;
    const R = 6371; // Rayon de la Terre en km
    const dLat = toRad(to.lat - from.lat);
    const dLon = toRad(to.lng - from.lng);
    const lat1 = toRad(from.lat);
    const lat2 = toRad(to.lat);
    const a1 = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
    const c = 2 * Math.atan2(Math.sqrt(a1), Math.sqrt(1 - a1));
    return R * c;
  };

  const animateMoto = (from: { lat: number; lng: number }, to: { lat: number; lng: number }) => {
    console.log('=== DEBUG animateMoto ===');
    console.log('from:', from);
    console.log('to:', to);
    
    setAnimationPos(from);
    if (animationInterval) clearInterval(animationInterval);
    
    // Vitesse: 50 km/h = 13.89 m/s
    const speed = 50 * 1000 / 3600; // m/s
    const tick = 100; // 10 FPS pour une animation fluide
    let current = { ...from };
    
    console.log('Animation démarrée, vitesse:', speed, 'm/s, tick:', tick, 'ms');
    
    const move = () => {
      const dist = calculateDistance(current, to);
      console.log('Distance restante:', dist, 'km');
      
      if (dist < 0.01) { // Arrivé à destination (10m)
        console.log('Arrivé à destination!');
        setAnimationPos(to);
        return;
      }
      
      // Calcul du déplacement
      const toRad = (deg: number) => deg * Math.PI / 180;
      const angle = Math.atan2(to.lng - current.lng, to.lat - current.lat);
      const dLat = Math.cos(angle) * speed * tick / 1000 / 111320; // 111.32 km par degré
      const dLng = Math.sin(angle) * speed * tick / 1000 / (111320 * Math.cos(toRad(current.lat)));
      
      current = { 
        lat: current.lat + dLat, 
        lng: current.lng + dLng 
      };
      
      console.log('Nouvelle position:', current);
      setAnimationPos({ ...current });
    };
    
    const interval = setInterval(move, tick);
    setAnimationInterval(interval);
    console.log('Interval créé:', interval);
  };

  const handleConfirmLocation = async () => {
    console.log('=== DEBUG handleConfirmLocation ===');
    console.log('selectedOrder:', selectedOrder);
    console.log('livreurPos:', livreurPos);
    
    if (!selectedOrder || !livreurPos) {
      const errorMsg = 'Veuillez choisir votre position sur la carte avant de démarrer la livraison.';
      console.log('Erreur validation:', errorMsg);
      setErrorAnimation(errorMsg);
      return;
    }
    
    try {
      console.log('Début de la requête API...');
      console.log('Token utilisé:', token);
      const res = await fetch(`http://localhost:8082/api/orders/${selectedOrder.id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify('EN_LIVRAISON'),
      });
      
      console.log('Réponse API:', res.status, res.ok);
      
      if (!res.ok) {
        const errorText = await res.text();
        console.error('Erreur API:', errorText);
        throw new Error(`Erreur lors de la mise à jour du statut: ${res.status} - ${errorText}`);
      }
      
      const responseData = await res.json();
      console.log('Réponse complète:', responseData);
      
      console.log('API réussie, fermeture modal...');
      // Fermer la modal de sélection
      setChooseLocationOpen(false);
      
      // Mettre à jour l'état local - marquer la commande comme acceptée
      setOrders(prevOrders => prevOrders.map(order => 
        order.id === selectedOrder.id 
          ? { ...order, statut: 'EN_LIVRAISON' }
          : order
      ));
      
      // Afficher un message de succès
      setSuccessMsg('Livraison démarrée avec succès !');
      
      console.log('Lancement animation...');
      // Démarrer la livraison globale avec la position du livreur
      startDelivery(selectedOrder, livreurPos || undefined);
      
    } catch (error) {
      console.error('Erreur complète:', error);
      setErrorAnimation('Erreur lors de la confirmation de la position');
      setChooseLocationOpen(false);
    }
  };

  const handleDisconnect = () => {
    console.log('=== DEBUG handleDisconnect ===');
    console.log('Déconnexion du livreur, activation de la livraison automatique');
    
    if (!selectedOrder) return;
    
    // Démarrer la livraison globale avec la position actuelle du livreur
    startDelivery(selectedOrder, livreurPos || undefined);
    
    setChooseLocationOpen(false);
    setSuccessMsg('Livreur déconnecté. Livraison automatique activée !');
  };





  const handleConfirm = async () => {
    if (!selectedOrder) return;
    try {
      const newStatus = actionType === 'accept' ? 'EN_LIVRAISON' : 'REFUSEE';
      const res = await fetch(`http://localhost:8082/api/orders/${selectedOrder.id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newStatus),
      });
      if (!res.ok) throw new Error('Erreur lors de la mise à jour');
      // Mettre à jour l'état local - marquer la commande selon l'action
      setOrders(prevOrders => prevOrders.map(order => 
        order.id === selectedOrder.id 
          ? { ...order, statut: newStatus }
          : order
      ));
      
      // Afficher un message de succès
      const successMessage = actionType === 'accept' ? 'Commande acceptée avec succès !' : 'Commande refusée avec succès !';
      setSuccessMsg(successMessage);
      
      setDialogOpen(false);
      setSelectedOrder(null);
      setActionType(null);
    } catch (e: any) {
      setError(e.message);
    }
  };

  const handleResetDeliverySystem = () => {
    // Arrêter complètement le système de livraison globale
    stopDelivery();
    // Recharger les commandes
    const fetchOrders = async () => {
      setLoading(true);
      try {
        const res = await fetch('http://localhost:8082/api/orders/livreur', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) throw new Error('Erreur lors du chargement des commandes');
        const data = await res.json();
        setOrders(data);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  };

  if (loading) return <Box mt={8} textAlign="center"><CircularProgress /></Box>;
  if (error) return <Alert severity="error">{error}</Alert>;

  // Fallback global dans le return principal
  if (!orders) {
    return (
      <Box mt={8} textAlign="center">
        <Alert severity="info">Aucune commande à afficher.</Alert>
        <Box mt={2} p={2} bgcolor="lightgray" borderRadius={1}>
          <Typography variant="h6">DEBUG INFO:</Typography>
          <Typography>orders: {orders ? 'loaded' : 'null'}</Typography>
          <Typography>selectedOrder: {selectedOrder ? 'set' : 'null'}</Typography>
          <Typography>showAnimation: {showAnimation ? 'true' : 'false'}</Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box mt={8} mx="auto" maxWidth={1000}>
      {/* DEBUG BANNER - Always visible */}
      <Box mb={2} p={2} bgcolor="#f0f0f0" borderRadius={1} border="1px solid #ccc">
        <Typography variant="subtitle2" fontWeight="bold" color="primary">
          🔍 DEBUG INFO:
        </Typography>
        <Typography variant="body2">
          Orders: {orders?.length || 0} | 
          SelectedOrder: {selectedOrder ? `ID ${selectedOrder.id}` : 'null'} | 
          ShowAnimation: {showAnimation ? 'true' : 'false'} | 
          ChooseLocation: {chooseLocationOpen ? 'open' : 'closed'} |
          LivreurPos: {livreurPos ? 'set' : 'null'} |
          AnimationPos: {animationPos ? 'set' : 'null'} |
          GlobalDelivery: {deliveryState.isActive ? `🟢 ACTIVE (${deliveryState.status})` : '🔴 INACTIVE'}
        </Typography>
        {errorAnimation && (
          <Typography variant="body2" color="error">
            Error: {errorAnimation}
          </Typography>
        )}
      </Box>

      {/* Messages de succès */}
      <Snackbar open={!!successMsg} autoHideDuration={6000} onClose={() => setSuccessMsg(null)}>
        <MuiAlert onClose={() => setSuccessMsg(null)} severity="success" sx={{ width: '100%' }}>
          {successMsg}
        </MuiAlert>
      </Snackbar>

      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Commandes à livrer</Typography>
        <Box>
          <Button 
            variant="contained" 
            color="primary" 
            onClick={() => {
              setLoading(true);
              fetch('http://localhost:8082/api/orders/livreur', {
                headers: { Authorization: `Bearer ${token}` }
              })
              .then(res => res.json())
              .then(data => {
                console.log('=== MANUAL REFRESH ===', data);
                setOrders(data);
                setLoading(false);
              })
              .catch(e => {
                setError(e.message);
                setLoading(false);
              });
            }}
            startIcon={<span>🔄</span>}
            sx={{ mr: 1 }}
          >
            Rafraîchir
          </Button>
          <Button 
            variant="outlined" 
            color="warning" 
            onClick={handleResetDeliverySystem}
            startIcon={<span>🔄</span>}
          >
            Réinitialiser le système
          </Button>
        </Box>
      </Box>
      <Paper sx={{ p: 3 }}>
        {loading && (
          <Box display="flex" justifyContent="center" p={2}>
            <CircularProgress />
          </Box>
        )}
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Client</TableCell>
              <TableCell>Adresse</TableCell>
              <TableCell>Heure estimée</TableCell>
              <TableCell>Statut</TableCell>
              <TableCell>Carte</TableCell>
              <TableCell>Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {orders.map(order => (
              <TableRow key={order.id}>
                <TableCell>{order.id}</TableCell>
                <TableCell>{order.clientNom} {order.clientPrenom}</TableCell>
                <TableCell>{order.adresse}</TableCell>
                <TableCell>{order.createdAt ? new Date(new Date(order.createdAt).getTime() + 30*60000).toLocaleTimeString('fr-FR') : ''}</TableCell>
                <TableCell>
                  <Chip 
                    label={order.statut || 'EN_ATTENTE'} 
                    color={
                      order.statut === 'EN_LIVRAISON' ? 'info' :
                      order.statut === 'LIVREE' ? 'success' :
                      order.statut === 'REFUSEE' ? 'error' : 'warning'
                    }
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  {order.latitude && order.longitude && (
                    <MapContainer center={livreurPos || { lat: 33.5731, lng: -7.5898 }} zoom={12} style={{ height: 120, width: 180 }} scrollWheelZoom={false} dragging={false} doubleClickZoom={false} zoomControl={false}>
                      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                      <Marker position={livreurPos || { lat: 33.5731, lng: -7.5898 }} icon={L.divIcon({ className: '', html: '<span style="color:orange;font-size:2em;">🏍️</span>' })} />
                      <Marker position={{ lat: order.latitude, lng: order.longitude }} icon={L.divIcon({ className: '', html: '<span style="color:green;font-size:2em;">📍</span>' })} />
                      <Polyline positions={[livreurPos || { lat: 33.5731, lng: -7.5898 }, { lat: order.latitude, lng: order.longitude }]} color="blue" />
                    </MapContainer>
                  )}
                </TableCell>
                            <TableCell>
              {(!order.statut || order.statut === 'EN_ATTENTE' || order.statut === 'EN_PREPARATION') ? (
                <>
                  <Button variant="contained" color="success" startIcon={<LocalShippingIcon />} sx={{ mr: 1 }} onClick={() => handleAction(order, 'accept')}>Accepter</Button>
                  <Button variant="outlined" color="error" onClick={() => handleAction(order, 'refuse')}>Refuser</Button>
                </>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  {order.statut === 'EN_LIVRAISON' ? 'En cours de livraison' :
                   order.statut === 'LIVREE' ? 'Livrée' :
                   order.statut === 'REFUSEE' ? 'Refusée' : 'Traité'}
                </Typography>
              )}
            </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)}>
        <DialogTitle>Confirmer l'action</DialogTitle>
        <DialogContent>
          {actionType === 'accept' ? 'Accepter cette livraison ?' : 'Refuser cette livraison ?'}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Annuler</Button>
          <Button color={actionType === 'accept' ? 'success' : 'error'} onClick={handleConfirm}>{actionType === 'accept' ? 'Accepter' : 'Refuser'}</Button>
        </DialogActions>
      </Dialog>
      {/* Modale de choix de localisation du livreur */}
      <Dialog open={chooseLocationOpen} onClose={() => setChooseLocationOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Choisissez votre position exacte</DialogTitle>
        <DialogContent>
          {selectedOrder && (
            <Box>
              <Typography mb={2}>Déplacez le marqueur 🛵 pour indiquer votre position actuelle. Le client est indiqué par 📍.</Typography>
              
              {/* Debug info */}
              <Box mb={2} p={1} bgcolor="#f0f0f0" borderRadius={1}>
                <Typography variant="caption">
                  Client coords: {selectedOrder.address?.latitude || 'null'}, {selectedOrder.address?.longitude || 'null'}
                </Typography>
                <Typography variant="caption" display="block">
                  Address object: {JSON.stringify(selectedOrder.address, null, 2)}
                </Typography>
              </Box>
              
              <Box sx={{ position: 'relative' }}>
                <MapContainer 
                  center={selectedOrder.address?.latitude && selectedOrder.address?.longitude ? 
                    { lat: selectedOrder.address.latitude, lng: selectedOrder.address.longitude } : 
                    { lat: 33.5731, lng: -7.5898 }} 
                  zoom={13} 
                  style={{ height: 350, width: '100%' }}
                >
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                
                {/* Marqueur client (fixe) - TOUJOURS affiché */}
                <Marker 
                  position={{ 
                    lat: selectedOrder.address?.latitude || 33.5731, 
                    lng: selectedOrder.address?.longitude || -7.5898 
                  }} 
                  icon={L.divIcon({ 
                    className: '', 
                    html: '<span style="color:red;font-size:2em;">📍</span>',
                    iconSize: [30, 30],
                    iconAnchor: [15, 30]
                  })} 
                >
                  <Popup>📍 Client: {selectedOrder.clientNom} {selectedOrder.clientPrenom}</Popup>
                </Marker>
                
                                          {/* Marqueur livreur (draggable) */}
                          <Marker
                            position={livreurPos || { 
                              lat: (selectedOrder.address?.latitude || 33.5731) - 0.01, 
                              lng: (selectedOrder.address?.longitude || -7.5898) - 0.01 
                            }}
                            draggable={true}
                            eventHandlers={{
                              dragend: (e: any) => {
                                const marker = e.target;
                                const pos = marker.getLatLng();
                                setLivreurPos({ lat: pos.lat, lng: pos.lng });
                              }
                            }}
                            icon={L.divIcon({
                              className: '',
                              html: '<span style="color:orange;font-size:2em;">🛵</span>',
                              iconSize: [30, 30],
                              iconAnchor: [15, 30]
                            })}
                          >
                            <Popup>🛵 Votre position</Popup>
                          </Marker>
                </MapContainer>
                
                {/* Bouton "-" flottant sur la carte */}
                <Box
                  sx={{
                    position: 'absolute',
                    top: 10,
                    right: 10,
                    zIndex: 1000,
                  }}
                >
                  <Button
                    variant="contained"
                    color="error"
                    size="small"
                    onClick={handleDisconnect}
                    sx={{
                      minWidth: 'auto',
                      width: 40,
                      height: 40,
                      borderRadius: '50%',
                      boxShadow: 3,
                      '&:hover': {
                        transform: 'scale(1.1)',
                      }
                    }}
                  >
                    -
                  </Button>
                </Box>
              </Box>
              {errorAnimation && <Alert severity="error" sx={{ mt: 2 }}>{errorAnimation}</Alert>}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setChooseLocationOpen(false)}>Annuler</Button>
          <Button color="warning" variant="outlined" onClick={handleDisconnect}>Déconnecter et activer livraison automatique</Button>
          <Button color="success" variant="contained" onClick={handleConfirmLocation} disabled={!livreurPos}>Confirmer ma position et démarrer la livraison</Button>
        </DialogActions>
      </Dialog>
      {/* Modal d'animation */}
      <Dialog 
        open={showAnimation} 
        onClose={() => {
          setShowAnimation(false);
          setSelectedOrder(null);
          setAnimationPos(null);
          setLivreurPos(null);
          if (animationInterval) {
            clearInterval(animationInterval);
            setAnimationInterval(null);
          }
        }}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>
          🏍️ Livraison en cours
        </DialogTitle>
        <DialogContent>
          {selectedOrder && livreurPos && (
            <Box>
              <Typography variant="h6" gutterBottom>
                Livraison vers {selectedOrder.clientNom} {selectedOrder.clientPrenom}
              </Typography>
                             <Typography variant="body2" color="text.secondary" mb={2}>
                 Distance: {calculateDistance(livreurPos, { lat: selectedOrder.address?.latitude || 33.5731, lng: selectedOrder.address?.longitude || -7.5898 }).toFixed(1)} km | 
                 Vitesse: 50 km/h | 
                 Temps estimé: {Math.ceil(calculateDistance(livreurPos, { lat: selectedOrder.address?.latitude || 33.5731, lng: selectedOrder.address?.longitude || -7.5898 }) / 50 * 60)} minutes
               </Typography>
              
              <Box height={500} position="relative" mb={2}>
                <MapContainer
                  center={[livreurPos.lat, livreurPos.lng]}
                  zoom={13}
                  style={{ height: '100%', width: '100%' }}
                >
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  />
                  
                  {/* Position du livreur (départ) */}
                  <Marker position={[livreurPos.lat, livreurPos.lng]}>
                    <Popup>🏍️ Votre position de départ</Popup>
                  </Marker>
                  
                                     {/* Position du client (arrivée) */}
                   <Marker position={[selectedOrder.address?.latitude || 33.5731, selectedOrder.address?.longitude || -7.5898]}>
                     <Popup>📍 Client: {selectedOrder.clientNom}</Popup>
                   </Marker>
                  
                  {/* Moto animée */}
                  {animationPos && (
                    <Marker 
                      position={[animationPos.lat, animationPos.lng]}
                      icon={L.divIcon({ 
                        className: '', 
                        html: '<span style="color:orange;font-size:2em;filter:drop-shadow(2px 2px 4px rgba(0,0,0,0.5));">🏍️</span>' 
                      })}
                    >
                      <Popup>🏍️ Moto en route</Popup>
                    </Marker>
                  )}
                  
                                     {/* Ligne de trajet */}
                   <Polyline
                     positions={[
                       [livreurPos.lat, livreurPos.lng],
                       [selectedOrder.address?.latitude || 33.5731, selectedOrder.address?.longitude || -7.5898]
                     ]}
                     color="blue"
                     weight={3}
                     opacity={0.7}
                   />
                </MapContainer>
              </Box>
              
              {/* Barre de progression */}
              {animationPos && (
                <Box>
                                   <Typography variant="body2" gutterBottom>
                   Progression: {Math.round((1 - calculateDistance(animationPos, { lat: selectedOrder.address?.latitude || 33.5731, lng: selectedOrder.address?.longitude || -7.5898 }) / calculateDistance(livreurPos, { lat: selectedOrder.address?.latitude || 33.5731, lng: selectedOrder.address?.longitude || -7.5898 })) * 100)}%
                 </Typography>
                  <Box 
                    sx={{ 
                      width: '100%', 
                      height: 8, 
                      bgcolor: 'grey.200', 
                      borderRadius: 4,
                      overflow: 'hidden'
                    }}
                  >
                    <Box 
                      sx={{ 
                        height: '100%', 
                        bgcolor: 'success.main',
                        width: `${Math.round((1 - calculateDistance(animationPos, { lat: selectedOrder.address?.latitude || 33.5731, lng: selectedOrder.address?.longitude || -7.5898 }) / calculateDistance(livreurPos, { lat: selectedOrder.address?.latitude || 33.5731, lng: selectedOrder.address?.longitude || -7.5898 })) * 100)}%`,
                        transition: 'width 0.3s ease'
                      }} 
                    />
                  </Box>
                </Box>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button 
            variant="contained" 
            color="primary"
            onClick={() => {
              setShowAnimation(false);
              setSelectedOrder(null);
              setAnimationPos(null);
              setLivreurPos(null);
              if (animationInterval) {
                clearInterval(animationInterval);
                setAnimationInterval(null);
              }
            }}
          >
            Fermer
          </Button>
        </DialogActions>
      </Dialog>
      <Snackbar open={!!successMsg} autoHideDuration={3000} onClose={() => setSuccessMsg(null)} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <MuiAlert onClose={() => setSuccessMsg(null)} severity="success" sx={{ width: '100%' }}>
          {successMsg}
        </MuiAlert>
      </Snackbar>
    </Box>
  );
};

export default DeliveryApprovalPage; 