const API_URL = '/api/user/addresses';

export async function getAddresses() {
  const token = localStorage.getItem('token');
  const res = await fetch(API_URL, {
    headers: token ? { 'Authorization': `Bearer ${token}` } : {},
    credentials: 'include',
  });
  if (!res.ok) throw new Error('Erreur lors de la récupération des adresses');
  return res.json();
}

export async function addAddress(address: any) {
  const token = localStorage.getItem('token');
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    },
    credentials: 'include',
    body: JSON.stringify(address),
  });
  if (!res.ok) throw new Error('Erreur lors de l\'ajout de l\'adresse');
  return res.json();
}

export async function deleteAddress(id: number) {
  const token = localStorage.getItem('token');
  const res = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE',
    headers: token ? { 'Authorization': `Bearer ${token}` } : {},
    credentials: 'include',
  });
  if (!res.ok) throw new Error('Erreur lors de la suppression de l\'adresse');
  return res;
} 