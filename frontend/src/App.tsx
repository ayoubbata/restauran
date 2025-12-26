import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import MenuPage from './pages/MenuPage';
import DashboardPage from './pages/DashboardPage';
import OrdersHistoryPage from './pages/OrdersHistoryPage';
import PrivateRoute from './components/PrivateRoute';
import KitchenPage from './pages/KitchenPage';
import DeliveryPage from './pages/DeliveryPage';
import RoleRoute from './components/RoleRoute';
import Navigation from './components/Navigation';
import { useWebSocket } from './hooks/useWebSocket';
import { useAppSelector } from './store/hooks';
import HomePage from './pages/HomePage';
import MenuClient from './pages/MenuClient';
import CartPage from './pages/CartPage';
import AdminMenusPage from './pages/AdminMenusPage';
import OrderTrackingPage from './pages/OrderTrackingPage';
import AdminOrdersPage from './pages/AdminOrdersPage';
import OrdersTrackingListPage from './pages/OrdersTrackingListPage';
import DeliveryApprovalPage from './pages/DeliveryApprovalPage';
import DeliveryHistoryPage from './pages/DeliveryHistoryPage';
import { DeliveryProvider } from './contexts/DeliveryContext';
import GlobalDeliveryMap from './components/GlobalDeliveryMap';

const App: React.FC = () => {
  // Initialiser les WebSockets
  useWebSocket();
  const { user } = useAppSelector(state => state.auth);
  const publicUrl = process.env.PUBLIC_URL || '';

  return (
    <DeliveryProvider>
      <div
        style={{
          minHeight: '100vh',
          backgroundImage: `url(${publicUrl}/images/restaurant.jpg)`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          backgroundAttachment: 'fixed',
          position: 'relative',
        }}
      >
        {/* Overlay global pour la lisibilité */}
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(0,0,0,0.25)',
          zIndex: 0,
          pointerEvents: 'none',
        }} />
        <div style={{ position: 'relative', zIndex: 1 }}>
          {user && <Navigation />}
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/menu" element={<PrivateRoute><MenuClient /></PrivateRoute>} />
            <Route path="/dashboard" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
            <Route path="/orders-history" element={<PrivateRoute><OrdersHistoryPage /></PrivateRoute>} />
            <Route path="/orders-tracking" element={<PrivateRoute><OrdersTrackingListPage /></PrivateRoute>} />
            <Route path="/kitchen" element={<RoleRoute allowedRoles={['CUISINE', 'ADMIN']}><KitchenPage /></RoleRoute>} />
            <Route path="/delivery" element={<RoleRoute allowedRoles={['LIVREUR', 'ADMIN']}><DeliveryPage /></RoleRoute>} />
            <Route path="/delivery-approval" element={<RoleRoute allowedRoles={['LIVREUR']}><DeliveryApprovalPage /></RoleRoute>} />
            <Route path="/delivery-history" element={<RoleRoute allowedRoles={['LIVREUR']}><DeliveryHistoryPage /></RoleRoute>} />
            <Route path="/cart" element={<PrivateRoute><CartPage /></PrivateRoute>} />
            <Route path="/admin-menus" element={<RoleRoute allowedRoles={['ADMIN']}><AdminMenusPage /></RoleRoute>} />
            <Route path="/order/:orderId/tracking" element={<PrivateRoute><OrderTrackingPage /></PrivateRoute>} />
                      <Route path="/admin/orders" element={<RoleRoute allowedRoles={['CUISINE', 'ADMIN']}><AdminOrdersPage /></RoleRoute>} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
        <GlobalDeliveryMap />
      </div>
    </div>
  </DeliveryProvider>
  );
};

export default App; 