import React from 'react';
import type { DailyLog, Routine, Task, Day, MoodLog, Mood } from '../types';
import { FireIcon } from './Icons';
import { getLocalDateKey } from '../utils/dateUtils';

interface WeeklyViewProps {
  history: Record<string, DailyLog>;
  routines: Routine[];
  tasks: Task[];
  moodLog: MoodLog;
  getStreakForTask: (taskId: string) => number;
}

const dayMap: Record<number, Day> = { 1: 'L', 2: 'M', 3: 'X', 4: 'J', 5: 'V', 6: 'S', 0: 'D' };
const moodEmojis: Record<Mood, string> = {
  great: '😄',
  good: '😊',
  okay: '😐',
  bad: '😕',
  awful: '😩',
};

const getTagColor = (tag: string) => {
  switch (tag.toLowerCase()) {
    case 'mente': return 'bg-blue-100 text-blue-800 border border-blue-200 dark:bg-blue-900/50 dark:text-blue-300 dark:border-blue-700';
    case 'cuerpo': return 'bg-green-100 text-green-800 border border-green-200 dark:bg-green-900/50 dark:text-green-300 dark:border-green-700';
    case 'espíritu': return 'bg-purple-100 text-purple-800 border border-purple-200 dark:bg-purple-900/50 dark:text-purple-300 dark:border-purple-700';
    case 'trabajo': return 'bg-yellow-100 text-yellow-800 border border-yellow-200 dark:bg-yellow-900/50 dark:text-yellow-300 dark:border-yellow-700';
    case 'hogar': return 'bg-indigo-100 text-indigo-800 border border-indigo-200 dark:bg-indigo-900/50 dark:text-indigo-300 dark:border-indigo-700';
    case 'ocio': return 'bg-pink-100 text-pink-800 border border-pink-200 dark:bg-pink-900/50 dark:text-pink-300 dark:border-pink-700';
    default: return 'bg-zinc-200 text-zinc-800 border border-zinc-300 dark:bg-zinc-700/50 dark:text-gray-200 dark:border-zinc-600';
  }
};

const getMoodColorInfo = (mood?: Mood): { bg: string; text: string; label: string } => {
    if (!mood) return { bg: 'bg-zinc-200 dark:bg-zinc-900/50', text: 'text-zinc-700 dark:text-gray-200', label: '' };
    switch (mood) {
        case 'great': return { bg: 'bg-green-100 dark:bg-green-900/50', text: 'text-green-800 dark:text-green-300', label: 'Genial' };
        case 'good': return { bg: 'bg-blue-100 dark:bg-blue-900/50', text: 'text-blue-800 dark:text-blue-300', label: 'Bien' };
        case 'okay': return { bg: 'bg-yellow-100 dark:bg-yellow-900/50', text: 'text-yellow-800 dark:text-yellow-300', label: 'Normal' };
        case 'bad': return { bg: 'bg-orange-100 dark:bg-orange-900/50', text: 'text-orange-800 dark:text-orange-300', label: 'Mal' };
        case 'awful': return { bg: 'bg-red-100 dark:bg-red-900/50', text: 'text-red-800 dark:text-red-300', label: 'Fatal' };
        default: return { bg: 'bg-zinc-200 dark:bg-zinc-700/50', text: 'text-zinc-700 dark:text-gray-200', label: '' };
    }
};


const WeeklyView: React.FC<WeeklyViewProps> = ({ history, routines, tasks, moodLog, getStreakForTask }) => {
  const today = new Date();
  const weekDates: { date: Date; key: string }[] = [];
  const startOfWeek = today.getDate() - (today.getDay() === 0 ? 6 : today.getDay() - 1);
  
  for (let i = 0; i < 7; i++) {
    const date = new Date(today.getFullYear(), today.getMonth(), startOfWeek + i);
    weekDates.push({ date, key: getLocalDateKey(date) });
  }

  const getDayAbreviation = (date: Date): string => {
    const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    return days[date.getDay()];
  };

  const getTasksForDate = (date: Date, dateKey: string): Task[] => {
    const dayOfWeek = dayMap[date.getDay()];
    const routineIdsForDay = routines.filter(r => {
        if (r.type === 'single') {
            return r.date === dateKey;
        }
        return r.days.includes(dayOfWeek);
    }).map(r => r.id);

    const tasksForDay = tasks.filter(t => routineIdsForDay.includes(t.routineId));
    
    return tasksForDay.sort((a, b) => {
      if (a.time && b.time) return a.time.localeCompare(b.time);
      if (a.time) return -1;
      if (b.time) return 1;
      return 0;
    });
  };

  return (
    <div className="bg-white dark:bg-zinc-950 p-4 sm:p-6 rounded-md border border-zinc-200 dark:border-zinc-800 space-y-8">
      {/* Bar Chart Section */}
      <div>
        <h2 className="text-2xl font-bold font-display text-zinc-900 dark:text-white mb-4 text-center">Progreso Semanal</h2>
        <div className="flex justify-around items-end h-48 space-x-2">
          {weekDates.map(({ date, key }) => {
            const log = history[key];
            const percentage = log && log.total > 0 ? (log.completed / log.total) * 100 : 0;
            return (
              <div key={key} className="flex flex-col items-center flex-1 h-full">
                <div className="w-full h-full flex items-end">
                  <div
                    className="w-full bg-blue-500 dark:bg-amber-600 rounded-t-sm transition-all duration-500 ease-out"
                    style={{ height: `${percentage}%` }}
                    title={`${Math.round(percentage)}% completado`}
                  ></div>
                </div>
                <span className="text-sm font-medium text-zinc-500 dark:text-gray-300 mt-2">{getDayAbreviation(date)}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Kanban Board Section */}
      <div>
        <h2 className="text-2xl font-bold font-display text-zinc-900 dark:text-white mb-4 text-center">Plan Semanal</h2>
        <div className="flex overflow-x-auto space-x-4 pb-4">
          {weekDates.map(({date, key}) => {
            const tasksForDay = getTasksForDate(date, key);
            const dayName = date.toLocaleDateString('es-ES', { weekday: 'long' });
            const mood = moodLog[key];
            const moodInfo = getMoodColorInfo(mood);
            const isToday = key === getLocalDateKey(new Date());

            return (
              <div key={key} className={`flex-shrink-0 w-64 bg-zinc-50 dark:bg-black/50 rounded-md flex flex-col ${isToday ? 'border-2 border-blue-500 dark:border-amber-500' : 'border border-zinc-200 dark:border-zinc-800'}`}>
                <div className={`p-3 rounded-t-md text-center transition-colors border-b ${isToday ? 'border-blue-500 dark:border-amber-500' : 'border-zinc-200 dark:border-zinc-800'} ${moodInfo.bg}`}>
                    <h3 className={`font-bold capitalize ${moodInfo.text}`}>{dayName}</h3>
                    <p className="text-xs text-zinc-500 dark:text-gray-300">{date.getDate()}</p>
                     {mood && (
                        <div className={`mt-2 flex items-center justify-center space-x-2 text-sm font-medium ${moodInfo.text}`}>
                            <span className="text-lg">{moodEmojis[mood]}</span>
                            <span>{moodInfo.label}</span>
                        </div>
                    )}
                </div>
                <div className="space-y-2 p-3 overflow-y-auto flex-1">
                  {tasksForDay.length > 0 ? (
                    tasksForDay.map(task => {
                      const streak = getStreakForTask(task.id);
                      return (
                        <div key={task.id} className="bg-white dark:bg-zinc-900 p-2 rounded text-sm text-zinc-800 dark:text-gray-200 border border-zinc-200 dark:border-zinc-800">
                          <div className="flex justify-between items-start">
                            <div className="flex-grow mr-2">
                              {task.time && <span className="font-mono text-xs bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-gray-300 rounded px-1 py-0.5 mr-1.5">{task.time}</span>}
                              {task.text}
                              {task.tags && task.tags.length > 0 && (
                                <div className="mt-1 flex flex-wrap gap-1">
                                    {task.tags.map(tag => (
                                        <span key={tag} className={`px-2 py-0.5 text-xs font-semibold rounded-full ${getTagColor(tag)}`}>
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                              )}
                            </div>
                            {streak > 0 && (
                              <div className="flex items-center space-x-1 text-orange-500 dark:text-amber-500 flex-shrink-0" title={`${streak} días de racha`}>
                                  <FireIcon />
                                  <span className="font-bold text-xs">{streak}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="flex items-center justify-center h-full">
                         <p className="text-sm text-zinc-400 dark:text-gray-500 text-center py-4">Sin tareas.</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default WeeklyView;