
import React, { useState } from 'react';
import { View, User, Task, Transaction } from '../types';
import { Logo } from '../constants';

import { ProfileSettings } from './ProfileSettings';
import { NotificationCenter } from './ui/NotificationCenter';

interface LayoutProps {
  currentView: View;
  setView: (view: View) => void;
  onAddTask?: (task: Omit<Task, 'id' | 'status'>) => Task;
  onAddFinancial?: (transaction: Omit<Transaction, 'id' | 'status'>) => Transaction;
  children: React.ReactNode;
  user: User;
  onLogout: () => void;
  onUpdateAvatar: (newAvatar: string) => void;
}

export const Layout: React.FC<LayoutProps> = ({
  currentView,
  setView,
  onAddTask,
  onAddFinancial,
  children,
  user,
  onLogout,
  onUpdateAvatar
}) => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileSettingsOpen, setIsProfileSettingsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark');
  };

  const isAnyManager = [
    'Gestor de Projectos',
    'Gestor Criativo',
    'Gestor de Parceiros e Clientes',
    'Gestor de Trading e Negociação'
  ].includes(user.role);

  const navItems = [
    { id: View.DASHBOARD, label: 'Painel', icon: 'dashboard' },
    { id: View.CLIENTS, label: 'Pipeline', icon: 'hub' },
    { id: View.KANBAN, label: 'Tarefas', icon: 'task' },
    { id: View.CALENDAR, label: 'Calendário', icon: 'calendar_today' },
    ...(isAnyManager ? [{ id: View.TEAM, label: 'Equipe', icon: 'groups' }] : []),
    ...(user.role === 'Gestor de Projectos' ? [{ id: View.FINANCE, label: 'Financeiro', icon: 'payments' }] : []),
  ];

  return (
    <div className="flex h-screen w-full bg-white dark:bg-background-dark text-text-main dark:text-gray-100 transition-colors duration-300 font-sans">
      {/* Sidebar - Desktop & Tablet */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-white dark:bg-background-dark border-r border-gray-100 dark:border-transparent flex flex-col transition-transform duration-300 lg:translate-x-0 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} lg:static shadow-sm dark:shadow-none`}>
        <div className="p-8">
          <div className="flex items-center gap-3 mb-12 px-2 cursor-pointer group" onClick={() => { setView(View.DASHBOARD); setIsMobileMenuOpen(false); }}>
            <Logo className="h-10 group-hover:scale-105 transition-transform" variant={isDarkMode ? 'white' : 'black'} />
          </div>

          <nav className="flex flex-col gap-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => { setView(item.id); setIsMobileMenuOpen(false); }}
                className={`flex items-center gap-4 px-4 py-3 rounded-2xl transition-all group ${currentView === item.id
                  ? 'bg-primary text-white shadow-lg shadow-primary/20'
                  : 'text-text-sub dark:text-white/50 hover:bg-neutral-bg dark:hover:bg-white/5 hover:text-text-main dark:hover:text-white'
                  }`}
              >
                <span className={`material-symbols-outlined text-xl ${currentView === item.id ? 'filled' : ''}`}>
                  {item.icon}
                </span>
                <span className="text-sm font-semibold tracking-wide">{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-auto p-6 space-y-2">
          <div className="border-t border-gray-100 dark:border-white/5 pt-4">
            <button
              onClick={toggleTheme}
              className="flex items-center gap-4 w-full px-4 py-3 text-text-sub dark:text-white/50 hover:text-text-main dark:hover:text-white hover:bg-neutral-bg dark:hover:bg-white/5 rounded-2xl transition-all mb-1"
            >
              <span className="material-symbols-outlined">{isDarkMode ? 'light_mode' : 'dark_mode'}</span>
              <span className="text-sm font-semibold">{isDarkMode ? 'Modo Claro' : 'Modo Escuro'}</span>
            </button>
            <button className="flex items-center gap-4 w-full px-4 py-3 text-text-sub dark:text-white/50 hover:text-text-main dark:hover:text-white hover:bg-neutral-bg dark:hover:bg-white/5 rounded-2xl transition-all">
              <span className="material-symbols-outlined">help</span>
              <span className="text-sm font-semibold">Suporte</span>
            </button>
            <button
              onClick={onLogout}
              className="flex items-center gap-4 w-full px-4 py-3 text-text-sub dark:text-white/50 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-400/5 rounded-2xl transition-all"
            >
              <span className="material-symbols-outlined">logout</span>
              <span className="text-sm font-semibold">Sair</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Overlay for mobile sidebar */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-md"
          onClick={() => setIsMobileMenuOpen(false)}
        ></div>
      )}

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <header className="h-20 bg-white/80 dark:bg-background-dark/80 backdrop-blur-xl border-b border-gray-100/80 dark:border-transparent flex items-center justify-between px-6 lg:px-10 shrink-0 z-10 sticky top-0">
          <div className="flex items-center gap-6 flex-1">
            <button
              className="lg:hidden p-2 -ml-2 text-text-sub"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <span className="material-symbols-outlined">menu</span>
            </button>

            {/* Global Search */}
            <div className="hidden md:flex relative max-w-md w-full group">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-text-sub group-focus-within:text-primary transition-colors">search</span>
              <input 
                type="text" 
                placeholder="Pesquisar métricas..." 
                className="w-full pl-12 pr-4 py-2.5 bg-gray-50/80 dark:bg-surface-dark/50 border border-gray-100 dark:border-white/10 focus:border-primary/20 rounded-2xl text-sm focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all backdrop-blur-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <NotificationCenter user={user} />
              <button 
                onClick={toggleTheme}
                className="size-10 rounded-xl hover:bg-gray-50 dark:hover:bg-white/5 flex items-center justify-center text-text-sub transition-colors"
              >
                <span className="material-symbols-outlined">{isDarkMode ? 'light_mode' : 'dark_mode'}</span>
              </button>
            </div>

            <div className="h-8 w-px bg-gray-100 dark:bg-transparent mx-2"></div>

            {/* Profile Section */}
            <div className="flex items-center gap-4">
              <div className="hidden lg:flex flex-col items-end">
                <span className="text-sm font-bold text-text-main dark:text-white leading-none">{user.name}</span>
                <span className="text-[10px] font-bold text-text-sub uppercase tracking-widest mt-1">{user.role}</span>
              </div>
              <button onClick={() => setIsProfileSettingsOpen(true)} className="relative group">
                <div className="size-11 rounded-2xl overflow-hidden border-2 border-transparent group-hover:border-primary transition-all p-0.5">
                  <img src={user.avatar} className="size-full rounded-[14px] object-cover" alt={user.name} />
                </div>
              </button>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto custom-scrollbar bg-white dark:bg-background-dark">
          <div className="max-w-[1600px] mx-auto w-full p-6 lg:p-10">
            {children}
          </div>
        </div>

        {isProfileSettingsOpen && (
          <ProfileSettings
            user={user}
            onClose={() => setIsProfileSettingsOpen(false)}
            onUpdate={onUpdateAvatar}
          />
        )}
      </main>
    </div>
  );
};

