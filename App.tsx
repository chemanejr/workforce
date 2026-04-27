
import React, { useState, useEffect } from 'react';
import { View, User, UserRole } from './types';
import { Layout } from './components/Layout';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Dashboard } from './components/views/Dashboard';
import { Clients } from './components/views/Clients';
import { Kanban } from './components/views/Kanban';
import { Calendar } from './components/views/Calendar';
import { KpiSetup } from './components/views/KpiSetup';
import { FinancialManagement } from './components/views/FinancialManagement';
import { TeamPerformance } from './components/views/TeamPerformance';
import { DEFAULT_AVATAR } from './constants';
import { useTasks } from './src/hooks/useTasks';
import { useClients } from './src/hooks/useClients';
import { useEvents } from './src/hooks/useEvents';
import { useTransactions } from './src/hooks/useTransactions';
import { useTeam } from './src/hooks/useTeam';
import { ToastProvider } from './components/ui/Toast';

// Usuário padrão para acesso aberto (sem login)
const GUEST_USER: User = {
  name: 'Visitante',
  role: 'Colaborador' as UserRole,
  avatar: DEFAULT_AVATAR
};

const App: React.FC = () => {
  // Navigation State
  const [currentView, setCurrentView] = useState<View>(View.DASHBOARD);

  // Hooks
  const tasksHook = useTasks();
  const clientsHook = useClients();
  const eventsHook = useEvents();
  const transactionsHook = useTransactions();
  const teamHook = useTeam();

  // Usuário padrão - sistema aberto sem autenticação
  const user = GUEST_USER;

  const handleUpdateAvatar = (newAvatar: string) => {
    // Avatar customization disabled for guest user
    console.log('Avatar customization disabled for guest user');
  };

  // --- RENDERING ---
  const renderView = () => {
    switch (currentView) {
      case View.DASHBOARD:
        return <Dashboard setView={setCurrentView} />;
      case View.CLIENTS:
        return <Clients
          user={user}
          team={teamHook.team}
          clients={clientsHook.clients}
          onAddClient={async (c) => { await clientsHook.createClient(c); }}
          onUpdateClient={async (id, u) => { await clientsHook.updateClient(id, u); }}
          onDeleteClient={async (id) => { await clientsHook.deleteClient(id); }}
        />;
      case View.KANBAN:
        return <Kanban
          tasks={tasksHook.tasks}
          onTaskCreate={async (task) => {
            await tasksHook.createTask(task);
          }}
          onTaskUpdate={async (id, updates) => {
            await tasksHook.updateTask(id, updates);
          }}
          onTaskDelete={async (id) => {
            await tasksHook.deleteTask(id);
          }}
          userRole={user.role}
          currentUser={user}
          team={teamHook.team}
        />;
      case View.CALENDAR:
        return <Calendar
          events={eventsHook.events}
          onAddEvent={async (e) => { await eventsHook.createEvent(e); }}
          tasks={tasksHook.tasks}
          userRole={user.role}
          onDeleteEvent={async (id) => { await eventsHook.deleteEvent(id); }}
        />;
      case View.KPI_SETUP:
        return <KpiSetup onFinish={() => setCurrentView(View.DASHBOARD)} />;
      case View.FINANCE:
        return <FinancialManagement
          transactions={transactionsHook.transactions}
          onAddTransaction={async (t) => { await transactionsHook.createTransaction(t); }}
          onUpdateStatus={(id, status) => transactionsHook.updateTransaction(id, { status })}
          onDeleteTransaction={async (id) => { await transactionsHook.deleteTransaction(id); }}
          userRole={user.role}
        />;
      case View.TEAM:
        return <TeamPerformance currentUser={user} team={teamHook.team} />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <ErrorBoundary>
      <ToastProvider>
        <Layout
          currentView={currentView}
          setView={setCurrentView}
          onAddTask={async (task) => {
            await tasksHook.createTask({ ...task, status: 'Backlog' });
            return { ...task, id: 'temp', status: 'Backlog' };
          }}
          onAddFinancial={async (transaction) => {
            await transactionsHook.createTransaction({
              ...transaction,
              status: transaction.type === 'income' ? 'Recebido' : 'Pago'
            });
            return { ...transaction, id: 'temp', status: 'Pago' };
          }}
          user={user}
          onLogout={() => {}}
          onUpdateAvatar={handleUpdateAvatar}
        >
          {renderView()}
        </Layout>
      </ToastProvider>
    </ErrorBoundary>
  );
};

export default App;
