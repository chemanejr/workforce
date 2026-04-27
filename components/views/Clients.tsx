import React, { useState, useMemo } from 'react';
import { Client, ClientStatus, User } from '../../types';

// ── Glassmorphism Tokens ──────────────────────────────────────────────────
const glass =
  'bg-white/60 dark:bg-white/10 backdrop-blur-xl border border-white/80 dark:border-white/10 ' +
  'shadow-[0_8px_32px_rgba(0,63,136,0.08)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.3)] ' +
  'hover:bg-white/70 dark:hover:bg-white/15 transition-all duration-300';

const glassCard =
  'bg-white/80 dark:bg-white/5 backdrop-blur-md border border-white/40 dark:border-white/5 ' +
  'shadow-sm hover:shadow-xl hover:scale-[1.02] transition-all duration-300';

const glassStrong =
  'bg-white/80 dark:bg-white/5 backdrop-blur-2xl border border-white dark:border-white/10 ' +
  'shadow-[0_8px_40px_rgba(0,63,136,0.10)] dark:shadow-[0_8px_40px_rgba(0,0,0,0.4)] ' +
  'transition-all duration-300';


// ── Constants & Config ────────────────────────────────────────────────────
const pipelineStages: { label: ClientStatus; color: string }[] = [
  { label: 'Novo Lead',           color: '#94a3b8' },
  { label: 'Em Contacto',         color: '#00B4D8' },
  { label: 'Proposta Enviada',    color: '#003F88' },
  { label: 'Consultoria Marcada', color: '#8b5cf6' },
  { label: 'Convertido',          color: '#22c55e' },
];

export const Clients: React.FC<{
  user: User,
  team: any[],
  clients: Client[],
  onAddClient: (client: Omit<Client, 'id'>) => Promise<void>,
  onUpdateClient: (id: string, updates: Partial<Client>) => Promise<void>,
  onDeleteClient: (id: string) => Promise<void>
}> = ({ user, team, clients, onAddClient, onUpdateClient, onDeleteClient }) => {
  const [viewMode, setViewMode] = useState<'funnel' | 'list'>('funnel');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // ── Funil Logic ─────────────────────────────────────────────────────────
  const clientsByStage = useMemo(() => {
    const groups: Record<string, Client[]> = {};
    pipelineStages.forEach(s => groups[s.label] = []);
    clients.filter(c => 
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      c.email.toLowerCase().includes(searchQuery.toLowerCase())
    ).forEach(c => {
      if (groups[c.status]) groups[c.status].push(c);
    });
    return groups;
  }, [clients, searchQuery]);

  // ── Render ──────────────────────────────────────────────────────────────
  return (
    <div className="relative -m-6 lg:-m-10 min-h-screen bg-gradient-to-br from-[#f0f6ff] via-white to-[#eaf5fb] dark:bg-none dark:bg-background-dark">
      
      {/* Ambient background blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 right-0 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-secondary/10 rounded-full blur-[100px]" />
      </div>

      <div className="relative z-10 p-6 lg:p-10 space-y-8">
        
        {/* ── Page Header ───────────────────────────────────────────── */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h2 className="text-3xl font-display font-medium text-slate-900 dark:text-white tracking-tight">
              Pipeline de Vendas
            </h2>
            <div className="flex items-center gap-4 mt-2">
              <span className="text-sm text-slate-500 dark:text-white/50 flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-secondary" />
                {clients.length} Negócios Ativos
              </span>
              <span className="text-sm text-slate-500 dark:text-white/50 flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-emerald-400" />
                R$ 0,00 em Pipeline
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* View Toggle */}
            <div className={`${glass} p-1 rounded-2xl flex items-center`}>
              <button
                onClick={() => setViewMode('funnel')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all active:scale-95 ${viewMode === 'funnel' ? 'bg-primary text-white shadow-lg' : 'text-slate-600 dark:text-white/60'}`}
              >
                Visualização Funil
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all active:scale-95 ${viewMode === 'list' ? 'bg-primary text-white shadow-lg' : 'text-slate-600 dark:text-white/60'}`}
              >
                Lista
              </button>
            </div>

            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-2xl text-xs font-bold hover:shadow-xl hover:shadow-primary/30 hover:scale-105 active:scale-95 transition-all"
            >
              <span className="material-symbols-outlined text-lg">add</span>
              Novo Negócio
            </button>
          </div>
        </div>

        {/* ── Kanban Board ──────────────────────────────────────────── */}
        {viewMode === 'funnel' ? (
          <div className="flex gap-6 overflow-x-auto pb-10 custom-scrollbar snap-x">
            {pipelineStages.map((stage) => (
              <div key={stage.label} className="flex-shrink-0 w-80 flex flex-col gap-4 snap-start">
                {/* Column Header */}
                <div className="flex justify-between items-center px-2">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                      {stage.label}
                    </h3>
                    <span className="px-2 py-0.5 bg-slate-200 dark:bg-white/10 text-[10px] font-black rounded-lg text-slate-500 dark:text-white/40">
                      {clientsByStage[stage.label]?.length || 0}
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-slate-400 dark:text-white/30">R$ 0</span>
                </div>

                {/* Drop Zone / Column Content */}
                <div className="flex-1 flex flex-col gap-4 min-h-[500px]">
                  <div className="h-0.5 w-full rounded-full" style={{ background: stage.color }} />
                  
                  {clientsByStage[stage.label]?.map((client) => (
                    <div key={client.id} className={`${glassCard} p-5 rounded-2xl group cursor-pointer`}>
                      <div className="flex justify-between items-start mb-4">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-black tracking-widest uppercase ${
                          client.provenance === 'Google' ? 'bg-blue-100 text-blue-600 dark:bg-blue-400/20 dark:text-blue-300' : 'bg-purple-100 text-purple-600 dark:bg-purple-400/20 dark:text-purple-300'
                        }`}>
                          {client.provenance}
                        </span>
                        <button className="text-slate-300 hover:text-slate-600 dark:hover:text-white transition-colors">
                          <span className="material-symbols-outlined text-lg">more_horiz</span>
                        </button>
                      </div>

                      <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-1 group-hover:text-primary transition-colors">
                        {client.name}
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-white/40 mb-5">
                        {client.services?.[0] || 'Consultoria de Marketing'}
                      </p>

                      <div className="flex justify-between items-center mt-auto">
                        <div className="flex -space-x-2">
                          <img src={`https://i.pravatar.cc/150?u=${client.id}`} className="size-7 rounded-full border-2 border-white dark:border-background-dark" alt="" />
                          {client.responsible && (
                            <div className="size-7 rounded-full border-2 border-white dark:border-background-dark bg-secondary flex items-center justify-center text-[8px] font-bold text-white">
                              {client.responsible[0]}
                            </div>
                          )}
                        </div>
                        <span className="text-xs font-bold text-slate-700 dark:text-white/80">
                          R$ 0
                        </span>
                      </div>
                    </div>
                  ))}

                  {/* Empty State placeholder in column */}
                  <button className="w-full py-4 border-2 border-dashed border-slate-200 dark:border-white/5 rounded-2xl text-slate-400 dark:text-white/10 hover:border-primary/40 hover:text-primary transition-all flex items-center justify-center gap-2 text-xs font-bold">
                    <span className="material-symbols-outlined text-lg">add</span>
                    Adicionar
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* ── List View (Simplified for now) ────────────────────────── */
          <div className={`${glassStrong} rounded-[32px] overflow-hidden`}>
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 dark:bg-white/5">
                  <th className="px-8 py-4 text-[10px] font-black text-slate-400 dark:text-white/40 uppercase tracking-widest">Empresa</th>
                  <th className="px-8 py-4 text-[10px] font-black text-slate-400 dark:text-white/40 uppercase tracking-widest">Status</th>
                  <th className="px-8 py-4 text-[10px] font-black text-slate-400 dark:text-white/40 uppercase tracking-widest">Responsável</th>
                  <th className="px-8 py-4 text-[10px] font-black text-slate-400 dark:text-white/40 uppercase tracking-widest">Valor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {clients.map(client => (
                  <tr key={client.id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                    <td className="px-8 py-5">
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{client.name}</p>
                      <p className="text-[10px] text-slate-500 dark:text-white/40">{client.email}</p>
                    </td>
                    <td className="px-8 py-5">
                      <span className="px-2 py-1 bg-primary/10 text-primary text-[9px] font-black rounded-lg uppercase tracking-wider">
                        {client.status}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-sm text-slate-600 dark:text-white/60">{client.responsible || 'Sem responsável'}</td>
                    <td className="px-8 py-5 text-sm font-bold text-slate-900 dark:text-white">R$ 0</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* FAB */}
        <button 
          onClick={() => setIsModalOpen(true)}
          className="fixed bottom-10 right-10 size-14 bg-secondary text-white rounded-2xl shadow-2xl shadow-secondary/30 flex items-center justify-center hover:scale-110 active:scale-90 transition-transform z-50"
        >
          <span className="material-symbols-outlined text-3xl">add</span>
        </button>

      </div>

      {/* Modal: Novo Negócio */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={() => setIsModalOpen(false)}></div>
          <div className={`${glass} w-full max-w-2xl rounded-[32px] p-10 flex flex-col gap-8 shadow-2xl relative animate-in fade-in zoom-in duration-300 overflow-y-auto max-h-[90vh]`}>
            <div className="flex justify-between items-center">
              <h3 className="text-3xl font-display font-medium dark:text-white">Novo Prospecto</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-red-500 transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Empresa</label>
                <input className="w-full bg-slate-50 dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-xl p-4 text-sm dark:text-white" placeholder="Nome da empresa" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Email Corporativo</label>
                  <input className="w-full bg-slate-50 dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-xl p-4 text-sm dark:text-white" placeholder="email@empresa.com" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Contacto</label>
                  <input className="w-full bg-slate-50 dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-xl p-4 text-sm dark:text-white" placeholder="+258 ..." />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Serviço Interessado</label>
                <select className="w-full bg-slate-50 dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-xl p-4 text-sm dark:text-white appearance-none cursor-pointer">
                  <option className="dark:bg-slate-900">Gestão de mídia</option>
                  <option className="dark:bg-slate-900">Website</option>
                  <option className="dark:bg-slate-900">E-commerce</option>
                  <option className="dark:bg-slate-900">Automação</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Localização</label>
                <input className="w-full bg-slate-50 dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-xl p-4 text-sm dark:text-white" placeholder="Cidade" />
              </div>
            </div>
            <button className="w-full py-5 bg-primary text-white rounded-xl font-bold text-sm shadow-xl hover:scale-[1.02] active:scale-95 transition-all mt-4">
              Registrar no Pipeline
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
