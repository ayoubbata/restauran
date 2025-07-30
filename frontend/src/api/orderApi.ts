const API_URL = '/api/orders';

export async function createOrder(order: any) {
  const token = localStorage.getItem('token');
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    },
    body: JSON.stringify(order),
  });
  if (!res.ok) throw new Error('Erreur lors de la création de la commande');
  return res.json();
}

export async function getOrderStatus(orderId: number) {
  const token = localStorage.getItem('token');
  const res = await fetch(`${API_URL}/${orderId}/status`, {
    headers: token ? { 'Authorization': `Bearer ${token}` } : {},
  });
  if (!res.ok) throw new Error('Erreur lors de la récupération du statut');
  return res.json();
}

export async function getOrdersHistory() {
  const token = localStorage.getItem('token');
  const res = await fetch(API_URL, {
    headers: token ? { 'Authorization': `Bearer ${token}` } : {},
  });
  if (!res.ok) throw new Error('Erreur lors de la récupération de l\'historique');
  return res.json();
}

export async function reorderOrder(orderId: number) {
  const token = localStorage.getItem('token');
  const res = await fetch(`${API_URL}/${orderId}/reorder`, {
    method: 'POST',
    headers: token ? { 'Authorization': `Bearer ${token}` } : {},
  });
  if (!res.ok) throw new Error('Erreur lors de la recommandation');
  return res.json();
}

export async function getAllOrders() {
  const token = localStorage.getItem('token');
  const res = await fetch(`${API_URL}/all`, {
    headers: token ? { 'Authorization': `Bearer ${token}` } : {},
  });
  if (!res.ok) throw new Error('Erreur lors de la récupération des commandes');
  return res.json();
} 