import React, { useState } from 'react';
import type { Routine, Task, ProcrastinationLog } from '../types';
import TaskItem from './TaskItem';
import DaySelector from './DaySelector';
import { PlusIcon, TrashIcon, ClipboardCopyIcon, CheckIcon } from './Icons';

interface RoutineSectionProps {
  routine: Routine;
  tasks: Task[];
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onAddTask: (routineId: string, text: string, time?: string, tags?: string[]) => void;
  onUpdateTask: (task: Task) => void;
  onUpdateRoutine: (routine: Routine) => void;
  onDeleteRoutine: (id: string) => void;
  getStreakForTask: (taskId: string) => number;
  onPostponeTask: (id: string) => void;
  procrastinationLog: ProcrastinationLog;
  todayKey: string;
  onReorderTasks: (routineId: string, draggedTaskId: string, targetTaskId: string, position: 'top' | 'bottom') => void;
}

const predefinedTags = ['Mente', 'Cuerpo', 'Espíritu', 'Trabajo', 'Hogar', 'Ocio'];

const RoutineSection: React.FC<RoutineSectionProps> = ({
  routine,
  tasks,
  onToggleTask,
  onDeleteTask,
  onAddTask,
  onUpdateTask,
  onUpdateRoutine,
  onDeleteRoutine,
  getStreakForTask,
  onPostponeTask,
  procrastinationLog,
  todayKey,
  onReorderTasks,
}) => {
  const [newTaskText, setNewTaskText] = useState('');
  const [newTaskTime, setNewTaskTime] = useState('');
  const [newTaskTags, setNewTaskTags] = useState('');
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<{ id: string; position: 'top' | 'bottom' } | null>(null);

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, taskId: string) => {
    e.dataTransfer.setData('text/plain', taskId);
    e.dataTransfer.effectAllowed = 'move';
    setDraggedItemId(taskId);
  };
  
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, taskId: string) => {
      e.preventDefault();
      if (taskId === draggedItemId) return;

      const rect = e.currentTarget.getBoundingClientRect();
      const middleY = rect.top + rect.height / 2;
      const position = e.clientY < middleY ? 'top' : 'bottom';

      if (dropTarget?.id !== taskId || dropTarget?.position !== position) {
        setDropTarget({ id: taskId, position });
      }
  };

  const handleDragLeave = () => {
      setDropTarget(null);
  };

  const handleDrop = (targetTaskId: string) => {
      if (draggedItemId && draggedItemId !== targetTaskId && dropTarget) {
          onReorderTasks(routine.id, draggedItemId, targetTaskId, dropTarget.position);
      }
      setDraggedItemId(null);
      setDropTarget(null);
  };
  
  const handleDragEnd = () => {
    setDraggedItemId(null);
    setDropTarget(null);
  }

  const handleAddTask = () => {
    if (newTaskText.trim()) {
      const tags = newTaskTags.split(',').map(t => t.trim()).filter(Boolean);
      onAddTask(routine.id, newTaskText.trim(), newTaskTime || undefined, tags);
      setNewTaskText('');
      setNewTaskTime('');
      setNewTaskTags('');
      setIsAddingTask(false);
    }
  };

  const addPredefinedTag = (tag: string) => {
    const currentTags = newTaskTags.split(',').map(t => t.trim());
    if (!currentTags.includes(tag)) {
        setNewTaskTags(prev => prev ? `${prev}, ${tag}` : tag);
    }
  }
  
  const sortedTasks = [...tasks].sort((a, b) => a.order - b.order);
  
  const formatDate = (dateString?: string) => {
    if (!dateString) return '';
    // Adding T00:00:00 to avoid timezone issues
    const date = new Date(`${dateString}T00:00:00`);
    return date.toLocaleDateString('es-ES', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });
  }

  const handleCopyTasks = () => {
    const tasksText = sortedTasks.map(task => {
        let line = task.text;
        if (task.time) {
            line += ` (Hora: ${task.time})`;
        }
        return line;
    }).join('\n');

    const fullText = `${routine.name}\n${tasksText}`;

    navigator.clipboard.writeText(fullText).then(() => {
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    }).catch(err => {
        console.error('Error al copiar las tareas: ', err);
        alert('No se pudieron copiar las tareas.');
    });
  };

  return (
    <div className="bg-white dark:bg-zinc-950 p-4 sm:p-6 rounded-md border border-zinc-200 dark:border-zinc-800 mb-6">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h2 className="text-xl font-bold font-display text-zinc-900 dark:text-gray-100">{routine.name}</h2>
          {routine.type === 'recurring' ? (
            <DaySelector
              selectedDays={routine.days}
              onDayChange={(days) => onUpdateRoutine({ ...routine, days })}
            />
          ) : (
             <p className="text-sm text-zinc-600 dark:text-gray-300 font-medium mt-1">{formatDate(routine.date)}</p>
          )}
        </div>
        <div className="flex items-center space-x-1 flex-shrink-0">
             <button
                onClick={handleCopyTasks}
                disabled={tasks.length === 0}
                className="text-zinc-500 dark:text-gray-400 hover:text-blue-500 dark:hover:text-amber-500 p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label={`Copiar tareas de ${routine.name}`}
                title={isCopied ? "¡Copiado!" : "Copiar tareas"}
            >
                {isCopied ? <CheckIcon /> : <ClipboardCopyIcon />}
            </button>
            <button
            onClick={() => onDeleteRoutine(routine.id)}
            className="text-zinc-500 dark:text-gray-400 hover:text-red-500 p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            aria-label={`Eliminar rutina ${routine.name}`}
            >
            <TrashIcon />
            </button>
        </div>
      </div>
      <div className="space-y-2 max-h-72 overflow-y-auto pr-2">
        {sortedTasks.map(task => (
          <TaskItem
            key={task.id}
            task={task}
            streak={getStreakForTask(task.id)}
            isPostponed={procrastinationLog[task.id]?.includes(todayKey)}
            onToggle={onToggleTask}
            onDelete={onDeleteTask}
            onUpdate={onUpdateTask}
            onPostpone={onPostponeTask}
            isDragging={draggedItemId === task.id}
            dropPosition={dropTarget?.id === task.id ? dropTarget.position : null}
            onDragStart={handleDragStart}
            onDragOver={(e) => handleDragOver(e, task.id)}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onDragEnd={handleDragEnd}
          />
        ))}
      </div>
      {isAddingTask ? (
        <div className="mt-4 p-3 bg-zinc-100 dark:bg-black/50 rounded-md border border-zinc-300 dark:border-zinc-800 space-y-3">
          <div className="flex flex-col sm:flex-row items-center space-y-2 sm:space-y-0 sm:space-x-2">
            <input
              type="text"
              value={newTaskText}
              onChange={(e) => setNewTaskText(e.target.value)}
              placeholder="Añadir nueva tarea..."
              className="flex-grow w-full p-2 border border-zinc-300 dark:border-zinc-700 rounded-md focus:ring-2 focus:ring-blue-500 dark:focus:ring-amber-500 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-gray-100"
              autoFocus
            />
            <input
              type="time"
              value={newTaskTime}
              onChange={(e) => setNewTaskTime(e.target.value)}
              className="w-full sm:w-auto p-2 border border-zinc-300 dark:border-zinc-700 rounded-md focus:ring-2 focus:ring-blue-500 dark:focus:ring-amber-500 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-gray-100"
            />
          </div>
          <div>
            <input
                type="text"
                value={newTaskTags}
                onChange={(e) => setNewTaskTags(e.target.value)}
                placeholder="Etiquetas (separadas por coma)"
                className="w-full p-2 border border-zinc-300 dark:border-zinc-700 rounded-md text-sm bg-white dark:bg-zinc-900 text-zinc-900 dark:text-gray-100"
            />
             <div className="flex flex-wrap gap-1 mt-2">
                {predefinedTags.map(tag => (
                    <button key={tag} onClick={() => addPredefinedTag(tag)} className="px-2 py-1 text-xs bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-gray-200 rounded-md hover:bg-zinc-300 dark:hover:bg-zinc-700">
                        {tag}
                    </button>
                ))}
            </div>
          </div>
          <div className="flex space-x-2 justify-end">
            <button onClick={() => setIsAddingTask(false)} className="bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-gray-100 px-4 py-2 rounded-md hover:bg-zinc-300 dark:hover:bg-zinc-700">Cancelar</button>
            <button onClick={handleAddTask} className="bg-blue-600 dark:bg-amber-600 text-white px-4 py-2 rounded-md hover:bg-blue-500 dark:hover:bg-amber-500">Añadir Tarea</button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setIsAddingTask(true)}
          className="mt-4 flex items-center space-x-2 text-blue-600 dark:text-amber-500 hover:text-blue-500 dark:hover:text-amber-400 font-bold"
        >
          <PlusIcon />
          <span>Añadir tarea</span>
        </button>
      )}
    </div>
  );
};

export default RoutineSection;