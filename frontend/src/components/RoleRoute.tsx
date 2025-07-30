import React from 'react';
import { useAppSelector } from '../store/hooks';
import { Navigate } from 'react-router-dom';

interface Props {
  allowedRoles: string[];
  children: React.ReactNode;
}

const RoleRoute: React.FC<Props> = ({ allowedRoles, children }) => {
  const { user } = useAppSelector(state => state.auth);
  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to="/menu" replace />;
  }
  return <>{children}</>;
};

export default RoleRoute; 