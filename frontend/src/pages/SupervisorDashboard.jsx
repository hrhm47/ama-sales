import React, { useEffect, useState } from 'react';
import api from '../api';
import { Check, X, TrendingUp, AlertCircle, ShoppingCart } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import TicketDetailModal from '../components/TicketDetailModal';

const SupervisorDashboard = () => {
  const [tickets, setTickets] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, revenue: 0 });
  const [chartData, setChartData] = useState([]);
  const [filter, setFilter] = useState('PENDING_REVIEW'); // 'PENDING_REVIEW' or 'COMPLETED'
  const [selectedTicket, setSelectedTicket] = useState(null);

  useEffect(() => {
    fetchData();
  }, [filter]);

  const fetchData = async () => {
    try {
      const res = await api.get('/tickets');
      const allTickets = Array.isArray(res.data) ? res.data : [];
      setTickets(allTickets.filter(t => t.status === filter));
      calculateStats(allTickets);
    } catch (error) {
      console.error('Failed to fetch tickets', error);
      setTickets([]);
    }
  };

  const calculateStats = (allTickets) => {
    const total = allTickets.length;
    const pending = allTickets.filter(t => t.status === 'PENDING_REVIEW').length;
    // Simulate revenue: Sum of total quantity across items * $150
    const revenue = allTickets.reduce((acc, t) => {
       const items = Array.isArray(t.items) ? t.items : [];
       const itemCount = items.reduce((sum, i) => sum + i.qty, 0);
       return acc + (itemCount * 150);
    }, 0);

    setStats({ total, pending, revenue });

    // Chart Data: Status Count
    const statusCounts = allTickets.reduce((acc, t) => {
      acc[t.status] = (acc[t.status] || 0) + 1;
      return acc;
    }, {});

    const data = [
      { name: 'NEW', count: statusCounts['NEW'] || 0, color: '#3B82F6' },
      { name: 'PROCESSING', count: statusCounts['PROCESSING'] || 0, color: '#F59E0B' },
      { name: 'PENDING', count: statusCounts['PENDING_REVIEW'] || 0, color: '#8B5CF6' },
      { name: 'COMPLETED', count: statusCounts['COMPLETED'] || 0, color: '#10B981' },
    ];
    setChartData(data);
  };

  const handleUpdateStatus = async (ticket) => {
    try {
      await api.put(`/tickets/${ticket.id}/status`, { 
        status: 'COMPLETED',
        role: 'Supervisor'
      });
      fetchData(); // Refresh all data
      setSelectedTicket(null);
    } catch (error) {
      console.error('Failed to update status', error);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
          <div className="bg-blue-100 p-4 rounded-full text-blue-600">
            <ShoppingCart size={24} />
          </div>
          <div>
            <p className="text-slate-500 text-sm font-medium">Total Orders</p>
            <p className="text-2xl font-bold text-slate-800">{stats.total}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
          <div className="bg-purple-100 p-4 rounded-full text-purple-600">
            <AlertCircle size={24} />
          </div>
          <div>
            <p className="text-slate-500 text-sm font-medium">Pending Approval</p>
            <p className="text-2xl font-bold text-slate-800">{stats.pending}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
          <div className="bg-green-100 p-4 rounded-full text-green-600">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-slate-500 text-sm font-medium">Est. Revenue</p>
            <p className="text-2xl font-bold text-slate-800">${stats.revenue.toLocaleString()}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 lg:col-span-1">
          <h3 className="font-bold text-slate-800 mb-6">Order Status Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10}} />
                <Tooltip 
                  cursor={{fill: 'transparent'}}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]} barSize={30}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Approval List */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 lg:col-span-2 overflow-hidden flex flex-col">
          <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
            <div className="flex items-center gap-4">
               <h3 className="font-bold text-slate-800">
                 {filter === 'PENDING_REVIEW' ? 'Pending Approvals' : 'Completed History'}
               </h3>
               <div className="flex bg-slate-100 p-1 rounded-lg">
                 <button 
                  onClick={() => setFilter('PENDING_REVIEW')}
                  className={`px-3 py-1 text-xs font-bold rounded ${filter === 'PENDING_REVIEW' ? 'bg-white shadow text-slate-800' : 'text-slate-500 hover:text-slate-700'}`}
                 >
                   Pending
                 </button>
                 <button 
                  onClick={() => setFilter('COMPLETED')}
                  className={`px-3 py-1 text-xs font-bold rounded ${filter === 'COMPLETED' ? 'bg-white shadow text-slate-800' : 'text-slate-500 hover:text-slate-700'}`}
                 >
                   History
                 </button>
               </div>
            </div>
            <span className="bg-purple-100 text-purple-700 text-xs font-bold px-3 py-1 rounded-full">
              {tickets.length} Items
            </span>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                <tr>
                  <th className="px-6 py-4 font-semibold">Order ID</th>
                  <th className="px-6 py-4 font-semibold">Customer</th>
                  <th className="px-6 py-4 font-semibold">Summary</th>
                  <th className="px-6 py-4 font-semibold">Priority</th>
                  <th className="px-6 py-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tickets.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-12 text-center text-slate-400">
                      <p>No {filter.toLowerCase().replace('_', ' ')} found.</p>
                    </td>
                  </tr>
                ) : (
                  tickets.map((ticket) => (
                    <tr key={ticket.id} className="hover:bg-slate-50 transition-colors group">
                      <td className="px-6 py-4 font-medium text-slate-900">#{ticket.id}</td>
                      <td className="px-6 py-4 text-slate-600">
                         {ticket.customer_name}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        <span className="font-mono text-xs bg-slate-100 px-2 py-1 rounded">
                          {(ticket.items || []).length} Items
                        </span>
                        <span className="text-xs ml-2 text-slate-400">
                           {ticket.total_weight} lbs
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={
                          ticket.priority === 'RUSH' ? "text-red-600 font-bold text-xs" : "text-slate-600 text-xs"
                        }>
                          {ticket.priority}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => setSelectedTicket(ticket)}
                          className="text-blue-600 hover:text-blue-800 font-medium text-sm hover:underline"
                        >
                          Review
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedTicket && (
        <TicketDetailModal 
          ticket={selectedTicket} 
          onClose={() => setSelectedTicket(null)}
          onAction={handleUpdateStatus}
          actionLabel="Approve Order"
          actionColor="green"
        />
      )}
    </div>
  );
};

export default SupervisorDashboard;
