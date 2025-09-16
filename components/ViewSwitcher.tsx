import React from 'react';
import type { View } from '../types';
import { ListBulletIcon, ChartBarIcon, CalendarIcon, ClipboardIcon, UserIcon } from './Icons';

interface ViewSwitcherProps {
  currentView: View;
  onViewChange: (view: View) => void;
}

const viewOptions: { view: View; label: string; icon: JSX.Element }[] = [
  { view: 'today', label: 'Hoy', icon: <ListBulletIcon /> },
  { view: 'week', label: 'Semana', icon: <ChartBarIcon /> },
  { view: 'month', label: 'Mes', icon: <CalendarIcon /> },
  { view: 'planner', label: 'Plan', icon: <ClipboardIcon /> },
  { view: 'profile', label: 'Perfil', icon: <UserIcon /> },
];

const ViewSwitcher: React.FC<ViewSwitcherProps> = ({ currentView, onViewChange }) => {
  return (
    <nav className="my-6 bg-zinc-200/50 dark:bg-zinc-950 p-1.5 rounded-md border border-zinc-300 dark:border-zinc-800 flex justify-around">
      {viewOptions.map(({ view, label, icon }) => (
        <button
          key={view}
          onClick={() => onViewChange(view)}
          className={`flex-1 sm:flex-none sm:w-auto flex items-center justify-center space-x-2 px-3 sm:px-4 py-2 rounded font-bold transition-colors ${
            currentView === view
              ? 'bg-white dark:bg-zinc-800 text-blue-600 dark:text-amber-500'
              : 'text-zinc-500 dark:text-gray-300 hover:bg-zinc-200 dark:hover:bg-zinc-900'
          }`}
          aria-current={currentView === view ? 'page' : undefined}
        >
          {icon}
          <span className="hidden sm:inline">{label}</span>
        </button>
      ))}
    </nav>
  );
};

export default ViewSwitcher;