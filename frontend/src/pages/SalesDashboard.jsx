import React, { useState, useEffect } from 'react';
import api from '../api';
import { Plus, Minus, ShoppingCart, Trash2, CheckCircle, Package, Eye, Loader2 } from 'lucide-react';
import clsx from 'clsx';
import { useAuth } from '../context/AuthContext';
import TicketDetailModal from '../components/TicketDetailModal';

const PRODUCTS = [
  { id: 1, name: 'Custom Car Sofa', sku: 'AUTO-SOFA-01', image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&q=80' },
  { id: 2, name: 'RV Queen Bed', sku: 'RV-BED-QN', image: 'https://images.unsplash.com/photo-1505693416388-b034680c5006?w=400&q=80' },
  { id: 3, name: 'Dashboard Organizer', sku: 'DASH-ORG-05', image: 'https://images.unsplash.com/photo-1583224376023-1d069b764c4c?w=400&q=80' },
  { id: 4, name: 'Heavy Duty Tires', sku: 'TIRE-HD-X', image: 'https://images.unsplash.com/photo-1578844251758-2f71da64522f?w=400&q=80' },
  { id: 5, name: 'Roof Vent Fan', sku: 'RV-VENT-12V', image: 'https://images.unsplash.com/photo-1535581652167-3d6b98c5f675?w=400&q=80' },
  { id: 6, name: 'Solar Panel 100W', sku: 'SOLAR-100W', image: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=400&q=80' },
  { id: 7, name: 'LED Light Strip', sku: 'LED-RGB-5M', image: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=400&q=80' },
  { id: 8, name: 'Water Pump 12V', sku: 'PUMP-12V-MAX', image: 'https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=400&q=80' }, // Industrial generic
];

const SalesDashboard = () => {
  const { userRole } = useAuth();
  const [cart, setCart] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [viewTicket, setViewTicket] = useState(null);
  const [customerName, setCustomerName] = useState('');
  const [priority, setPriority] = useState('Standard');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetchMyTickets();
  }, []);

  const fetchMyTickets = async () => {
    try {
      const res = await api.get('/tickets'); 
      setTickets(res.data.slice(0, 5));
    } catch (error) {
      console.error('Failed to fetch tickets');
    }
  };

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, qty: item.qty + 1 } : item);
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const removeFromCart = (productId) => {
    setCart(prev => prev.filter(item => item.id !== productId));
  };

  const updateQty = (productId, delta) => {
    setCart(prev => prev.map(item => {
      if (item.id === productId) {
        return { ...item, qty: Math.max(1, item.qty + delta) };
      }
      return item;
    }));
  };

  const handleSubmit = async () => {
    if (cart.length === 0 || !customerName) return;

    setLoading(true);
    setSuccess(false);
    
    try {
      await api.post('/tickets', {
        customer_name: customerName,
        items: cart,
        priority: priority,
        created_by: userRole || 'Sales'
      });
      setSuccess(true);
      fetchMyTickets();
      setCart([]);
      setCustomerName('');
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error('Error creating ticket:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Product Catalog */}
      <div className="lg:col-span-2 space-y-6">
        <div className="flex items-center justify-between">
           <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
             <Package className="text-blue-600" /> Catalog
           </h2>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {PRODUCTS.map(product => (
            <div key={product.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden group hover:shadow-md transition-all">
              <div className="aspect-[4/3] overflow-hidden bg-slate-100 relative">
                <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <button 
                   onClick={() => addToCart(product)}
                   className="absolute bottom-2 right-2 bg-white/90 backdrop-blur text-blue-600 p-1.5 rounded-full shadow-lg hover:bg-blue-600 hover:text-white transition-all transform active:scale-95"
                >
                  <Plus size={16} />
                </button>
              </div>
              <div className="p-3">
                <h3 className="font-bold text-slate-800 text-sm truncate">{product.name}</h3>
                <p className="text-xs text-slate-500 mb-2 truncate">{product.sku}</p>
                <button 
                  onClick={() => addToCart(product)}
                  className="w-full py-1.5 text-xs rounded-lg border border-blue-200 text-blue-600 font-medium hover:bg-blue-50 transition-colors"
                >
                  Add
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cart & History */}
      <div className="space-y-8">
        {/* Cart Panel */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 sticky top-6">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <ShoppingCart size={20} /> Current Order
          </h3>

          {cart.length === 0 ? (
            <div className="text-center py-12 text-slate-400 border-2 border-dashed border-slate-100 rounded-xl bg-slate-50">
              <p>Your cart is empty</p>
              <p className="text-xs mt-1">Select items from catalog</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                {cart.map(item => (
                  <div key={item.id} className="flex gap-3 items-center bg-slate-50 p-2 rounded-lg border border-slate-100">
                     <img src={item.image} className="w-10 h-10 rounded object-cover bg-white" />
                     <div className="flex-1 min-w-0">
                       <p className="font-medium text-sm text-slate-800 truncate">{item.name}</p>
                       <p className="text-xs text-slate-500">{item.sku}</p>
                     </div>
                     <div className="flex items-center gap-2 bg-white rounded px-1 border border-slate-200">
                       <button onClick={() => updateQty(item.id, -1)} className="p-1 text-slate-400 hover:text-blue-600"><Minus size={12}/></button>
                       <span className="text-xs font-bold w-4 text-center">{item.qty}</span>
                       <button onClick={() => updateQty(item.id, 1)} className="p-1 text-slate-400 hover:text-blue-600"><Plus size={12}/></button>
                     </div>
                     <button onClick={() => removeFromCart(item.id)} className="p-1.5 text-red-400 hover:bg-red-50 rounded"><Trash2 size={16}/></button>
                  </div>
                ))}
              </div>
              
              <div className="border-t border-slate-100 pt-4 space-y-4">
                <div>
                   <label className="text-xs font-bold text-slate-500 uppercase">Customer</label>
                   <input 
                     value={customerName}
                     onChange={(e) => setCustomerName(e.target.value)}
                     className="w-full mt-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                     placeholder="Customer Name"
                   />
                </div>
                <div>
                   <label className="text-xs font-bold text-slate-500 uppercase">Priority</label>
                   <select
                     value={priority}
                     onChange={(e) => setPriority(e.target.value)}
                     className="w-full mt-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                   >
                     <option value="Standard">Standard</option>
                     <option value="RUSH">RUSH</option>
                   </select>
                </div>
                
                <button 
                  onClick={handleSubmit}
                  disabled={loading || !customerName}
                  className={clsx(
                    "w-full py-3 rounded-lg font-bold text-white shadow-md transition-all flex items-center justify-center gap-2",
                    loading ? "bg-slate-300" : "bg-blue-600 hover:bg-blue-700 hover:shadow-lg active:translate-y-0.5"
                  )}
                >
                  {loading && <Loader2 className="animate-spin" size={18} />}
                  {success ? "Order Sent!" : "Submit Order"}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Recent List */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
           <h3 className="font-bold text-slate-700 mb-4">Recent Orders</h3>
           <div className="space-y-3">
             {tickets.map(ticket => (
               <div key={ticket.id} className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:bg-slate-50 transition-colors group">
                 <div>
                   <div className="flex items-center gap-2">
                     <span className="font-bold text-slate-800">#{ticket.id}</span>
                     <span className="text-xs text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">{ticket.status}</span>
                   </div>
                   <p className="text-xs text-slate-500 mt-0.5">{(ticket.items || []).length} items • {ticket.customer_name}</p>
                 </div>
                 <button onClick={() => setViewTicket(ticket)} className="text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity p-2 hover:bg-blue-50 rounded-full">
                   <Eye size={18} />
                 </button>
               </div>
             ))}
           </div>
        </div>
      </div>
      
       {/* View Modal */}
       {viewTicket && (
        <TicketDetailModal 
          ticket={viewTicket} 
          onClose={() => setViewTicket(null)}
        />
      )}
    </div>
  );
};

export default SalesDashboard;
