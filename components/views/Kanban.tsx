import React, { useState } from 'react';
import { Task } from '../../types';

// ── Antigravity Tokens ────────────────────────────────────────────────────
const glass =
  'bg-white dark:bg-white/10 backdrop-blur-xl border border-gray-100 dark:border-white/10 ' +
  'shadow-sm transition-all duration-300';

const kanbanCard =
  'bg-white dark:bg-white/5 border border-gray-100 dark:border-white/5 ' +
  'shadow-sm hover:shadow-md transition-all duration-300 rounded-xl p-5';

interface KanbanProps {
  tasks: Task[];
  onTaskCreate: (task: Omit<Task, 'id'>) => Promise<void>;
  onTaskUpdate: (id: string, updates: Partial<Task>) => Promise<void>;
  onTaskDelete: (id: string) => Promise<void>;
  userRole?: string;
  currentUser: { name: string, avatar: string };
  team: any[];
}

export const Kanban: React.FC<KanbanProps> = ({ tasks, onTaskCreate, onTaskUpdate, onTaskDelete, userRole, currentUser, team }) => {
  const [viewMode, setViewMode] = useState<'kanban' | 'lista' | 'gantt'>('kanban');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const columns: { label: string; status: Task['status']; color: string }[] = [
    { label: 'A Fazer',     status: 'ToDo',       color: '#94a3b8' },
    { label: 'Em Execução', status: 'InProgress', color: '#3b82f6' },
    { label: 'Revisão',     status: 'Review',     color: '#ef4444' },
  ];

  const handleModeChange = (mode: string) => {
    setViewMode(mode.toLowerCase() as any);
  };

  return (
    <div className="relative -m-6 lg:-m-10 min-h-screen bg-[#F8FAFC] dark:bg-background-dark">
      
      <div className="relative z-10 p-6 lg:p-10 space-y-6">
        
        {/* ── Top Section ───────────────────────────────────────────── */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h2 className="text-2xl font-display font-medium text-slate-900 dark:text-white">
              Fluxo de Trabalho
            </h2>
            <p className="text-slate-500 dark:text-white/40 text-sm mt-1">
              Gerencie a produtividade e os prazos da sua equipe.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-white dark:bg-white/5 p-1 rounded-xl flex items-center shadow-sm border border-gray-100 dark:border-white/10">
              {['Kanban', 'Lista', 'Gantt'].map((mode) => (
                <button
                  key={mode}
                  onClick={() => handleModeChange(mode)}
                  className={`px-6 py-2 rounded-lg text-xs font-bold transition-all active:scale-95 ${viewMode === mode.toLowerCase() ? 'bg-primary text-white shadow-lg' : 'text-slate-500 dark:text-white/40'}`}
                >
                  {mode}
                </button>
              ))}
            </div>

            <button 
              onClick={() => setIsModalOpen(true)}
              className="hidden md:flex items-center gap-2 px-6 py-2.5 bg-[#0056D2] text-white rounded-xl text-xs font-bold hover:bg-blue-700 active:scale-95 transition-all shadow-lg"
            >
              <span className="material-symbols-outlined text-lg">add</span>
              Nova Tarefa
            </button>
          </div>
        </div>

        {/* ── View Rendering ─────────────────────────────────────────── */}
        {viewMode === 'kanban' ? (
          <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* KPI Cards (Kanban Only) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white dark:bg-white/5 p-6 rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <div className="size-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                    <span className="material-symbols-outlined">assignment</span>
                  </div>
                </div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Pendentes</p>
                <h3 className="text-2xl font-display font-medium text-slate-800 dark:text-white mt-1">
                  {tasks.filter(t => t.status !== 'Done').length}
                </h3>
              </div>
              <div className="bg-white dark:bg-white/5 p-6 rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <div className="size-10 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-500">
                    <span className="material-symbols-outlined">check_circle</span>
                  </div>
                </div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Concluídas</p>
                <h3 className="text-2xl font-display font-medium text-slate-800 dark:text-white mt-1">
                  {tasks.filter(t => t.status === 'Done').length}
                </h3>
              </div>
            </div>

            {/* Kanban Board */}
            <div className="flex gap-8 overflow-x-auto pb-10 custom-scrollbar snap-x">
              {columns.map((col) => (
                <div key={col.status} className="flex-shrink-0 w-80 flex flex-col gap-6 snap-start">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center px-1">
                      <div className="flex items-center gap-3">
                        <span className="size-2 rounded-full" style={{ background: col.color }} />
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                          {col.label}
                        </h3>
                        <span className="px-2 py-0.5 bg-slate-200 dark:bg-white/10 text-[10px] font-black rounded-lg text-slate-500 dark:text-white/40">
                          {tasks.filter(t => t.status === col.status).length}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-4">
                    {tasks.filter(t => t.status === col.status).map((task) => (
                      <div key={task.id} className={kanbanCard}>
                        <div className="flex justify-between items-start mb-4">
                          <span className="px-2 py-1 bg-primary/10 text-primary dark:text-primary-light text-[9px] font-bold tracking-widest uppercase rounded">
                            {task.project || 'PROJETO'}
                          </span>
                        </div>
                        <h4 className="text-[14px] font-bold text-slate-800 dark:text-white leading-snug mb-2">
                          {task.title}
                        </h4>
                        <div className="flex justify-between items-center mt-4">
                          <div className="flex items-center gap-2">
                            <img src={`https://i.pravatar.cc/150?u=${task.id}`} className="size-6 rounded-full grayscale" alt="" />
                            <span className="text-[10px] font-bold text-slate-400">{task.dueDate || 'Sem data'}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                    <button onClick={() => setIsModalOpen(true)} className="w-full py-4 border-2 border-dashed border-slate-100 dark:border-white/5 rounded-xl text-slate-300 dark:text-white/10 hover:border-primary hover:text-primary transition-all flex items-center justify-center gap-2 text-xs font-bold">
                      <span className="material-symbols-outlined text-lg">add</span>
                      Nova Tarefa
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : viewMode === 'lista' ? (
          <div className="bg-white dark:bg-white/5 rounded-[32px] border border-gray-100 dark:border-white/5 overflow-hidden shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="p-8 border-b border-gray-100 dark:border-white/5 flex justify-between items-center">
              <h4 className="text-xl font-display font-medium dark:text-white">Lista de Tarefas Ativas</h4>
              <span className="text-xs text-slate-400">{tasks.length} Itens</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50/70 dark:bg-white/5">
                    <th className="px-8 py-4 text-[10px] font-black text-slate-400 dark:text-white/40 uppercase tracking-widest">Tarefa</th>
                    <th className="px-8 py-4 text-[10px] font-black text-slate-400 dark:text-white/40 uppercase tracking-widest">Projeto</th>
                    <th className="px-8 py-4 text-[10px] font-black text-slate-400 dark:text-white/40 uppercase tracking-widest">Status</th>
                    <th className="px-8 py-4 text-[10px] font-black text-slate-400 dark:text-white/40 uppercase tracking-widest">Prazo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                  {tasks.length > 0 ? tasks.map(task => (
                    <tr key={task.id} className="hover:bg-blue-50/40 dark:hover:bg-white/5 transition-colors">
                      <td className="px-8 py-5">
                        <span className="text-sm font-bold text-slate-900 dark:text-white">{task.title}</span>
                      </td>
                      <td className="px-8 py-5">
                        <span className="text-xs text-slate-500 dark:text-white/50">{task.project}</span>
                      </td>
                      <td className="px-8 py-5">
                        <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider ${
                          task.status === 'ToDo' ? 'bg-slate-100 text-slate-500' :
                          task.status === 'InProgress' ? 'bg-blue-50 text-blue-500' : 'bg-emerald-50 text-emerald-500'
                        }`}>
                          {task.status}
                        </span>
                      </td>
                      <td className="px-8 py-5 text-xs text-slate-400 dark:text-white/50">{task.dueDate || 'Sem prazo'}</td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={4} className="px-8 py-20 text-center text-slate-400 text-sm">Nenhuma tarefa encontrada.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-white dark:bg-white/5 rounded-[32px] border border-gray-100 dark:border-white/5 p-10 shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-500 text-center py-32 space-y-6">
            <div className="size-20 bg-primary/10 rounded-full flex items-center justify-center text-primary mx-auto">
              <span className="material-symbols-outlined text-4xl">timeline</span>
            </div>
            <div>
              <h4 className="text-xl font-display font-medium text-slate-900 dark:text-white">Cronograma Gantt</h4>
              <p className="text-slate-500 dark:text-white/40 text-sm mt-2 max-w-sm mx-auto">
                A visualização de Gantt está a ser carregada. Esta funcionalidade permite o agendamento temporal preciso da sua equipe.
              </p>
            </div>
            <button onClick={() => setViewMode('kanban')} className="px-8 py-3 bg-primary text-white rounded-xl text-xs font-bold">
              Voltar ao Kanban
            </button>
          </div>
        )}

      </div>

      {/* FAB */}
      <button 
        onClick={() => setIsModalOpen(true)}
        className="fixed bottom-10 right-10 size-14 bg-primary text-white rounded-xl shadow-2xl flex items-center justify-center hover:scale-110 active:scale-90 transition-transform z-50"
      >
        <span className="material-symbols-outlined text-3xl">add</span>
      </button>

      {/* Modal: Nova Tarefa */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={() => setIsModalOpen(false)}></div>
          <div className={`${glass} w-full max-w-xl rounded-[32px] p-10 flex flex-col gap-8 shadow-2xl relative animate-in fade-in zoom-in duration-300 overflow-y-auto max-h-[90vh]`}>
            <div className="flex justify-between items-center">
              <h3 className="text-3xl font-display font-medium dark:text-white">Nova Tarefa</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-red-500 transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="space-y-4">
              <input className="w-full bg-slate-50 dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-xl p-4 text-sm dark:text-white" placeholder="Título da tarefa" />
              <input className="w-full bg-slate-50 dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-xl p-4 text-sm dark:text-white" placeholder="Projeto / Cliente" />
              <div className="grid grid-cols-2 gap-4">
                <select className="w-full bg-slate-50 dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-xl p-4 text-sm dark:text-white">
                  <option>Média</option><option>Alta</option><option>Crítica</option>
                </select>
                <input type="date" className="w-full bg-slate-50 dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-xl p-4 text-sm dark:text-white" />
              </div>
            </div>
            <button className="w-full py-5 bg-primary text-white rounded-xl font-bold text-sm shadow-xl hover:scale-[1.02] active:scale-95 transition-all">
              Salvar Tarefa
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
