import React, { useState } from 'react';
import type { Task } from '../types';
import { TrashIcon, PencilIcon, FireIcon, ClockIcon, GripIcon } from './Icons';

interface TaskItemProps {
  task: Task;
  streak: number;
  isPostponed: boolean;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdate: (task: Task) => void;
  onPostpone: (id: string) => void;
  // Drag and drop props
  isDragging: boolean;
  dropPosition: 'top' | 'bottom' | null;
  onDragStart: (e: React.DragEvent<HTMLDivElement>, taskId: string) => void;
  onDragOver: (e: React.DragEvent<HTMLDivElement>) => void;
  onDragLeave: () => void;
  onDrop: (taskId: string) => void;
  onDragEnd: () => void;
}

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

const TaskItem: React.FC<TaskItemProps> = ({ task, streak, onToggle, onDelete, onUpdate, onPostpone, isPostponed, isDragging, dropPosition, onDragStart, onDragOver, onDragLeave, onDrop, onDragEnd }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(task.text);
  const [editTime, setEditTime] = useState(task.time || '');
  const [editTags, setEditTags] = useState(task.tags?.join(', ') || '');

  const handleSave = () => {
    if (editText.trim()) {
      const tags = editTags.split(',').map(t => t.trim()).filter(Boolean);
      onUpdate({ ...task, text: editText.trim(), time: editTime || undefined, tags });
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditText(task.text);
    setEditTime(task.time || '');
    setEditTags(task.tags?.join(', ') || '');
  };

  if (isEditing) {
    return (
      <div className="flex flex-col p-3 bg-zinc-100 dark:bg-black/50 rounded-md border border-blue-500 dark:border-amber-500 space-y-2">
        <div className="flex items-center w-full">
          <input type="checkbox" checked={task.completed} onChange={() => onToggle(task.id)} className="h-5 w-5 rounded-sm border-zinc-400 dark:border-zinc-600 text-blue-600 dark:text-amber-500 focus:ring-blue-500 dark:focus:ring-amber-500 bg-zinc-200 dark:bg-zinc-800 cursor-pointer"/>
          <input type="text" value={editText} onChange={(e) => setEditText(e.target.value)} className="mx-3 flex-grow p-1 border border-zinc-300 dark:border-zinc-600 rounded-md bg-white dark:bg-zinc-900 text-zinc-900 dark:text-gray-100"/>
          <input type="time" value={editTime} onChange={(e) => setEditTime(e.target.value)} className="p-1 border border-zinc-300 dark:border-zinc-600 rounded-md bg-white dark:bg-zinc-900 text-zinc-900 dark:text-gray-100"/>
        </div>
        <div className="w-full">
          <input
            type="text"
            value={editTags}
            onChange={(e) => setEditTags(e.target.value)}
            placeholder="Etiquetas (ej. Mente, Cuerpo)"
            className="w-full p-1 border border-zinc-300 dark:border-zinc-600 rounded-md text-sm bg-white dark:bg-zinc-900 text-zinc-900 dark:text-gray-100"
          />
        </div>
        <div className="flex space-x-2 self-end">
          <button onClick={handleSave} className="text-sm bg-blue-600 dark:bg-amber-600 text-white px-3 py-1 rounded-md hover:bg-blue-500 dark:hover:bg-amber-500">Guardar</button>
          <button onClick={handleCancel} className="text-sm bg-zinc-300 dark:bg-zinc-700 text-zinc-800 dark:text-gray-100 px-3 py-1 rounded-md hover:bg-zinc-400 dark:hover:bg-zinc-600">Cancelar</button>
        </div>
      </div>
    );
  }

  const borderClass = dropPosition === 'top' 
    ? 'border-t-2 border-blue-500 dark:border-amber-500' 
    : dropPosition === 'bottom' 
    ? 'border-b-2 border-blue-500 dark:border-amber-500'
    : 'border-t-2 border-transparent border-b-2 border-transparent';

  return (
    <div 
      draggable
      onDragStart={(e) => onDragStart(e, task.id)}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={() => onDrop(task.id)}
      onDragEnd={onDragEnd}
      className={`flex items-center justify-between p-3 bg-zinc-100/50 dark:bg-zinc-900 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all duration-150 ${isDragging ? 'opacity-50' : 'opacity-100'} ${borderClass}`}
    >
      <div className="flex-grow">
        <div className="flex items-start">
           <span className="cursor-grab text-zinc-400 dark:text-zinc-600 hover:text-zinc-600 dark:hover:text-zinc-400 mt-0.5" title="Arrastrar para reordenar">
             <GripIcon />
           </span>
          <input
            type="checkbox"
            id={`task-${task.id}`}
            checked={task.completed}
            onChange={() => onToggle(task.id)}
            className="h-5 w-5 rounded-sm border-zinc-400 dark:border-zinc-600 text-blue-600 dark:text-amber-500 focus:ring-blue-500 dark:focus:ring-amber-500 bg-zinc-200 dark:bg-zinc-700 cursor-pointer mt-1 ml-2"
          />
          <div className="ml-3">
             <label
              htmlFor={`task-${task.id}`}
              className={`text-zinc-800 dark:text-gray-100 cursor-pointer ${task.completed ? 'line-through text-zinc-400 dark:text-gray-500' : ''}`}
            >
              {task.time && <span className="font-mono text-sm bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-gray-200 rounded px-1.5 py-0.5 mr-2">{task.time}</span>}
              {task.text}
            </label>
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
        </div>
      </div>
      <div className="flex items-center space-x-2 flex-shrink-0 ml-4">
        {streak > 0 && (
          <div className="flex items-center space-x-1 text-orange-500 dark:text-amber-500" title={`${streak} días de racha`}>
              <FireIcon />
              <span className="font-bold text-sm">{streak}</span>
          </div>
        )}
        <button 
          onClick={() => onPostpone(task.id)} 
          className={`transition-colors ${isPostponed ? 'text-yellow-500 dark:text-yellow-400' : 'text-zinc-500 dark:text-gray-400 hover:text-yellow-500'}`}
          title={isPostponed ? "Tarea aplazada" : "Aplazar tarea"} 
          aria-label={isPostponed ? `La tarea ${task.text} está aplazada` : `Aplazar tarea ${task.text}`}
        >
          <ClockIcon />
        </button>
        <button onClick={() => setIsEditing(true)} className="text-zinc-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-amber-500 transition-colors" aria-label={`Editar tarea ${task.text}`}>
          <PencilIcon />
        </button>
        <button onClick={() => onDelete(task.id)} className="text-zinc-500 dark:text-gray-400 hover:text-red-500 transition-colors" aria-label={`Eliminar tarea ${task.text}`}>
          <TrashIcon />
        </button>
      </div>
    </div>
  );
};

export default TaskItem;