import React, { useEffect, useState } from 'react';
import { Box, Typography, Table, TableHead, TableRow, TableCell, TableBody, Select, MenuItem, Paper } from '@mui/material';
import axios from 'axios';
import { useAppSelector } from '../store/hooks';

interface User {
  id: number;
  nom: string;
  email: string;
  role: string;
}

const ROLES = ['ADMIN', 'CUISINE', 'LIVREUR', 'CLIENT'];

const AdminUsersPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const { token } = useAppSelector(state => state.auth);

  useEffect(() => {
    if (!token) return;
    axios.get('http://localhost:8080/api/admin/users', {
      headers: { Authorization: `Bearer ${token}` },
    }).then(res => setUsers(res.data));
  }, [token]);

  const handleRoleChange = async (id: number, newRole: string) => {
    if (!token) return;
    await axios.put(`http://localhost:8080/api/admin/users/${id}/role`, { role: newRole }, {
      headers: { Authorization: `Bearer ${token}` },
    });
    setUsers(users => users.map(u => u.id === id ? { ...u, role: newRole } : u));
  };

  return (
    <Box mt={8} mx="auto" maxWidth={800}>
      <Typography variant="h4" mb={4} textAlign="center">Gestion des utilisateurs</Typography>
      <Paper>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Nom</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Rôle</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map(user => (
              <TableRow key={user.id}>
                <TableCell>{user.nom}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>
                  <Select
                    value={user.role}
                    onChange={e => handleRoleChange(user.id, e.target.value as string)}
                  >
                    {ROLES.map(role => (
                      <MenuItem key={role} value={role}>{role}</MenuItem>
                    ))}
                  </Select>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </Box>
  );
};

export default AdminUsersPage; 