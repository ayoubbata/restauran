import React, { useState } from 'react';
import { Box, Typography, Button } from '@mui/material';
import MenuClient from './MenuClient';
import AdvancedMenuModal from '../components/AdvancedMenuModal';
import { createMenuItem, updateMenuItem, deleteMenuItem } from '../api/menuApi';
import { useAppSelector } from '../store/hooks';

const AdminMenusPage: React.FC = () => {
	const [open, setOpen] = useState(false);
  const token = useAppSelector(state => state.auth.token) || '';

	const handleAdd = async (data: any) => {
		try {
      const apiData = {
        nom: data.nom,
        description: data.description,
        prix: data.categories && data.categories.length > 0 ? data.categories[0].prix : 0,
        imageUrl: data.image,
        type: data.type,
        disponible: data.disponible,
				category: { id: 1 },
			};
			const created = await createMenuItem(apiData, token);
			const existingStr = localStorage.getItem('menuItems');
			const existing = existingStr ? JSON.parse(existingStr) : [];
			const localRecord = {
				id: created.id,
				nom: created.nom,
				description: created.description,
        type: data.type,
				image: created.imageUrl || data.image,
        categories: data.categories,
				supplements: data.supplements || [],
				disponible: created.disponible,
				source: 'api',
			};
			const merged = [...existing.filter((it: any) => it.id !== localRecord.id), localRecord];
			localStorage.setItem('menuItems', JSON.stringify(merged));
			try { window.dispatchEvent(new Event('menuItemsUpdated')); } catch {}
			setOpen(false);
			// Naviguer vers la page client pour voir le nouveau plat immédiatement
			window.location.href = '/menu';
    } catch (e) {
			console.error('Erreur ajout menu:', e);
			setOpen(false);
		}
	};

	return (
		<Box mt={10} mx="auto" maxWidth={1200}>
			<Typography variant="h4" mb={4} textAlign="center">
				Gestion des menus
			</Typography>
			<Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mb: 2 }}>
				<Button variant="contained" onClick={() => setOpen(true)}>Ajouter un nouveau menu</Button>
				<Button variant="outlined" color="secondary" onClick={() => { localStorage.removeItem('deletedNames'); window.location.reload(); }}>
					Restaurer plats masqués
				</Button>
			</Box>
			<Typography variant="body2" color="text.secondary" textAlign="center" mb={2}>
				Vue identique à la page client
			</Typography>
			<MenuClient
				adminManage
				onEdit={(item: any) => {
					sessionStorage.setItem('admin_edit_item', JSON.stringify(item));
					setOpen(true);
				}}
				onDelete={async (idOrName: number | string, item?: any) => {
					if (!window.confirm('Supprimer ce plat ?')) return;
					try {
						const existingStr = localStorage.getItem('menuItems');
						const existing = existingStr ? JSON.parse(existingStr) : [];
						let nameLower = '';
						if (typeof idOrName === 'number') {
							await deleteMenuItem(Number(idOrName), token);
							const matched = existing.find((it: any) => it.id === Number(idOrName));
							nameLower = String(item?.nom || matched?.nom || '').toLowerCase();
							const remaining = existing.filter((it: any) => it.id !== Number(idOrName));
							localStorage.setItem('menuItems', JSON.stringify(remaining));
						} else {
							nameLower = String(idOrName).toLowerCase();
						}
						const deletedNamesStr = localStorage.getItem('deletedNames');
						const deletedNames = deletedNamesStr ? JSON.parse(deletedNamesStr) : [];
						// Masquer par nom pour disparition immédiate, même si l'API échoue
						if (nameLower && !deletedNames.includes(nameLower)) {
							localStorage.setItem('deletedNames', JSON.stringify([...deletedNames, nameLower]));
						}
						window.location.reload();
					} catch (e) {
						console.error('Erreur suppression menu:', e);
					}
				}}
			/>
			<AdvancedMenuModal
				open={open}
				onClose={() => {
					setOpen(false);
					sessionStorage.removeItem('admin_edit_item');
				}}
				onSubmit={async (data: any) => {
					const editRaw = sessionStorage.getItem('admin_edit_item');
					if (!editRaw) return handleAdd(data);
					try {
						const editing = JSON.parse(editRaw);
      const apiData = {
        nom: data.nom,
        description: data.description,
        prix: data.categories && data.categories.length > 0 ? data.categories[0].prix : 0,
        imageUrl: data.image,
        type: data.type,
        disponible: data.disponible,
							category: { id: 1 },
						};
						if (editing.id) {
							await updateMenuItem(Number(editing.id), apiData, token);
						} else {
							const created = await createMenuItem(apiData, token);
							const existingStr2 = localStorage.getItem('menuItems');
							const existing2 = existingStr2 ? JSON.parse(existingStr2) : [];
							existing2.push({ id: created.id, nom: created.nom, description: created.description, type: data.type, image: created.imageUrl || data.image, categories: data.categories, supplements: data.supplements || [], disponible: created.disponible, source: 'api' });
							localStorage.setItem('menuItems', JSON.stringify(existing2));
							// Ne pas masquer par nom automatiquement ici; l'affichage fusionné remplacera la version statique
						}
						const existingStr = localStorage.getItem('menuItems');
						const existing = existingStr ? JSON.parse(existingStr) : [];
						const localRecord = {
							id: Number(editing.id),
							nom: data.nom,
							description: data.description,
							type: data.type,
							image: data.image,
							categories: data.categories,
							supplements: data.supplements || [],
							disponible: data.disponible,
							source: 'api',
						};
						const merged = [...existing.filter((it: any) => it.id !== localRecord.id), localRecord];
						localStorage.setItem('menuItems', JSON.stringify(merged));
						setOpen(false);
						sessionStorage.removeItem('admin_edit_item');
						window.location.reload();
    } catch (e) {
						console.error('Erreur modification menu:', e);
						setOpen(false);
					}
				}}
				initialValue={(() => {
					const editRaw = sessionStorage.getItem('admin_edit_item');
					if (!editRaw) return undefined;
					try {
						const editing = JSON.parse(editRaw);
						// Normaliser catégories
						let categories: any[] = [];
						if (Array.isArray(editing.categories) && editing.categories.length > 0) {
							categories = editing.categories.map((c: any) => ({ nom: c.nom || c.name, prix: c.prix ?? c.price }));
						} else if (editing.prix && typeof editing.prix === 'object') {
							categories = Object.entries(editing.prix)
								.filter(([, v]: any) => typeof v === 'number')
								.map(([k, v]: any) => ({ nom: k, prix: v }));
						} else if (typeof editing.prix === 'number') {
							categories = [{ nom: 'Standard', prix: editing.prix }];
						}
						// Normaliser suppléments
						let supplements: any[] = [];
						if (Array.isArray(editing.supplements)) {
							supplements = editing.supplements.map((s: any) => ({ nom: s.nom || s.name, prix: s.prix ?? s.price, image: s.image }));
						}
						return {
							nom: editing.nom,
							description: editing.description,
							type: editing.type,
							image: editing.image || editing.imageUrl,
							categories,
							supplements,
							disponible: editing.disponible !== false,
						};
					} catch {
						return undefined;
					}
				})()}
      />
    </Box>
  );
};

export default AdminMenusPage; 
