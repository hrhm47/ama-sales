import React, { useEffect, useState } from 'react';
import api from '../api';
import { Package, CheckCircle, ArrowRight, Clock, Box, AlertTriangle, Loader2 } from 'lucide-react';
import clsx from 'clsx';
import { useAuth } from '../context/AuthContext';

const FulfillmentDashboard = () => {
  const { userRole } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  
  // Checking State
  const [checking, setChecking] = useState(false);
  const [itemStatuses, setItemStatuses] = useState({}); // { sku: 'pending' | 'ok' | 'issue' }
  const [tab, setTab] = useState('queue'); // 'queue' | 'history'

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      const res = await api.get('/tickets'); // Fetch all
      const data = Array.isArray(res.data) ? res.data : [];
      setTickets(data);
    } catch (error) {
      console.error('Failed to fetch tickets', error);
      setTickets([]);
    }
  };

  const queueTickets = tickets.filter(t => t.status === 'NEW');
  const historyTickets = tickets.filter(t => t.status !== 'NEW').sort((a,b) => new Date(b.created_at) - new Date(a.created_at));
  
  const displayTickets = tab === 'queue' ? queueTickets : historyTickets;

  const handleSelectTicket = (ticket) => {
    setSelectedTicket(ticket);
    setChecking(false);
    setItemStatuses({});
  };

  const startInventoryCheck = async () => {
    if (!selectedTicket) return;
    setChecking(true);
    
    const items = selectedTicket.items || [];
    const newStatuses = {};

    // Simulate checking items one by one
    for (const item of items) {
       // 800ms delay per item
       await new Promise(r => setTimeout(r, 800));
       
       // 90% chance of OK
       const isOk = Math.random() < 0.9;
       newStatuses[item.sku] = isOk ? 'ok' : 'issue';
       setItemStatuses(prev => ({ ...prev, [item.sku]: isOk ? 'ok' : 'issue' }));
    }
    
    setChecking(false);
  };

  const handleReserve = async () => {
    if (!selectedTicket) return;
    try {
      await api.put(`/tickets/${selectedTicket.id}/status`, { 
        status: 'PENDING_REVIEW',
        role: userRole || 'Fulfillment'
      });
      // Refresh list to move item from Queue to History
      fetchTickets();
      setSelectedTicket(null);
      setItemStatuses({});
    } catch (error) {
      console.error('Failed to reserve', error);
    }
  };

  const allChecked = selectedTicket && (selectedTicket.items || []).every(item => itemStatuses[item.sku]);
  const hasIssues = Object.values(itemStatuses).includes('issue');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[calc(100vh-140px)]">
      {/* Column 1: Ticket List (Kanban Style) */}
      <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 flex flex-col">
        {/* Toggle Header */}
        <div className="flex p-1 bg-slate-200 rounded-lg mb-4">
          <button 
            onClick={() => setTab('queue')}
            className={clsx(
              "flex-1 py-1.5 text-xs font-bold rounded-md transition-all flex items-center justify-center gap-2",
              tab === 'queue' ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-700"
            )}
          >
            Queue <span className="bg-blue-100 text-blue-600 px-1.5 rounded-full">{queueTickets.length}</span>
          </button>
          <button 
            onClick={() => setTab('history')}
            className={clsx(
              "flex-1 py-1.5 text-xs font-bold rounded-md transition-all flex items-center justify-center gap-2",
              tab === 'history' ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-700"
            )}
          >
            History <span className="bg-slate-300 text-slate-600 px-1.5 rounded-full">{historyTickets.length}</span>
          </button>
        </div>
        
        <div className="overflow-y-auto space-y-3 flex-1 pr-1">
          {displayTickets.length === 0 ? (
            <div className="text-center p-8 text-slate-400 border-2 border-dashed border-slate-200 rounded-xl">
              <Package size={24} className="mx-auto mb-2 opacity-50" />
              <p className="text-sm">No {tab} items</p>
            </div>
          ) : (
             displayTickets.map(ticket => (
              <div 
                key={ticket.id}
                onClick={() => handleSelectTicket(ticket)}
                className={clsx(
                  "p-4 rounded-xl border cursor-pointer hover:shadow-md transition-all bg-white relative",
                  selectedTicket?.id === ticket.id 
                    ? "border-blue-500 ring-2 ring-blue-100 shadow-md" 
                    : "border-slate-200 shadow-sm"
                )}
              >
                <div className="flex justify-between items-start mb-2">
                   <span className="font-bold text-slate-800">#{ticket.id}</span>
                   <span className={clsx(
                      "text-[10px] font-bold px-1.5 py-0.5 rounded uppercase",
                      ticket.status === 'NEW' ? (ticket.priority === 'RUSH' ? "bg-red-100 text-red-700" : "bg-blue-100 text-blue-700") :
                      ticket.status === 'PENDING_REVIEW' ? "bg-purple-100 text-purple-700" :
                      "bg-green-100 text-green-700"
                    )}>
                      {ticket.status === 'NEW' ? ticket.priority : ticket.status.replace('_', ' ')}
                   </span>
                </div>
                <p className="text-sm font-medium text-slate-600 truncate">{ticket.customer_name}</p>
                <div className="flex items-center gap-2 mt-3 text-xs text-slate-400">
                   <Box size={12} /> {(ticket.items || []).length} items
                   <span className="mx-1">•</span>
                   <Clock size={12} /> {new Date(ticket.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Column 2 & 3: Workspace */}
      <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 p-8 flex flex-col">
        {!selectedTicket ? (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-300">
            <Package size={64} className="mb-4 opacity-20" />
            <p className="font-medium text-lg">Select a ticket to begin processing</p>
          </div>
        ) : (
          <div className="animate-fade-in h-full flex flex-col">
            {/* Header */}
            <div className="flex justify-between items-start border-b border-slate-100 pb-6 mb-6">
               <div>
                 <h2 className="text-2xl font-bold text-slate-800 mb-1">Order #{selectedTicket.id}</h2>
                 <p className="text-slate-500">{selectedTicket.customer_name}</p>
               </div>
               <div className="text-right">
                 <p className="text-sm text-slate-400 uppercase font-bold tracking-wider">Total Weight</p>
                 <p className="text-xl font-mono font-bold text-slate-800">{selectedTicket.total_weight} lbs</p>
               </div>
            </div>

            {/* Item Checklist */}
            <div className="flex-1 overflow-y-auto mb-6">
              <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
                <Box size={18} /> Pick List & Inventory Check
              </h3>
              
              <div className="space-y-3">
                {(selectedTicket.items || []).map((item, idx) => {
                   const status = itemStatuses[item.sku];
                   return (
                     <div key={idx} className={clsx(
                       "flex items-center gap-4 p-4 rounded-xl border transition-all",
                       status === 'ok' ? "bg-green-50/50 border-green-200" :
                       status === 'issue' ? "bg-red-50/50 border-red-200" :
                       "bg-slate-50 border-slate-100"
                     )}>
                       <div className="w-16 h-16 bg-white rounded-lg border border-slate-200 overflow-hidden flex-shrink-0">
                         <img src={item.image} className="w-full h-full object-cover" />
                       </div>
                       
                       <div className="flex-1">
                         <div className="flex justify-between mb-1">
                            <span className="font-bold text-slate-800">{item.name}</span>
                            <span className="font-mono text-slate-600 bg-white px-2 rounded border border-slate-200">x{item.qty}</span>
                         </div>
                         <span className="text-xs text-slate-400 font-mono">{item.sku}</span>
                       </div>

                       <div className="w-32 flex justify-end">
                          {status === 'ok' && (
                            <span className="flex items-center gap-1 text-green-600 font-bold text-sm animate-fade-in"><CheckCircle size={16} /> Verified</span>
                          )}
                          {status === 'issue' && (
                            <span className="flex items-center gap-1 text-red-600 font-bold text-sm animate-fade-in"><AlertTriangle size={16} /> Flagged</span>
                          )}
                          {!status && checking && !itemStatuses[item.sku] && (
                             <span className="text-blue-500 flex items-center gap-2 text-sm"><Loader2 className="animate-spin" size={14} /> Checking...</span>
                          )}
                          {!status && !checking && (
                             <span className="text-slate-300 text-sm">Pending</span>
                          )}
                       </div>
                     </div>
                   );
                })}
              </div>
            </div>

            {/* Actions */}
            <div className="border-t border-slate-100 pt-6">
               {!Object.keys(itemStatuses).length ? (
                 <button 
                  onClick={startInventoryCheck}
                  disabled={checking}
                  className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-200 transition-all flex items-center justify-center gap-2"
                 >
                   {checking ? <Loader2 className="animate-spin" /> : "Start Inventory Scan"}
                 </button>
               ) : (
                 <div className="flex items-center justify-between gap-4">
                    <div className="text-sm text-slate-500">
                       {allChecked 
                         ? hasIssues ? "Scan complete. Issues found." : "All items verified in stock." 
                         : "Scanning in progress..."}
                    </div>
                    {allChecked && (
                      <button 
                        onClick={handleReserve}
                        className={clsx(
                          "px-8 py-3 rounded-xl font-bold text-white shadow-md transition-all flex items-center gap-2",
                          hasIssues ? "bg-amber-500 hover:bg-amber-600" : "bg-green-600 hover:bg-green-700"
                        )}
                      >
                        {hasIssues ? "Reserve Available & Flag Issues" : "Reserve & Send to Supervisor"}
                        <ArrowRight size={20} />
                      </button>
                    )}
                 </div>
               )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FulfillmentDashboard;
