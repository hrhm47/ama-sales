import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import SalesDashboard from './pages/SalesDashboard';
import FulfillmentDashboard from './pages/FulfillmentDashboard';
import SupervisorDashboard from './pages/SupervisorDashboard';
import { LayoutDashboard, ShoppingCart, CheckSquare, LogOut, Package } from 'lucide-react';
import clsx from 'clsx';

const SidebarItem = ({ icon: Icon, label, active, onClick }) => (
  <div 
    onClick={onClick}
    className={clsx(
      "flex items-center space-x-3 px-4 py-3 rounded-lg cursor-pointer transition-colors",
      active ? "bg-blue-50 text-blue-600" : "text-gray-600 hover:bg-gray-50"
    )}
  >
    <Icon size={20} />
    <span className="font-medium">{label}</span>
  </div>
);

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { userRole } = useAuth();
  if (!userRole) return <Navigate to="/login" />;
  if (allowedRoles && !allowedRoles.includes(userRole)) return <Navigate to="/login" />;
  return children;
};

const DashboardLayout = ({ children }) => {
  const { userRole, logout } = useAuth();
  const location = useLocation();

  const getTitle = () => {
    switch(userRole) {
      case 'Sales': return 'Sales Portal';
      case 'Fulfillment': return 'Fulfillment Center';
      case 'Supervisor': return 'Supervisor Overview';
      default: return 'Dashboard';
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-6 border-b border-gray-100 flex items-center space-x-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">
            O
          </div>
          <span className="text-xl font-bold text-gray-800">OrderSys</span>
        </div>
        
        <div className="flex-1 p-4 space-y-2">
          <div className="px-4 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
            Menu
          </div>
          {userRole === 'Sales' && (
             <SidebarItem 
               icon={ShoppingCart} 
               label="New Order" 
               active={true} 
             />
          )}
          {userRole === 'Fulfillment' && (
             <SidebarItem 
               icon={Package} 
               label="Inventory Check" 
               active={true} 
             />
          )}
          {userRole === 'Supervisor' && (
             <SidebarItem 
               icon={CheckSquare} 
               label="Approvals" 
               active={true} 
             />
          )}
        </div>

        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center space-x-3 px-4 py-3 mb-2">
            <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-sm font-medium text-gray-600">
              {userRole ? userRole[0] : 'U'}
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">{userRole}</p>
              <p className="text-xs text-gray-500">Active</p>
            </div>
          </div>
          <button 
            onClick={logout}
            className="w-full flex items-center space-x-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <header className="bg-white border-b border-gray-200 px-8 py-4">
          <h1 className="text-2xl font-bold text-gray-800">{getTitle()}</h1>
        </header>
        <main className="p-8">
          {children}
        </main>
      </div>
    </div>
  );
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        <Route path="/sales" element={
          <ProtectedRoute allowedRoles={['Sales']}>
            <DashboardLayout>
              <SalesDashboard />
            </DashboardLayout>
          </ProtectedRoute>
        } />

        <Route path="/fulfillment" element={
          <ProtectedRoute allowedRoles={['Fulfillment']}>
            <DashboardLayout>
              <FulfillmentDashboard />
            </DashboardLayout>
          </ProtectedRoute>
        } />

        <Route path="/supervisor" element={
          <ProtectedRoute allowedRoles={['Supervisor']}>
            <DashboardLayout>
              <SupervisorDashboard />
            </DashboardLayout>
          </ProtectedRoute>
        } />

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
