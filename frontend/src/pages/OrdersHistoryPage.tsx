import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Grid,
  Card,
  CardContent,
  Fade,
  Slide,
  IconButton,
  Tooltip
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { fr } from 'date-fns/locale';
import axios from 'axios';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { addToCart } from '../store/cartSlice';
import LoadingSpinner from '../components/LoadingSpinner';
import LocalPizzaIcon from '@mui/icons-material/LocalPizza';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import { useNavigate } from 'react-router-dom';

interface Order {
  id: number;
  createdAt: string;
  statut: string;
  prixTotal: number;
  user: { nom: string; email: string };
  items: Array<{ menuItem: { nom: string; prix: number; imageUrl?: string }; quantite: number; options?: { cheese: boolean } }>;
}

interface OrderStats {
  totalOrders: number;
  totalRevenue: number;
  averageOrderValue: number;
  ordersByStatus: Record<string, number>;
}

const OrdersHistoryPage: React.FC = () => {
  const { token } = useAppSelector(state => state.auth);
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<OrderStats | null>(null);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  // Filtres
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [dateFrom, setDateFrom] = useState<Date | null>(null);
  const [dateTo, setDateTo] = useState<Date | null>(null);
  const [sortBy, setSortBy] = useState<string>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const fetchOrders = async () => {
    if (!token) return;
    try {
      const response = await axios.get('http://localhost:8082/api/orders', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrders(response.data);
      setFilteredOrders(response.data);
      calculateStats(response.data);
    } catch (error) {
      console.error('Erreur lors du chargement des commandes:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (ordersData: Order[]) => {
    const totalOrders = ordersData.length;
    const totalRevenue = ordersData.reduce((sum, order) => sum + order.prixTotal, 0);
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    
    const ordersByStatus = ordersData.reduce((acc, order) => {
      acc[order.statut] = (acc[order.statut] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    setStats({
      totalOrders,
      totalRevenue,
      averageOrderValue,
      ordersByStatus
    });
  };

  useEffect(() => {
    fetchOrders();
  }, [token]);

  useEffect(() => {
    let filtered = [...orders];

    // Filtre par recherche
    if (searchTerm) {
      filtered = filtered.filter(order =>
        order.user.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.items.some(item => item.menuItem.nom.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Filtre par statut
    if (statusFilter) {
      filtered = filtered.filter(order => order.statut === statusFilter);
    }

    // Filtre par date
    if (dateFrom) {
      filtered = filtered.filter(order => new Date(order.createdAt) >= dateFrom);
    }
    if (dateTo) {
      filtered = filtered.filter(order => new Date(order.createdAt) <= dateTo);
    }

    // Tri
    filtered.sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortBy) {
        case 'createdAt':
          aValue = new Date(a.createdAt);
          bValue = new Date(b.createdAt);
          break;
        case 'prixTotal':
          aValue = a.prixTotal;
          bValue = b.prixTotal;
          break;
        case 'user':
          aValue = a.user.nom;
          bValue = b.user.nom;
          break;
        default:
          aValue = a[sortBy as keyof Order];
          bValue = b[sortBy as keyof Order];
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredOrders(filtered);
    calculateStats(filtered);
  }, [orders, searchTerm, statusFilter, dateFrom, dateTo, sortBy, sortOrder]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'EN_ATTENTE': return 'warning';
      case 'EN_PREPARATION': return 'info';
      case 'PRETE': return 'success';
      case 'TERMINEE': return 'default';
      default: return 'default';
    }
  };

  const handleReorder = (order: Order) => {
    order.items.forEach(item => {
      dispatch(addToCart({
        id: `${item.menuItem.nom.length}${item.options?.cheese ? 1 : 0}`,
        nom: item.menuItem.nom + (item.options?.cheese ? ' + fromage' : ''),
        prix: item.menuItem.prix + (item.options?.cheese ? 5 : 0),
        quantity: item.quantite,
        imageUrl: item.menuItem.imageUrl,
        disponible: true,
        options: item.options,
      }));
    });
  };

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('');
    setDateFrom(null);
    setDateTo(null);
    setSortBy('createdAt');
    setSortOrder('desc');
  };

  if (loading) {
    return <LoadingSpinner message="Chargement de l'historique..." />;
  }

  return (
    <Fade in={true} timeout={500}>
      <Box mt={8} mx="auto" maxWidth={1200}>
        <Typography variant="h4" mb={4} textAlign="center">
          📊 Historique des Commandes
        </Typography>

        {/* Statistiques */}
        {stats && (
          <Slide direction="up" in={true} timeout={300}>
            <Grid container spacing={3} mb={4}>
              <Grid item xs={12} sm={6} md={3}>
                <Card elevation={3} sx={{ borderRadius: 2 }}>
                  <CardContent>
                    <Typography color="textSecondary" gutterBottom>
                      📋 Total Commandes
                    </Typography>
                    <Typography variant="h4" color="primary">
                      {stats.totalOrders}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Card elevation={3} sx={{ borderRadius: 2 }}>
                  <CardContent>
                    <Typography color="textSecondary" gutterBottom>
                      💰 Chiffre d'Affaires
                    </Typography>
                    <Typography variant="h4" color="success.main">
                      {stats.totalRevenue.toLocaleString('fr-MA', { style: 'currency', currency: 'MAD' })}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Card elevation={3} sx={{ borderRadius: 2 }}>
                  <CardContent>
                    <Typography color="textSecondary" gutterBottom>
                      📈 Panier Moyen
                    </Typography>
                    <Typography variant="h4" color="info.main">
                      {stats.averageOrderValue.toLocaleString('fr-MA', { style: 'currency', currency: 'MAD' })}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Card elevation={3} sx={{ borderRadius: 2 }}>
                  <CardContent>
                    <Typography color="textSecondary" gutterBottom>
                      ⚡ Commandes Aujourd'hui
                    </Typography>
                    <Typography variant="h4" color="warning.main">
                      {orders.filter(order => {
                        const today = new Date();
                        const orderDate = new Date(order.createdAt);
                        return orderDate.toDateString() === today.toDateString();
                      }).length}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Slide>
        )}

        {/* Filtres */}
        <Slide direction="up" in={true} timeout={400}>
          <Paper elevation={3} sx={{ p: 3, mb: 3, borderRadius: 2 }}>
            <Typography variant="h6" mb={2}>🔍 Filtres</Typography>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  fullWidth
                  label="Recherche (client, email, plat)"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  size="small"
                />
              </Grid>
              <Grid item xs={12} sm={6} md={2}>
                <FormControl fullWidth size="small">
                  <InputLabel>Statut</InputLabel>
                  <Select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    label="Statut"
                  >
                    <MenuItem value="">Tous</MenuItem>
                    <MenuItem value="EN_ATTENTE">En attente</MenuItem>
                    <MenuItem value="EN_PREPARATION">En préparation</MenuItem>
                    <MenuItem value="PRETE">Prête</MenuItem>
                    <MenuItem value="TERMINEE">Terminée</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6} md={2}>
                <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={fr}>
                  <DatePicker
                    label="Date de début"
                    value={dateFrom}
                    onChange={setDateFrom}
                    slotProps={{ textField: { size: 'small', fullWidth: true } }}
                  />
                </LocalizationProvider>
              </Grid>
              <Grid item xs={12} sm={6} md={2}>
                <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={fr}>
                  <DatePicker
                    label="Date de fin"
                    value={dateTo}
                    onChange={setDateTo}
                    slotProps={{ textField: { size: 'small', fullWidth: true } }}
                  />
                </LocalizationProvider>
              </Grid>
              <Grid item xs={12} sm={6} md={2}>
                <FormControl fullWidth size="small">
                  <InputLabel>Trier par</InputLabel>
                  <Select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    label="Trier par"
                  >
                    <MenuItem value="createdAt">Date</MenuItem>
                    <MenuItem value="prixTotal">Prix</MenuItem>
                    <MenuItem value="user">Client</MenuItem>
                    <MenuItem value="statut">Statut</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6} md={1}>
                <Button
                  variant="outlined"
                  onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                  size="small"
                  fullWidth
                >
                  {sortOrder === 'asc' ? '↑' : '↓'}
                </Button>
              </Grid>
              <Grid item xs={12}>
                <Button
                  variant="contained"
                  onClick={clearFilters}
                  sx={{ borderRadius: 2, textTransform: 'none' }}
                >
                  🗑️ Effacer les filtres
                </Button>
              </Grid>
            </Grid>
          </Paper>
        </Slide>

        {/* Liste des commandes */}
        <Grid container spacing={3}>
          {filteredOrders.map(order => (
            <Grid item xs={12} md={6} key={order.id}>
              <Card elevation={4} sx={{ borderRadius: 3, mb: 2 }}>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                    <Typography variant="h6">Commande #{order.id}</Typography>
                    <Chip label={order.statut} color={getStatusColor(order.statut)} sx={{ fontWeight: 600 }} />
                  </Box>
                  <Typography variant="body2" color="text.secondary" mb={1}>
                    Passée le {new Date(order.createdAt).toLocaleString('fr-FR')}
                  </Typography>
                  <Box mb={2}>
                    {order.items.map((item, idx) => (
                      <Box key={idx} display="flex" alignItems="center" mb={1}>
                        <LocalPizzaIcon color="primary" sx={{ mr: 1 }} />
                        <Box>
                          <Typography variant="subtitle1" fontWeight={500}>{item.menuItem.nom}</Typography>
                          <Typography variant="caption" color="text.secondary">Quantité : {item.quantite}</Typography>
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
                    ))}
                  </Box>
                  <Typography variant="subtitle2" fontWeight={600} mb={1}>
                    Total : {order.prixTotal.toLocaleString('fr-MA', { style: 'currency', currency: 'MAD' })}
                        </Typography>
                  <Button variant="outlined" color="primary" onClick={() => handleReorder(order)}>
                    Recommander
                  </Button>
                  <Button
                    variant="contained"
                    color="success"
                    sx={{ ml: 2 }}
                    onClick={() => navigate(`/order/${order.id}/tracking`)}
                  >
                    Suivre ma commande
                  </Button>
                </CardContent>
              </Card>
            </Grid>
                ))}
        </Grid>
      </Box>
    </Fade>
  );
};

export default OrdersHistoryPage; 