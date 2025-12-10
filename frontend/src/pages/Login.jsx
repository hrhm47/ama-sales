import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShoppingBag, Truck, ShieldCheck, ArrowRight } from 'lucide-react';

const RoleCard = ({ title, icon: Icon, description, color, onClick }) => (
  <button 
    onClick={onClick}
    className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md hover:border-blue-300 transition-all text-left w-full group"
  >
    <div className={`w-12 h-12 rounded-lg ${color} flex items-center justify-center mb-4`}>
      <Icon className="text-white" size={24} />
    </div>
    <h3 className="text-lg font-bold text-gray-900 mb-1">{title}</h3>
    <p className="text-sm text-gray-500 mb-4">{description}</p>
    <div className="flex items-center text-sm font-medium text-blue-600 group-hover:translate-x-1 transition-transform">
      <span>Continue</span>
      <ArrowRight size={16} className="ml-1" />
    </div>
  </button>
);

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = (role, path) => {
    login(role);
    navigate(path);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-xl bg-blue-600 text-white mb-4 shadow-lg shadow-blue-200">
            <span className="text-3xl font-bold">O</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome to OrderSys</h1>
          <p className="text-gray-500">Select your role to view the demo experience</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <RoleCard 
            title="Sales Agent" 
            description="Create new orders and manage customer requests."
            icon={ShoppingBag}
            color="bg-blue-500"
            onClick={() => handleLogin('Sales', '/sales')}
          />
          <RoleCard 
            title="Fulfillment" 
            description="Check inventory and process stock allocations."
            icon={Truck}
            color="bg-orange-500"
            onClick={() => handleLogin('Fulfillment', '/fulfillment')}
          />
          <RoleCard 
            title="Supervisor" 
            description="Review and approve processed orders."
            icon={ShieldCheck}
            color="bg-purple-600"
            onClick={() => handleLogin('Supervisor', '/supervisor')}
          />
        </div>
        
        <div className="mt-12 text-center">
          <p className="text-xs text-gray-400">Order Management System Demo v1.0</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
