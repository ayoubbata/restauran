import React from 'react';
import { Button } from '@mui/material';
import { useAppDispatch } from '../store/hooks';
import { logout } from '../store/authSlice';
import { useNavigate } from 'react-router-dom';

const LogoutButton: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };
  return (
    <Button color="secondary" variant="outlined" onClick={handleLogout} sx={{ ml: 2 }}>
      Déconnexion
    </Button>
  );
};

export default LogoutButton; 