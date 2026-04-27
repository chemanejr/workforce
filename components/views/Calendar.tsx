import React, { useState, useMemo } from 'react';
import { CalendarEvent, EventType, Task } from '../../types';

// ── Antigravity Tokens ────────────────────────────────────────────────────
const glass =
  'bg-white/60 dark:bg-white/5 backdrop-blur-xl border border-white/20 dark:border-white/10 ' +
  'shadow-sm transition-all duration-300';

const glassCard =
  'bg-white/80 dark:bg-white/5 border border-gray-100 dark:border-white/5 ' +
  'shadow-sm rounded-2xl p-5';

interface CalendarProps {
  events: CalendarEvent[];
  onAddEvent: (event: Omit<CalendarEvent, 'id'>) => Promise<void>;
  tasks: Task[];
  userRole?: string;
  onDeleteEvent?: (id: string) => Promise<void>;
}

export const Calendar: React.FC<CalendarProps> = ({ events, onAddEvent, tasks, userRole, onDeleteEvent }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'mês' | 'semana' | 'dia'>('mês');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const weekdays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

  const changeMonth = (offset: number) => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + offset, 1));
  };

  // ── Helper to calculate grid ──────────────────────────────────────────────
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const prevMonthLastDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 0).getDate();

  // ── Mock Data for Fidelity (Zeroed) ──────────────────────────────────────
  const milestones: any[] = [];
  const teamMembers: any[] = [];

  // ── Render ──────────────────────────────────────────────────────────────
  return (
    <div className="relative -m-6 lg:-m-10 min-h-screen bg-[#F8FAFC] dark:bg-background-dark">
      
      <div className="relative z-10 p-6 lg:p-10 flex flex-col lg:flex-row gap-8">
        
        {/* ── Main Calendar Column (75%) ────────────────────────────── */}
        <div className="flex-1 space-y-8">
          
          {/* Header Section */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <h2 className="text-3xl font-display font-medium text-slate-900 dark:text-white tracking-tight">
                Calendário de Projetos
              </h2>
              <p className="text-slate-500 dark:text-white/40 text-sm mt-1">
                Gestão estratégica e cronograma de lançamentos.
              </p>
            </div>

            <div className="flex items-center gap-4">
              <div className="bg-white dark:bg-white/5 p-1 rounded-xl flex items-center shadow-sm border border-gray-100 dark:border-white/10">
                {['Mês', 'Semana', 'Dia'].map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setViewMode(mode.toLowerCase() as any)}
                    className={`px-6 py-2 rounded-lg text-xs font-bold transition-all active:scale-95 ${viewMode === mode.toLowerCase() ? 'bg-primary text-white shadow-lg' : 'text-slate-500 dark:text-white/40'}`}
                  >
                    {mode}
                  </button>
                ))}
              </div>

              <button 
                onClick={() => setIsModalOpen(true)}
                className="flex items-center gap-2 px-6 py-2.5 bg-[#22C55E] dark:bg-[#00A3FF] text-white rounded-xl text-xs font-bold hover:scale-105 active:scale-95 transition-all shadow-lg shadow-blue-500/20"
              >
                <span className="material-symbols-outlined text-lg">add</span>
                Novo Evento
              </button>
            </div>
          </div>

          {/* Calendar Grid Container */}
          <div className="bg-white dark:bg-white/5 rounded-[32px] border border-gray-100 dark:border-white/5 overflow-hidden shadow-sm">
            {/* Calendar Controls */}
            <div className="p-8 flex items-center gap-6 border-b border-gray-50 dark:border-white/5">
              <h3 className="text-xl font-display font-medium text-slate-800 dark:text-white capitalize">
                {currentDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
              </h3>
              <div className="flex gap-2">
                <button 
                  onClick={() => changeMonth(-1)}
                  className="size-8 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 flex items-center justify-center transition-colors active:scale-90"
                >
                  <span className="material-symbols-outlined text-slate-400">chevron_left</span>
                </button>
                <button 
                  onClick={() => changeMonth(1)}
                  className="size-8 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 flex items-center justify-center transition-colors active:scale-90"
                >
                  <span className="material-symbols-outlined text-slate-400">chevron_right</span>
                </button>
              </div>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-7">
              {/* Day Labels */}
              {weekdays.map(day => (
                <div key={day} className="py-4 px-6 text-[11px] font-black text-slate-400 dark:text-white/20 uppercase tracking-widest text-center bg-slate-50/50 dark:bg-white/5 border-b border-r border-gray-100 dark:border-white/5">
                  {day}
                </div>
              ))}

              {/* Calendar Cells (42 cells to cover all possibilities) */}
              {Array.from({ length: 42 }).map((_, i) => {
                const dayNumber = i - firstDayOfMonth + 1;
                const isCurrentMonth = dayNumber > 0 && dayNumber <= daysInMonth;
                const displayDay = isCurrentMonth 
                  ? dayNumber 
                  : dayNumber <= 0 
                    ? prevMonthLastDay + dayNumber 
                    : dayNumber - daysInMonth;
                
                const dateToCheck = new Date(currentDate.getFullYear(), currentDate.getMonth(), dayNumber);
                const isToday = new Date().toDateString() === dateToCheck.toDateString();
                
                return (
                  <div key={i} className={`min-h-[140px] p-4 border-r border-b border-gray-50 dark:border-white/5 flex flex-col gap-2 transition-all hover:bg-slate-50/50 dark:hover:bg-white/10 cursor-pointer ${!isCurrentMonth ? 'opacity-20' : ''}`}>
                    <span className={`text-xs font-bold ${isToday && isCurrentMonth ? 'size-7 bg-[#00A3FF] text-white flex items-center justify-center rounded-lg shadow-lg' : 'text-slate-400'}`}>
                      {displayDay}
                    </span>

                    {/* Real Events Mapping */}
                    {isCurrentMonth && events.filter(e => {
                      const eventDate = new Date(e.date);
                      return eventDate.getDate() === dayNumber && 
                             eventDate.getMonth() === currentDate.getMonth() &&
                             eventDate.getFullYear() === currentDate.getFullYear();
                    }).map((event, idx) => (
                      <div key={idx} className="px-2 py-1.5 bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-300 text-[9px] font-black rounded-lg border border-blue-200 dark:border-blue-500/30 truncate">
                        {event.title}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── Sidebar Widgets (25%) ─────────────────────────────────── */}
        <div className="lg:w-80 space-y-6">
          
          {/* Próximos Marcos Widget */}
          <div className={`${glassCard} space-y-6`}>
            <div className="flex items-center gap-3 text-[#00A3FF]">
              <span className="material-symbols-outlined">bolt</span>
              <h4 className="text-xs font-black uppercase tracking-widest">Próximos Marcos</h4>
            </div>
            <div className="space-y-6">
              {milestones.length > 0 ? milestones.map((m, i) => (
                <div key={i} className="flex items-start gap-4 group">
                  <div className={`size-10 ${m.color} rounded-xl flex items-center justify-center text-white shadow-lg`}>
                    <span className="material-symbols-outlined text-xl">{m.icon}</span>
                  </div>
                  <div>
                    <h5 className="text-sm font-bold text-slate-800 dark:text-white group-hover:text-primary transition-colors">{m.title}</h5>
                    <p className="text-[10px] text-slate-400 mt-1 uppercase font-bold tracking-wider">{m.time}</p>
                  </div>
                </div>
              )) : (
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest text-center py-4 opacity-50">Nenhum marco agendado</p>
              )}
            </div>
          </div>

          {/* Equipe Ativa Widget */}
          <div className={`${glassCard} space-y-6`}>
            <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Equipe Ativa</h4>
            <div className="space-y-4">
              {teamMembers.length > 0 ? teamMembers.map((m, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-white/5 border border-gray-100 dark:border-white/5">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <img src={m.avatar} className="size-8 rounded-full border-2 border-white dark:border-background-dark" alt="" />
                      <span className="absolute bottom-0 right-0 size-2.5 bg-emerald-500 border-2 border-white dark:border-background-dark rounded-full" />
                    </div>
                    <span className="text-sm font-bold text-slate-800 dark:text-white">{m.name}</span>
                  </div>
                  <span className="px-2 py-0.5 bg-slate-200 dark:bg-white/10 text-[8px] font-black rounded uppercase text-slate-500 dark:text-white/40 tracking-widest">
                    {m.role}
                  </span>
                </div>
              )) : (
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest text-center py-4 opacity-50">Nenhum membro ativo</p>
              )}
            </div>

            {/* Capacity Bar */}
            <div className="space-y-3 pt-4 border-t border-gray-100 dark:border-white/5">
              <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest text-slate-400">
                <span>Capacidade de Entrega</span>
              </div>
              <div className="h-1.5 w-full bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-blue-400 to-[#00A3FF] rounded-full shadow-[0_0_8px_rgba(0,163,255,0.4)]" style={{ width: '0%' }} />
              </div>
              <div className="flex justify-between text-[9px] font-bold text-slate-400 uppercase">
                <span>0% Utilizado</span>
                <span>0 Projetos</span>
              </div>
            </div>
          </div>


        </div>

      </div>

      {/* Modal: Novo Evento */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={() => setIsModalOpen(false)}></div>
          <div className={`${glass} w-full max-w-md rounded-[32px] p-8 flex flex-col gap-6 shadow-2xl relative animate-in fade-in zoom-in duration-300`}>
            <div className="flex justify-between items-center">
              <h3 className="text-2xl font-display font-medium dark:text-white">Agendar Evento</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-red-500 transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="space-y-4">
              <input className="w-full bg-slate-50 dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-xl p-4 text-sm dark:text-white" placeholder="Título do Evento" />
              <div className="grid grid-cols-2 gap-4">
                <input type="date" className="w-full bg-slate-50 dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-xl p-4 text-sm dark:text-white" />
                <select className="w-full bg-slate-50 dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-xl p-4 text-sm dark:text-white">
                  <option>Reunião</option>
                  <option>Lançamento</option>
                  <option>Workshop</option>
                </select>
              </div>
              <textarea className="w-full bg-slate-50 dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-xl p-4 text-sm dark:text-white" rows={3} placeholder="Descrição curta..." />
            </div>
            <button className="w-full py-4 bg-primary text-white rounded-xl font-bold text-sm shadow-xl hover:scale-[1.02] active:scale-95 transition-all">
              Criar no Calendário
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
