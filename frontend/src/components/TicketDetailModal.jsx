import React from 'react';
import { X, Clock, User, CheckCircle, AlertCircle, ShoppingCart, Package, ShieldCheck } from 'lucide-react';
import clsx from 'clsx';

const TicketDetailModal = ({ ticket, onClose, onAction, actionLabel, actionColor = 'blue' }) => {
  if (!ticket) return null;

  const history = ticket.history_log ? JSON.parse(ticket.history_log) : [];

  const getRoleIcon = (role) => {
    switch(role) {
      case 'Sales': return <ShoppingCart size={14} />;
      case 'Fulfillment': return <Package size={14} />;
      case 'Supervisor': return <ShieldCheck size={14} />;
      default: return <User size={14} />;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <div>
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              Ticket #{ticket.id}
              <span className={clsx(
                "px-2 py-0.5 rounded-full text-xs font-medium border",
                ticket.status === 'New' ? "bg-blue-50 text-blue-700 border-blue-200" :
                ticket.status === 'Pending Review' ? "bg-purple-50 text-purple-700 border-purple-200" :
                ticket.status === 'Completed' ? "bg-green-50 text-green-700 border-green-200" :
                "bg-gray-100 text-gray-700 border-gray-200"
              )}>
                {ticket.status}
              </span>
            </h2>
            <p className="text-sm text-gray-500">Created by {ticket.created_by} on {new Date(ticket.created_at).toLocaleDateString()}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Left: Validation & Details */}
          <div className="space-y-6">
            <div className="bg-slate-50 rounded-xl border border-slate-200 p-4 max-h-60 overflow-y-auto">
               <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Items ({ticket.items?.length || 0})</h3>
               <div className="space-y-3">
                 {ticket.items && ticket.items.map((item, i) => (
                   <div key={i} className="flex gap-3 items-center bg-white p-2 rounded-lg border border-slate-100 shadow-sm">
                      <div className="w-12 h-12 rounded bg-slate-100 overflow-hidden flex-shrink-0">
                        <img src={item.image} alt="" className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-slate-800 truncate">{item.name}</p>
                        <p className="text-xs text-slate-500">{item.sku}</p>
                      </div>
                      <div className="px-3 py-1 bg-slate-100 rounded text-sm font-bold text-slate-700">x{item.qty}</div>
                   </div>
                 ))}
               </div>
            </div>

            {/* Order Specs */}
            <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100 space-y-3">
              <h3 className="text-sm font-semibold text-blue-900 uppercase tracking-wider">Order Specifications</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-blue-600/70">Total Weight</p>
                  <p className="font-mono text-lg font-bold text-blue-900">{ticket.total_weight} lbs</p>
                </div>
                <div>
                  <p className="text-xs text-blue-600/70">Priority</p>
                  <p className={clsx(
                    "font-bold",
                    ticket.priority === 'RUSH' ? "text-red-600" : "text-slate-800"
                  )}>{ticket.priority}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Audit Log */}
          <div className="bg-gray-50 rounded-xl border border-gray-100 p-6 flex flex-col h-full">
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Clock size={16} /> Audit History
            </h3>
            
            <div className="relative border-l-2 border-gray-200 ml-3 space-y-6 pb-2">
              {history.map((event, idx) => (
                <div key={idx} className="relative pl-6">
                  {/* Dot */}
                  <div className={clsx(
                    "absolute -left-[9px] top-0 w-4 h-4 rounded-full border-2 border-white shadow-sm flex items-center justify-center",
                    event.role === 'System' ? "bg-gray-400" : "bg-blue-500"
                  )}>
                    <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                  </div>
                  
                  {/* Content */}
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={clsx(
                        "text-xs font-bold px-1.5 py-0.5 rounded flex items-center gap-1",
                        event.role === 'Sales' ? "bg-orange-100 text-orange-700" :
                        event.role === 'Fulfillment' ? "bg-blue-100 text-blue-700" :
                        event.role === 'Supervisor' ? "bg-purple-100 text-purple-700" :
                        "bg-gray-200 text-gray-700"
                      )}>
                        {getRoleIcon(event.role)} {event.role}
                      </span>
                      <span className="text-xs text-gray-400">{new Date(event.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <p className="text-sm text-gray-700 font-medium">{event.action}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Footer Actions */}
        {onAction && (
          <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-3">
             <button 
              onClick={onClose}
              className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium transition-colors"
            >
              Close
            </button>
            <button 
              onClick={() => onAction(ticket)}
              className={clsx(
                "px-6 py-2 rounded-lg font-bold text-white shadow-lg shadow-blue-500/30 transition-all transform hover:scale-105 active:scale-95 flex items-center gap-2",
                actionColor === 'green' ? "bg-green-600 hover:bg-green-700" :
                actionColor === 'red' ? "bg-red-600 hover:bg-red-700" :
                "bg-blue-600 hover:bg-blue-700"
              )}
            >
              {actionLabel}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default TicketDetailModal;
