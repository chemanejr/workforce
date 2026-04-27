import React, { useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts';
import { useTasks } from '../../src/hooks/useTasks';
import { useClients } from '../../src/hooks/useClients';
import { View } from '../../types';

// ── Glassmorphism Tokens (Adaptive) ───────────────────────────────────────
const glass =
  'bg-white/60 dark:bg-white/10 backdrop-blur-xl border border-white/80 dark:border-white/10 ' +
  'shadow-[0_8px_32px_rgba(0,63,136,0.08)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.35)] ' +
  'hover:bg-white/70 dark:hover:bg-white/15 transition-all duration-300';

const glassStrong =
  'bg-white/80 dark:bg-white/5 backdrop-blur-2xl border border-white dark:border-white/10 ' +
  'shadow-[0_8px_40px_rgba(0,63,136,0.10)] dark:shadow-[0_8px_40px_rgba(0,0,0,0.4)] ' +
  'transition-all duration-300';

// ── Static Data ───────────────────────────────────────────────────────────
const reachData = [
  { name: 'SEG', pago: 0, organico: 0 },
  { name: 'TER', pago: 0, organico: 0 },
  { name: 'QUA', pago: 0, organico: 0 },
  { name: 'QUI', pago: 0, organico: 0 },
  { name: 'SEX', pago: 0, organico: 0 },
  { name: 'SAB', pago: 0, organico: 0 },
];

const pipelineRows: any[] = [];

export const Dashboard: React.FC<{ setView?: (view: View) => void }> = ({ setView }) => {
  const { tasks, createTask } = useTasks();
  const { clients, createClient } = useClients();
  const [isQuickAddOpen, setIsQuickAddOpen] = React.useState(false);
  const [activeModal, setActiveModal] = React.useState<'task' | 'lead' | null>(null);

  // Form States
  const [taskForm, setTaskForm] = React.useState({ title: '', project: '', priority: 'Media', dueDate: '' });
  const [leadForm, setLeadForm] = React.useState({ name: '', email: '', phone: '', provenance: 'Google' });

  const stats = [
    { label: 'ALCANCE TOTAL',  value: '0',                          trend: '0%', icon: 'trending_up', progress: 0, up: true,  accent: '#003F88' },
    { label: 'NOVOS LEADS',    value: String(clients.length),       trend: '0%', icon: 'groups',      progress: 0, up: true,  accent: '#00B4D8' },
    { label: 'TAXA DE CLIQUE', value: '0%',                         trend: '0%',  icon: 'ads_click',   progress: 0, up: false, accent: '#f97316' },
    { label: 'ROI MÉDIO',      value: '0%',                         trend: '0%', icon: 'payments',    progress: 0, up: true,  accent: '#22c55e' },
  ];

  const criticalTasks = useMemo(
    () => tasks.filter(t => t.status !== 'Done')
               .sort(a => (a.priority === 'Critica' ? -1 : 1))
               .slice(0, 3),
    [tasks],
  );

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    await createTask({
      title: taskForm.title,
      project: taskForm.project,
      status: 'ToDo',
      priority: taskForm.priority as any,
      startDate: new Date().toISOString().split('T')[0],
      dueDate: taskForm.dueDate,
      objectives: []
    });
    setActiveModal(null);
    setIsQuickAddOpen(false);
  };

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    await createClient({
      name: leadForm.name,
      email: leadForm.email,
      phone: leadForm.phone,
      status: 'Novo Lead',
      provenance: leadForm.provenance,
      services: [],
      location: ''
    } as any);
    setActiveModal(null);
    setIsQuickAddOpen(false);
  };

  return (
    <div className="relative -m-6 lg:-m-10 min-h-screen overflow-hidden bg-gradient-to-br from-[#f0f6ff] via-white to-[#eaf5fb] dark:bg-none dark:bg-background-dark">
      
      {/* Ambient background blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 -left-24 w-[500px] h-[500px] bg-blue-400/10 dark:bg-primary/5 rounded-full blur-[120px]" />
        <div className="absolute top-1/2 right-0 w-80 h-80 bg-cyan-400/10 dark:bg-secondary/5 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-purple-400/5 dark:bg-primary/5 rounded-full blur-[110px]" />
      </div>

      {/* Main Content Area */}
      <div className="relative z-10 space-y-8 p-6 lg:p-10 pb-28">

        {/* ── Header ─────────────────────────────────────────────── */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h2 className="text-3xl font-display font-medium text-slate-900 dark:text-white tracking-tight">
              Painel de Desempenho
            </h2>
            <p className="text-slate-500 dark:text-white/50 text-sm mt-1">
              Visão geral das métricas operacionais e ROI de campanhas.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button className={`${glass} flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold text-slate-600 dark:text-white/70 hover:text-slate-900 dark:hover:text-white`}>
              <span className="material-symbols-outlined text-lg text-primary">calendar_month</span>
              Últimos 30 dias
            </button>
            <button className="flex items-center gap-2 px-6 py-2.5 bg-primary text-white rounded-2xl text-xs font-bold hover:shadow-lg hover:shadow-primary/30 hover:scale-105 transition-all">
              <span className="material-symbols-outlined text-lg">download</span>
              Exportar Relatório
            </button>
          </div>
        </div>

        {/* ── KPI Grid ───────────────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((s, i) => (
            <div key={i} className={`${glassStrong} p-6 rounded-3xl group cursor-default`}>
              <div className="flex justify-between items-start mb-6">
                <div className="p-2.5 rounded-xl bg-white/10 dark:bg-white/5 text-primary dark:text-white shadow-sm">
                  <span className="material-symbols-outlined text-xl" style={{ color: s.accent }}>{s.icon}</span>
                </div>
                <span className={`text-[10px] font-black tracking-widest px-2 py-1 rounded-lg ${s.up ? 'text-emerald-600 bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-400/15' : 'text-red-500 bg-red-50 dark:text-red-300 dark:bg-red-400/15'}`}>
                  {s.trend}
                </span>
              </div>
              <p className="text-[10px] font-black text-slate-400 dark:text-white/40 uppercase tracking-widest">{s.label}</p>
              <h3 className="text-3xl font-display font-medium text-slate-900 dark:text-white mt-1">{s.value}</h3>
              <div className="mt-5 h-1 w-full bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all duration-1000"
                  style={{ width: `${s.progress}%`, background: s.accent }} />
              </div>
            </div>
          ))}
        </div>

        {/* ── Charts & Pipeline ───────────────────────────────────── */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          
          {/* Main Chart */}
          <div className={`${glassStrong} xl:col-span-2 p-8 rounded-[32px]`}>
            <div className="flex justify-between items-center mb-10">
              <div>
                <h4 className="text-xl font-display font-medium text-slate-900 dark:text-white">Performance de Conversão</h4>
                <p className="text-slate-400 dark:text-white/40 text-xs mt-1">Comparativo mensal de atribuição multicanal</p>
              </div>
              <div className="flex gap-5">
                {[{ l: 'Pago', c: 'bg-primary' }, { l: 'Orgânico', c: 'bg-secondary' }].map(({ l, c }) => (
                  <div key={l} className="flex items-center gap-2">
                    <span className={`size-2.5 rounded-full ${c}`} />
                    <span className="text-[10px] font-bold text-slate-400 dark:text-white/40 uppercase tracking-widest">{l}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={reachData} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" className="dark:stroke-white/5" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false}
                    tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }} dy={12} />
                  <YAxis axisLine={false} tickLine={false}
                    tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }} />
                  <Tooltip
                    cursor={{ fill: 'rgba(0,63,136,0.04)' }}
                    contentStyle={{
                      background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(20px)',
                      borderRadius: '16px', border: '1px solid rgba(0,63,136,0.1)',
                      color: '#0D1B2A', fontSize: '12px',
                    }}
                    itemStyle={{ padding: '0' }}
                  />
                  <Bar dataKey="pago"     fill="#003F88" radius={[6,6,0,0]} barSize={28} />
                  <Bar dataKey="organico" fill="#00B4D8" radius={[6,6,0,0]} barSize={28} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Pipeline Summary */}
          <div className={`${glassStrong} p-8 rounded-[32px] relative overflow-hidden flex flex-col`}>
            <div className="absolute top-0 right-0 w-48 h-48 bg-secondary/10 rounded-full blur-[60px] -mr-12 -mt-12 pointer-events-none" />
            <div className="relative z-10 flex flex-col flex-1 space-y-8">
              <h4 className="text-xl font-display font-medium text-slate-900 dark:text-white">Status do Pipeline</h4>
              <div className="space-y-6">
                {pipelineRows.map((row, i) => (
                  <div key={i} className="space-y-3">
                    <div className="flex justify-between items-end">
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-white/40">{row.label}</p>
                        <p className="text-lg font-display font-medium text-slate-900 dark:text-white mt-0.5">
                          R$ {row.value.toLocaleString()}
                        </p>
                      </div>
                      <span className="text-[10px] font-bold text-secondary">{row.count} Oportunidades</span>
                    </div>
                    <div className="h-1 w-full bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${row.progress}%`, background: row.bar }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="pt-6 border-t border-slate-100 dark:border-white/10 mt-auto">
                <div className="flex justify-between items-center mb-5">
                  <span className="text-xs text-slate-400 dark:text-white/50">Meta Trimestral</span>
                  <span className="text-2xl font-display font-medium text-slate-900 dark:text-white">74%</span>
                </div>
                <button 
                  onClick={() => setView?.(View.CLIENTS)}
                  className={`${glass} w-full py-3.5 rounded-2xl text-[11px] font-bold text-slate-600 dark:text-white/70 hover:text-primary dark:hover:text-white hover:scale-[1.02] active:scale-95 transition-all tracking-widest uppercase shadow-sm hover:shadow-md`}
                >
                  Ver Pipeline Detalhado
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ── Task Table ─────────────────────────────────────────── */}
        <div className={`${glassStrong} rounded-[32px] overflow-hidden`}>
          <div className="px-8 py-6 border-b border-slate-100 dark:border-white/10">
            <h4 className="text-xl font-display font-medium text-slate-900 dark:text-white">Tarefas Críticas</h4>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/70 dark:bg-white/5">
                  {['Tarefa', 'Responsável', 'Prazo', 'Prioridade', 'Status'].map(h => (
                    <th key={h} className="px-8 py-4 text-[10px] font-black text-slate-400 dark:text-white/40 uppercase tracking-widest">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {criticalTasks.length > 0 ? criticalTasks.map((task, i) => (
                  <tr key={i} className="hover:bg-blue-50/40 dark:hover:bg-white/5 transition-colors">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="size-9 bg-primary/10 dark:bg-primary/30 rounded-xl flex items-center justify-center text-primary">
                          <span className="material-symbols-outlined text-base">task</span>
                        </div>
                        <span className="text-sm font-bold text-slate-900 dark:text-white">{task.title}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-3">
                        <img src={task.assignee?.avatar || 'https://i.pravatar.cc/150?u=1'}
                          className="size-8 rounded-full border border-slate-200 dark:border-white/20" alt="" />
                        <span className="text-xs text-slate-500 dark:text-white/60">{task.assignee?.name || 'Não atribuído'}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-xs text-slate-400 dark:text-white/50">{task.endDate || 'Sem prazo'}</td>
                    <td className="px-8 py-5">
                      <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider ${
                        task.priority === 'Critica' ? 'bg-red-50 text-red-500 dark:bg-red-400/20 dark:text-red-300' :
                        task.priority === 'Alta'    ? 'bg-orange-50 text-orange-500 dark:bg-orange-400/20 dark:text-orange-300' :
                                                     'bg-blue-50 text-blue-500 dark:bg-blue-400/20 dark:text-blue-300'}`}>
                        {task.priority}
                      </span>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-2">
                        <span className={`size-2 rounded-full ${
                          task.status === 'Done'       ? 'bg-emerald-400' :
                          task.status === 'InProgress' ? 'bg-primary'     : 'bg-slate-300 dark:bg-white/30'}`} />
                        <span className="text-[10px] font-bold text-slate-400 dark:text-white/50 uppercase">{task.status}</span>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={5} className="px-8 py-12 text-center text-slate-300 dark:text-white/20 text-sm">
                      Nenhuma tarefa crítica no momento.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* FAB */}
        <button 
          onClick={() => setIsQuickAddOpen(true)}
          className="fixed bottom-10 right-10 size-14 bg-secondary text-white rounded-2xl shadow-2xl shadow-secondary/30 flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-50"
        >
          <span className="material-symbols-outlined text-3xl">add</span>
        </button>

        {/* Quick Add Menu */}
        {isQuickAddOpen && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={() => setIsQuickAddOpen(false)}></div>
            <div className={`${glass} w-full max-w-md rounded-[32px] p-10 flex flex-col gap-6 shadow-2xl relative animate-in fade-in zoom-in duration-300`}>
              <div className="flex justify-between items-center">
                <h3 className="text-2xl font-display font-medium dark:text-white">Ações Rápidas</h3>
                <button onClick={() => setIsQuickAddOpen(false)} className="text-slate-400 hover:text-red-500 transition-colors">
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
              
              {!activeModal ? (
                <div className="grid gap-4">
                  <button 
                    onClick={() => setActiveModal('task')}
                    className="flex items-center gap-4 p-4 rounded-2xl bg-white/50 dark:bg-white/5 hover:bg-primary hover:text-white transition-all group"
                  >
                    <span className="material-symbols-outlined p-2 bg-primary/10 group-hover:bg-white/20 rounded-xl">task</span>
                    <div className="text-left">
                      <p className="text-sm font-bold">Nova Tarefa</p>
                      <p className="text-[10px] opacity-60">Adicionar item ao Kanban</p>
                    </div>
                  </button>
                  <button 
                    onClick={() => setActiveModal('lead')}
                    className="flex items-center gap-4 p-4 rounded-2xl bg-white/50 dark:bg-white/5 hover:bg-secondary hover:text-white transition-all group"
                  >
                    <span className="material-symbols-outlined p-2 bg-secondary/10 group-hover:bg-white/20 rounded-xl">person_add</span>
                    <div className="text-left">
                      <p className="text-sm font-bold">Novo Prospecto</p>
                      <p className="text-[10px] opacity-60">Registrar no Pipeline</p>
                    </div>
                  </button>
                </div>
              ) : activeModal === 'task' ? (
                <form onSubmit={handleCreateTask} className="space-y-4">
                  <input required className="w-full bg-white/50 dark:bg-white/5 p-4 rounded-xl text-sm dark:text-white" placeholder="Título da tarefa" value={taskForm.title} onChange={e => setTaskForm({...taskForm, title: e.target.value})} />
                  <input required className="w-full bg-white/50 dark:bg-white/5 p-4 rounded-xl text-sm dark:text-white" placeholder="Projeto" value={taskForm.project} onChange={e => setTaskForm({...taskForm, project: e.target.value})} />
                  <div className="grid grid-cols-2 gap-4">
                    <select className="bg-white/50 dark:bg-white/5 p-4 rounded-xl text-sm dark:text-white" value={taskForm.priority} onChange={e => setTaskForm({...taskForm, priority: e.target.value})}>
                      <option value="Media">Média</option><option value="Alta">Alta</option><option value="Critica">Crítica</option>
                    </select>
                    <input type="date" required className="bg-white/50 dark:bg-white/5 p-4 rounded-xl text-sm dark:text-white" value={taskForm.dueDate} onChange={e => setTaskForm({...taskForm, dueDate: e.target.value})} />
                  </div>
                  <button type="submit" className="w-full py-4 bg-primary text-white rounded-xl font-bold text-sm shadow-xl hover:scale-105 transition-all">Criar Tarefa</button>
                  <button type="button" onClick={() => setActiveModal(null)} className="w-full text-xs text-slate-400 font-bold hover:text-slate-600 transition-colors">Voltar</button>
                </form>
              ) : (
                <form onSubmit={handleCreateLead} className="space-y-4">
                  <input required className="w-full bg-white/50 dark:bg-white/5 p-4 rounded-xl text-sm dark:text-white" placeholder="Nome do prospecto" value={leadForm.name} onChange={e => setLeadForm({...leadForm, name: e.target.value})} />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input required type="email" className="w-full bg-white/50 dark:bg-white/5 p-4 rounded-xl text-sm dark:text-white" placeholder="Email corporativo" value={leadForm.email} onChange={e => setLeadForm({...leadForm, email: e.target.value})} />
                    <input required className="w-full bg-white/50 dark:bg-white/5 p-4 rounded-xl text-sm dark:text-white" placeholder="Contacto / Telefone" value={leadForm.phone} onChange={e => setLeadForm({...leadForm, phone: e.target.value})} />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <select className="w-full bg-white/50 dark:bg-white/5 p-4 rounded-xl text-sm dark:text-white" value={leadForm.provenance} onChange={e => setLeadForm({...leadForm, provenance: e.target.value})}>
                      <option value="Google" className="dark:bg-slate-900">Google</option>
                      <option value="Instagram" className="dark:bg-slate-900">Instagram</option>
                      <option value="LinkedIn" className="dark:bg-slate-900">LinkedIn</option>
                      <option value="Indicação" className="dark:bg-slate-900">Indicação</option>
                    </select>
                    <select className="w-full bg-white/50 dark:bg-white/5 p-4 rounded-xl text-sm dark:text-white">
                      <option className="dark:bg-slate-900">Gestão de mídia</option>
                      <option className="dark:bg-slate-900">Website</option>
                      <option className="dark:bg-slate-900">E-commerce</option>
                      <option className="dark:bg-slate-900">Automação</option>
                    </select>
                  </div>
                  <button type="submit" className="w-full py-4 bg-secondary text-white rounded-xl font-bold text-sm shadow-xl hover:scale-105 transition-all">Registrar Lead</button>
                  <button type="button" onClick={() => setActiveModal(null)} className="w-full text-xs text-slate-400 font-bold hover:text-slate-600 transition-colors">Voltar</button>
                </form>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
