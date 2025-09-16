

import React from 'react';
import type { Day } from '../types';

interface DaySelectorProps {
  selectedDays: Day[];
  onDayChange: (days: Day[]) => void;
}

const daysOfWeek: Day[] = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

const DaySelector: React.FC<DaySelectorProps> = ({ selectedDays, onDayChange }) => {
  const handleDayClick = (day: Day) => {
    const newSelectedDays = selectedDays.includes(day)
      ? selectedDays.filter(d => d !== day)
      : [...selectedDays, day];
    onDayChange(newSelectedDays);
  };

  return (
    <div className="flex space-x-1 mt-2">
      {daysOfWeek.map(day => (
        <button
          key={day}
          onClick={() => handleDayClick(day)}
          className={`w-7 h-7 flex items-center justify-center rounded-full text-xs font-bold transition-colors ${
            selectedDays.includes(day)
              ? 'bg-blue-600 dark:bg-amber-600 text-white'
              : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-gray-300 hover:bg-zinc-300 dark:hover:bg-zinc-700'
          }`}
        >
          {day}
        </button>
      ))}
    </div>
  );
};

export default DaySelector;