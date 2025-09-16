import React, { useState, useEffect, useMemo, useCallback } from 'react';
import type { Task, Routine, Day, View, DailyLog, TaskHistory, DailyPlan, Mood, MoodLog, UserProfile, ProfileHistoryEntry, ChatMessage, ProcrastinationLog } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import Header from './components/Header';
import ViewSwitcher from './components/ViewSwitcher';
import RoutineSection from './components/RoutineSection';
import WeeklyView from './components/WeeklyView';
import MonthlyView from './components/MonthlyView';
import DayPlannerView from './components/DayPlannerView';
import MoodTracker from './components/MoodTracker';
import ProfileView from './components/ProfileView';
import ChatView from './components/ChatView';
import LoginView from './components/LoginView';
import DailySummaryModal from './components/DailySummaryModal';
import MantraModal from './components/MantraModal';
import { PlusIcon, RobotIcon } from './components/Icons';
import { getLocalDateKey, dayAbbreviations } from './utils/dateUtils';

const daysOfWeek: Day[] = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

const emptyPlan: DailyPlan = {
  mainGoal: '',
  potentialObstacles: '',
  whatWentWell: '',
  whatCouldBeBetter: '',
  gratefulFor: ''
};

const initialProfile: UserProfile = {
  name: '',
  dob: '',
  height: 0,
  bodyType: '',
  gender: '',
  mantra: '',
  profilePicture: '',
  bodyPicture: '',
  measurements: {
    weight: 0, neck: 0, chest: 0, bicepsL: 0, bicepsR: 0, waist: 0, hips: 0, thighL: 0, thighR: 0, calfL: 0, calfR: 0,
  }
}

type Theme = 'light' | 'dark';

const App: React.FC = () => {
  const [routines, setRoutines] = useLocalStorage<Routine[]>('routines', []);
  const [tasks, setTasks] = useLocalStorage<Task[]>('tasks', []);
  const [history, setHistory] = useLocalStorage<Record<string, DailyLog>>('history', {});
  const [taskHistory, setTaskHistory] = useLocalStorage<TaskHistory>('taskHistory', {});
  const [procrastinationLog, setProcrastinationLog] = useLocalStorage<ProcrastinationLog>('procrastinationLog', {});
  const [dailyPlans, setDailyPlans] = useLocalStorage<Record<string, DailyPlan>>('dailyPlans', {});
  const [moodLog, setMoodLog] = useLocalStorage<MoodLog>('moodLog', {});
  const [userProfile, setUserProfile] = useLocalStorage<UserProfile>('userProfile', initialProfile);
  const [profileHistory, setProfileHistory] = useLocalStorage<ProfileHistoryEntry[]>('profileHistory', []);
  const [chatMessages, setChatMessages] = useLocalStorage<ChatMessage[]>('chatMessages', []);
  const [view, setView] = useState<View>('today');
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showMantra, setShowMantra] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [theme, setTheme] = useLocalStorage<Theme>('theme', 'dark');
  const [summaryModalData, setSummaryModalData] = useState<{completed: Task[], postponed: Task[]} | null>(null);
  
  const [isAddingRoutine, setIsAddingRoutine] = useState(false);
  const [newRoutineName, setNewRoutineName] = useState("");
  const [newRoutineType, setNewRoutineType] = useState<'recurring' | 'single'>('recurring');
  
  // Date calculations are now inside the component to ensure they are always fresh and local.
  const now = new Date();
  const todayKey = getLocalDateKey(now);
  const todayDay = dayAbbreviations[now.getDay()];

  const [newRoutineDate, setNewRoutineDate] = useState(todayKey);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
  }, [theme]);

  useEffect(() => {
    // One-time migration for tasks that don't have an order property
    const needsMigration = tasks.some(t => t.order === undefined);
    if (needsMigration) {
        console.log("Migrating tasks to include order property...");
        const tasksByRoutine = tasks.reduce((acc, task) => {
            if (!acc[task.routineId]) {
                acc[task.routineId] = [];
            }
            acc[task.routineId].push(task);
            return acc;
        }, {} as Record<string, Omit<Task, 'order'>[]>);

        const migratedTasks = Object.values(tasksByRoutine).flatMap(routineTasks => 
            routineTasks.map((task, index) => ({
                ...task,
                order: (task as Task).order ?? index
            }))
        );
        setTasks(migratedTasks);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const routinesForToday = useMemo(() => {
    return routines.filter(r => {
      if (r.type === 'single') {
        return r.date === todayKey;
      }
      return r.days.includes(todayDay);
    });
  }, [routines, todayDay, todayKey]);

  const todaysTasks = useMemo(() => {
    const todaysRoutineIds = routinesForToday.map(r => r.id);
    return tasks.filter(t => todaysRoutineIds.includes(t.routineId));
  }, [routinesForToday, tasks]);

  const completedCount = useMemo(() => todaysTasks.filter(t => t.completed).length, [todaysTasks]);
  const totalCount = useMemo(() => todaysTasks.length, [todaysTasks]);

  useEffect(() => {
    const todaysRoutineIds = routinesForToday.map(r => r.id);
    const relevantTasks = tasks.filter(t => todaysRoutineIds.includes(t.routineId));
    const newCompleted = relevantTasks.filter(t => t.completed).length;
    const newTotal = relevantTasks.length;

    if (history[todayKey]?.completed !== newCompleted || history[todayKey]?.total !== newTotal) {
      setHistory(prev => ({ ...prev, [todayKey]: { completed: newCompleted, total: newTotal } }));
    }
  }, [tasks, routinesForToday, history, setHistory, todayKey]);
  
  useEffect(() => {
    const lastVisit = localStorage.getItem('lastVisit');
    if (lastVisit && lastVisit !== todayKey) {
        // --- Procrastination Logic ---
        const yesterdayDate = new Date();
        yesterdayDate.setDate(yesterdayDate.getDate() - 1);
        const yesterdayKey = getLocalDateKey(yesterdayDate);
        const yesterdayDay = dayAbbreviations[yesterdayDate.getDay()];

        const routinesForYesterday = routines.filter(r => 
            (r.type === 'single' && r.date === yesterdayKey) || 
            (r.type === 'recurring' && r.days.includes(yesterdayDay))
        );
        const routineIdsForYesterday = routinesForYesterday.map(r => r.id);
        const tasksForYesterday = tasks.filter(t => routineIdsForYesterday.includes(t.routineId));

        const completedTasks: Task[] = [];
        const postponedTasks: Task[] = [];

        tasksForYesterday.forEach(task => {
            const wasCompleted = taskHistory[task.id]?.[yesterdayKey] === true;
            if (wasCompleted) {
                completedTasks.push(task);
            } else {
                postponedTasks.push(task);
                setProcrastinationLog(prev => {
                    const existing = prev[task.id] || [];
                    if (!existing.includes(yesterdayKey)) {
                       return { ...prev, [task.id]: [...existing, yesterdayKey] };
                    }
                    return prev;
                });
            }
        });

        if (tasksForYesterday.length > 0) {
            setSummaryModalData({ completed: completedTasks, postponed: postponedTasks });
        }
        
        // Reset tasks for today
        setTasks(prevTasks => prevTasks.map(task => ({ ...task, completed: false })));
    }
    localStorage.setItem('lastVisit', todayKey);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogin = (user: string, pass: string) => {
    if (user === 'Vincent' && pass === '74465598') {
      setIsAuthenticated(true);
      setLoginError(null);
      if (userProfile.mantra) {
        setShowMantra(true);
      }
    } else {
      setLoginError('Usuario o contraseña incorrectos.');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
  };

  const handleSaveNewRoutine = () => {
    if (newRoutineName.trim()) {
      const newRoutine: Routine = {
        id: crypto.randomUUID(),
        name: newRoutineName.trim(),
        type: newRoutineType,
        days: newRoutineType === 'recurring' ? daysOfWeek : [],
        date: newRoutineType === 'single' ? newRoutineDate : undefined
      };
      setRoutines(prev => [...prev, newRoutine]);
      setIsAddingRoutine(false);
      setNewRoutineName("");
      setNewRoutineType('recurring');
      setNewRoutineDate(todayKey);
    }
  };
  
  const resetAddRoutineForm = () => {
      setIsAddingRoutine(false);
      setNewRoutineName("");
      setNewRoutineType('recurring');
      setNewRoutineDate(todayKey);
  }

  const handleDeleteRoutine = (id: string) => {
    if (window.confirm("¿Seguro que quieres eliminar esta rutina y todas sus tareas?")) {
      const tasksToDelete = tasks.filter(t => t.routineId === id).map(t => t.id);
      setRoutines(routines.filter(r => r.id !== id));
      setTasks(tasks.filter(t => t.routineId !== id));
      setTaskHistory(prev => {
          const newHistory = {...prev};
          tasksToDelete.forEach(taskId => delete newHistory[taskId]);
          return newHistory;
      });
      setProcrastinationLog(prev => {
          const newLog = {...prev};
          tasksToDelete.forEach(taskId => delete newLog[taskId]);
          return newLog;
      });
    }
  };

  const handleUpdateRoutine = (updatedRoutine: Routine) => {
    setRoutines(routines.map(r => r.id === updatedRoutine.id ? updatedRoutine : r));
  };
  
  const handleAddTask = (routineId: string, text: string, time?: string, tags?: string[]) => {
    const tasksInRoutine = tasks.filter(t => t.routineId === routineId);
    const maxOrder = tasksInRoutine.reduce((max, task) => Math.max(max, task.order), -1);

    const newTask: Task = { 
      id: crypto.randomUUID(), 
      text, 
      completed: false, 
      routineId, 
      time, 
      tags,
      order: maxOrder + 1 
    };
    setTasks(prevTasks => [...prevTasks, newTask]);
  };

  const handleUpdateTask = (updatedTask: Task) => {
    setTasks(tasks.map(task => (task.id === updatedTask.id ? updatedTask : task)));
  };

  const handleReorderTasks = (routineId: string, draggedTaskId: string, targetTaskId: string, position: 'top' | 'bottom') => {
    setTasks(currentTasks => {
        const otherTasks = currentTasks.filter(t => t.routineId !== routineId);
        const routineTasks = currentTasks
            .filter(t => t.routineId === routineId)
            .sort((a, b) => a.order - b.order);

        const draggedIndex = routineTasks.findIndex(t => t.id === draggedTaskId);
        if (draggedIndex === -1) return currentTasks; 

        const [draggedItem] = routineTasks.splice(draggedIndex, 1);

        let targetIndex = routineTasks.findIndex(t => t.id === targetTaskId);
        if (targetIndex === -1) {
            routineTasks.push(draggedItem);
        } else {
             if (position === 'bottom') {
                targetIndex += 1;
            }
            routineTasks.splice(targetIndex, 0, draggedItem);
        }
        
        const updatedRoutineTasks = routineTasks.map((task, index) => ({
            ...task,
            order: index
        }));

        return [...otherTasks, ...updatedRoutineTasks];
    });
  };
  
  const handleToggleTask = (id: string) => {
    let newCompletedStatus = false;
    setTasks(tasks.map(task => {
      if (task.id === id) {
        newCompletedStatus = !task.completed;
        return { ...task, completed: newCompletedStatus };
      }
      return task;
    }));
    
    setTaskHistory(prev => ({
        ...prev,
        [id]: {
            ...prev[id],
            [todayKey]: newCompletedStatus
        }
    }));

    // If the task is now completed, remove today's procrastination entry if it exists.
    if (newCompletedStatus) {
      setProcrastinationLog(prev => {
        if (prev[id]?.includes(todayKey)) {
          const newLogs = { ...prev };
          newLogs[id] = newLogs[id].filter(date => date !== todayKey);
          if (newLogs[id].length === 0) {
              delete newLogs[id];
          }
          return newLogs;
        }
        return prev;
      });
    }
  };

  const handlePostponeTask = (id: string) => {
    // 1. Log the procrastination
    setProcrastinationLog(prev => {
        const existing = prev[id] || [];
        if (!existing.includes(todayKey)) {
            return { ...prev, [id]: [...existing, todayKey] };
        }
        return prev;
    });

    // 2. Ensure task is un-checked in state and history
    setTasks(prevTasks => prevTasks.map(task => 
        task.id === id ? { ...task, completed: false } : task
    ));
    setTaskHistory(prev => ({
        ...prev,
        [id]: {
            ...prev[id],
            [todayKey]: false
        }
    }));
  };
  
  const handleDeleteTask = (id: string) => {
    setTasks(tasks.filter(task => task.id !== id));
    setTaskHistory(prev => {
        const newHistory = {...prev};
        delete newHistory[id];
        return newHistory;
    });
    setProcrastinationLog(prev => {
        const newLog = {...prev};
        delete newLog[id];
        return newLog;
    });
  };

  const getStreakForTask = useCallback((taskId: string): number => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return 0;
    
    const routine = routines.find(r => r.id === task.routineId);
    if (!routine) return 0;

    let streak = 0;
    let currentDate = new Date();

    const todayIsScheduled = routine.type === 'single' ? routine.date === todayKey : routine.days.includes(todayDay);
    if (todayIsScheduled && !task.completed) {
        // Today is not completed, check if yesterday was the end of a streak.
        currentDate.setDate(currentDate.getDate() - 1);
    }
    
    while (true) {
        const dateKey = getLocalDateKey(currentDate);
        const dayOfWeek = dayAbbreviations[currentDate.getDay()];
        const isToday = dateKey === todayKey;

        const isScheduled = routine.type === 'single' ? routine.date === dateKey : routine.days.includes(dayOfWeek);

        if (isScheduled) {
            const isCompleted = isToday ? task.completed : taskHistory[taskId]?.[dateKey] === true;
            if (isCompleted) {
                streak++;
            } else {
                break;
            }
        }
        
        currentDate.setDate(currentDate.getDate() - 1);
        if (streak > 3650) break; 
        
        if(!taskHistory[taskId] || !Object.keys(taskHistory[taskId]).some(d => d <= dateKey)) {
            break;
        }
    }

    return streak;
  }, [tasks, routines, taskHistory, todayDay, todayKey]);

  const handleUpdatePlan = (plan: Partial<DailyPlan>) => {
      setDailyPlans(prev => ({
          ...prev,
          [todayKey]: {
              ...(prev[todayKey] || emptyPlan),
              ...plan
          }
      }));
  };

  const handleSetMood = (mood: Mood) => {
    setMoodLog(prev => ({ ...prev, [todayKey]: mood }));
  };
  
  const handleUpdateProfile = (profile: UserProfile) => {
    setUserProfile(profile);

    const today = new Date();
    const currentMonthKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;

    setProfileHistory(prevHistory => {
        const historyCopy = [...prevHistory];
        const entryIndex = historyCopy.findIndex(entry => entry.date === currentMonthKey);

        const newEntry: ProfileHistoryEntry = {
            date: currentMonthKey,
            profile: profile
        };

        if (entryIndex > -1) {
            historyCopy[entryIndex] = newEntry;
        } else {
            historyCopy.push(newEntry);
        }
        
        historyCopy.sort((a, b) => b.date.localeCompare(a.date));

        return historyCopy;
    });
  }
  
  if (!isAuthenticated) {
    return <LoginView onLogin={handleLogin} error={loginError} />;
  }
  
  if (showMantra && userProfile.mantra) {
      return <MantraModal mantra={userProfile.mantra} onClose={() => setShowMantra(false)} />;
  }

  return (
    <div className="min-h-screen">
      {summaryModalData && (
          <DailySummaryModal
              summary={summaryModalData}
              onClose={() => setSummaryModalData(null)}
          />
      )}
      <div className="container mx-auto max-w-2xl p-4 sm:p-6">
        <Header completedCount={completedCount} totalCount={totalCount} />
        <ViewSwitcher currentView={view} onViewChange={setView} />
        
        <main>
          {view === 'today' && (
            <div>
              <MoodTracker currentMood={moodLog[todayKey]} onSetMood={handleSetMood} />

              {routinesForToday.map(routine => (
                <RoutineSection
                  key={routine.id}
                  routine={routine}
                  tasks={tasks.filter(task => task.routineId === routine.id)}
                  onToggleTask={handleToggleTask}
                  onDeleteTask={handleDeleteTask}
                  onAddTask={handleAddTask}
                  onUpdateTask={handleUpdateTask}
                  onUpdateRoutine={handleUpdateRoutine}
                  onDeleteRoutine={handleDeleteRoutine}
                  getStreakForTask={getStreakForTask}
                  onPostponeTask={handlePostponeTask}
                  procrastinationLog={procrastinationLog}
                  todayKey={todayKey}
                  onReorderTasks={handleReorderTasks}
                />
              ))}
              <div className="mt-6 flex flex-col items-center">
                {isAddingRoutine ? (
                  <div className="w-full max-w-md p-4 bg-white dark:bg-zinc-950 rounded-md border border-zinc-300 dark:border-zinc-800 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-zinc-700 dark:text-gray-200 mb-2">Tipo de Rutina</label>
                        <div className="flex bg-zinc-200 dark:bg-black/50 p-1 rounded-md">
                            <button onClick={() => setNewRoutineType('recurring')} className={`w-1/2 py-1 text-sm font-semibold rounded-md ${newRoutineType === 'recurring' ? 'bg-zinc-300 dark:bg-zinc-800 text-blue-600 dark:text-amber-500' : 'text-zinc-500 dark:text-gray-300'}`}>Recurrente</button>
                            <button onClick={() => setNewRoutineType('single')} className={`w-1/2 py-1 text-sm font-semibold rounded-md ${newRoutineType === 'single' ? 'bg-zinc-300 dark:bg-zinc-800 text-blue-600 dark:text-amber-500' : 'text-zinc-500 dark:text-gray-300'}`}>Un día</button>
                        </div>
                    </div>
                    <div>
                        <label htmlFor="routine-name" className="block text-sm font-medium text-zinc-700 dark:text-gray-200">Nombre</label>
                         <input
                          id="routine-name"
                          type="text"
                          value={newRoutineName}
                          onChange={(e) => setNewRoutineName(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleSaveNewRoutine()}
                          placeholder="Ej. Disciplina Matutina"
                          className="mt-1 w-full p-2 border border-zinc-300 dark:border-zinc-700 rounded-md focus:ring-2 focus:ring-blue-500 dark:focus:ring-amber-500 bg-zinc-100 dark:bg-zinc-900 text-zinc-900 dark:text-gray-100"
                          autoFocus
                        />
                         <div className="flex space-x-2 mt-2">
                            {['Mañana', 'Tarde', 'Noche'].map(name => (
                                <button key={name} onClick={() => setNewRoutineName(`Rutina de ${name}`)} className="px-2 py-1 text-xs bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-gray-200 rounded-md hover:bg-zinc-300 dark:hover:bg-zinc-700">
                                    {name}
                                </button>
                            ))}
                        </div>
                    </div>
                   
                    {newRoutineType === 'single' && (
                         <div>
                            <label htmlFor="routine-date" className="block text-sm font-medium text-zinc-700 dark:text-gray-200">Fecha</label>
                            <input
                                id="routine-date"
                                type="date"
                                value={newRoutineDate}
                                onChange={(e) => setNewRoutineDate(e.target.value)}
                                className="mt-1 w-full p-2 border border-zinc-300 dark:border-zinc-700 rounded-md focus:ring-2 focus:ring-blue-500 dark:focus:ring-amber-500 bg-zinc-100 dark:bg-zinc-900 text-zinc-900 dark:text-gray-100"
                            />
                        </div>
                    )}
                    <div className="flex justify-end space-x-2 pt-2">
                      <button onClick={resetAddRoutineForm} className="bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-gray-100 px-4 py-2 rounded-md hover:bg-zinc-300 dark:hover:bg-zinc-700 font-bold">Cancelar</button>
                      <button onClick={handleSaveNewRoutine} className="bg-blue-600 dark:bg-amber-600 text-white px-4 py-2 rounded-md hover:bg-blue-500 dark:hover:bg-amber-500 font-bold">Guardar</button>
                    </div>
                  </div>
                ) : (
                  <button
                      onClick={() => setIsAddingRoutine(true)}
                      className="flex items-center space-x-2 bg-white dark:bg-zinc-950 text-blue-600 dark:text-amber-500 px-4 py-2 rounded-md border border-zinc-300 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 font-bold"
                  >
                      <PlusIcon />
                      <span>Añadir Rutina</span>
                  </button>
                )}
                 {routines.length > 0 && routinesForToday.length === 0 && !isAddingRoutine && (
                    <p className="mt-4 text-zinc-500 dark:text-gray-400">Ninguna disciplina programada para hoy. Enfócate o ajusta tu plan.</p>
                )}
                 {routines.length === 0 && !isAddingRoutine && (
                    <p className="mt-4 text-zinc-500 dark:text-gray-400 text-center">El viaje de mil millas comienza con un solo paso. Crea tu primera rutina.</p>
                )}
              </div>
            </div>
          )}
          {view === 'week' && <WeeklyView history={history} routines={routines} tasks={tasks} moodLog={moodLog} getStreakForTask={getStreakForTask} />}
          {view === 'month' && <MonthlyView history={history} moodLog={moodLog} />}
          {view === 'planner' && <DayPlannerView plan={dailyPlans[todayKey] || emptyPlan} onUpdate={handleUpdatePlan} />}
          {view === 'profile' && <ProfileView profile={userProfile} onUpdate={handleUpdateProfile} tasks={tasks} taskHistory={taskHistory} history={profileHistory} onLogout={handleLogout} theme={theme} setTheme={setTheme} procrastinationLog={procrastinationLog} getStreakForTask={getStreakForTask} />}
        </main>
      </div>
      
      {!isChatOpen && (
        <button
            onClick={() => setIsChatOpen(true)}
            className="fixed bottom-6 right-6 bg-blue-600 dark:bg-amber-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-500 dark:hover:bg-amber-500 transition-transform transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-amber-500 focus:ring-offset-2 z-40 focus:ring-offset-zinc-200 dark:focus:ring-offset-black"
            aria-label="Abrir chat con el Mentor"
        >
            <RobotIcon />
        </button>
      )}

      {isChatOpen && (
          <ChatView
              profile={userProfile}
              routines={routines}
              tasks={todaysTasks}
              dailyPlan={dailyPlans[todayKey] || emptyPlan}
              mood={moodLog[todayKey]}
              messages={chatMessages}
              setMessages={setChatMessages}
              onClose={() => setIsChatOpen(false)}
              procrastinationLog={procrastinationLog}
              allTasks={tasks}
          />
      )}
    </div>
  );
};

export default App;