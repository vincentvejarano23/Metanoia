import React from 'react';

interface HeaderProps {
  completedCount: number;
  totalCount: number;
}

const Header: React.FC<HeaderProps> = ({ completedCount, totalCount }) => {
  const progressPercentage = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return (
    <header className="bg-white dark:bg-zinc-950 p-4 sm:p-6 rounded-md border border-zinc-200 dark:border-zinc-800">
      <div className="relative text-center mb-4">
        <h1 className="text-4xl font-bold font-display text-zinc-900 dark:text-white tracking-wider">Tu Ciudadela Interior</h1>
      </div>
      <div className="flex justify-between items-center mb-2 font-bold text-zinc-600 dark:text-gray-300">
        <span>Progreso Diario</span>
        <span>{completedCount} / {totalCount}</span>
      </div>
      <div className="w-full bg-zinc-200 dark:bg-zinc-800 rounded-full h-2.5 border border-zinc-300 dark:border-zinc-700">
        <div 
          className="bg-blue-500 dark:bg-amber-500 h-2 rounded-full transition-all duration-500 ease-out" 
          style={{ width: `${progressPercentage}%` }}>
        </div>
      </div>
    </header>
  );
};

export default Header;