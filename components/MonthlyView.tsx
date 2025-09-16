import React, { useState } from 'react';
import type { DailyLog, Mood, MoodLog } from '../types';
import { ChevronLeftIcon, ChevronRightIcon } from './Icons';
import { getLocalDateKey } from '../utils/dateUtils';

interface MonthlyViewProps {
  history: Record<string, DailyLog>;
  moodLog: MoodLog;
}

const moodEmojis: Record<Mood, string> = {
  great: '😄',
  good: '😊',
  okay: '😐',
  bad: '😕',
  awful: '😩',
};

const moodLabels: Record<Mood, string> = {
  great: 'Genial',
  good: 'Bien',
  okay: 'Normal',
  bad: 'Mal',
  awful: 'Fatal',
};

const getProgressColorClass = (percentage: number | null): string => {
    if (percentage === null) return 'bg-zinc-100 dark:bg-zinc-900';
    if (percentage < 1) return 'bg-red-100 dark:bg-red-900/40';
    if (percentage < 34) return 'bg-blue-100 dark:bg-amber-900/40';
    if (percentage < 67) return 'bg-blue-200 dark:bg-amber-800/50';
    if (percentage < 100) return 'bg-blue-300 dark:bg-amber-700/60';
    return 'bg-blue-500 dark:bg-amber-500/70';
};

const legendItems = [
    { label: '0%', color: 'bg-red-100 dark:bg-red-900/40' },
    { label: '1-33%', color: 'bg-blue-100 dark:bg-amber-900/40' },
    { label: '34-66%', color: 'bg-blue-200 dark:bg-amber-800/50' },
    { label: '67-99%', color: 'bg-blue-300 dark:bg-amber-700/60' },
    { label: '100%', color: 'bg-blue-500 dark:bg-amber-500/70' },
    { label: 'Sin datos', color: 'bg-zinc-100 dark:bg-zinc-900' },
];


const MonthlyView: React.FC<MonthlyViewProps> = ({ history, moodLog }) => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const weekDayNames = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

    const todayKey = getLocalDateKey(new Date());

    const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const lastDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);

    const startingDay = (firstDayOfMonth.getDay() + 6) % 7;
    const daysInMonth = lastDayOfMonth.getDate();

    const calendarDays = Array.from({ length: startingDay }, () => null)
        .concat(Array.from({ length: daysInMonth }, (_, i) => 
            new Date(currentDate.getFullYear(), currentDate.getMonth(), i + 1))
        );

    const changeMonth = (offset: number) => {
        setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + offset, 1));
    };

    const monthName = currentDate.toLocaleString('es-ES', { month: 'long' });
    const year = currentDate.getFullYear();

    return (
        <div className="bg-white dark:bg-zinc-950 p-4 sm:p-6 rounded-md border border-zinc-200 dark:border-zinc-800">
            <div className="flex justify-between items-center mb-4">
                <button onClick={() => changeMonth(-1)} className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800" aria-label="Mes anterior"><ChevronLeftIcon /></button>
                <h2 className="text-2xl font-bold font-display text-zinc-900 dark:text-white capitalize">{monthName} {year}</h2>
                <button onClick={() => changeMonth(1)} className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800" aria-label="Mes siguiente"><ChevronRightIcon /></button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center">
                {weekDayNames.map(day => (
                    <div key={day} className="font-semibold text-sm text-zinc-500 dark:text-gray-300 py-2">{day}</div>
                ))}
                {calendarDays.map((day, index) => {
                    if (!day) return <div key={`empty-${index}`}></div>;
                    const dateKey = getLocalDateKey(day);
                    const log = history[dateKey];
                    const mood = moodLog[dateKey];
                    const percentage = log && log.total > 0 ? (log.completed / log.total) * 100 : log ? 0 : null;
                    const isToday = dateKey === todayKey;

                    let tooltip = day.toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });
                    if (log) {
                        tooltip += `\nCompletado: ${log.completed}/${log.total} (${Math.round(percentage ?? 0)}%)`;
                    }
                    if (mood) {
                        tooltip += `\nÁnimo: ${moodLabels[mood]}`;
                    }
                    
                    return (
                        <div 
                            key={dateKey} 
                            title={tooltip}
                            className={`h-12 sm:h-16 flex items-center justify-center rounded text-sm relative transition-all duration-200 border border-zinc-200/50 dark:border-zinc-800/50 ${getProgressColorClass(percentage)} ${isToday ? 'ring-2 ring-blue-500 dark:ring-amber-500 ring-offset-2 ring-offset-white dark:ring-offset-zinc-950' : ''}`}
                        >
                            <span className="font-bold text-zinc-800 dark:text-gray-100">{day.getDate()}</span>
                            {mood && <span className="absolute top-1 right-1 text-base sm:text-lg">{moodEmojis[mood]}</span>}
                        </div>
                    );
                })}
            </div>
            <div className="mt-6 flex flex-wrap justify-center items-center gap-x-4 gap-y-2 text-xs text-zinc-600 dark:text-gray-300">
                <span className="font-semibold">Leyenda:</span>
                {legendItems.map(item => (
                    <div key={item.label} className="flex items-center space-x-1.5">
                        <div className={`w-3 h-3 rounded-full ${item.color} border border-zinc-300 dark:border-zinc-700`}></div>
                        <span>{item.label}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default MonthlyView;