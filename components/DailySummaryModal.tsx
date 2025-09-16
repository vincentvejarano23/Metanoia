import React from 'react';
import type { Task } from '../types';
import { XIcon } from './Icons';

interface DailySummaryModalProps {
  summary: {
    completed: Task[];
    postponed: Task[];
  };
  onClose: () => void;
}

const DailySummaryModal: React.FC<DailySummaryModalProps> = ({ summary, onClose }) => {
  const { completed, postponed } = summary;

  return (
    <div 
        className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="summary-title"
    >
      <div 
        className="bg-white dark:bg-zinc-950 w-full max-w-lg rounded-lg border border-zinc-200 dark:border-zinc-800 shadow-xl p-6 m-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
            <h2 id="summary-title" className="text-2xl font-bold font-display text-zinc-900 dark:text-white">Examen del Día Anterior</h2>
            <button onClick={onClose} className="p-1 text-zinc-500 dark:text-gray-400 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800" aria-label="Cerrar resumen">
                <XIcon />
            </button>
        </div>
        
        <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2">
            <div>
                <h3 className="text-lg font-bold text-green-600 dark:text-green-400 border-b-2 border-green-500/30 pb-2 mb-3">✅ Logros</h3>
                {completed.length > 0 ? (
                    <ul className="space-y-2 list-inside">
                        {completed.map(task => (
                            <li key={task.id} className="text-zinc-700 dark:text-gray-200">{task.text}</li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-zinc-500 dark:text-gray-400">No se completaron tareas.</p>
                )}
            </div>

            <div>
                <h3 className="text-lg font-bold text-red-600 dark:text-red-400 border-b-2 border-red-500/30 pb-2 mb-3">❌ Pendiente</h3>
                {postponed.length > 0 ? (
                    <ul className="space-y-2 list-inside">
                        {postponed.map(task => (
                            <li key={task.id} className="text-zinc-700 dark:text-gray-200">{task.text}</li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-zinc-500 dark:text-gray-400">¡Ninguna tarea pendiente! Excelente.</p>
                )}
            </div>
        </div>

        <div className="mt-6 text-center">
            <button
                onClick={onClose}
                className="bg-blue-600 dark:bg-amber-600 text-white px-6 py-2 rounded-md hover:bg-blue-500 dark:hover:bg-amber-500 font-bold"
            >
                Entendido
            </button>
        </div>
      </div>
    </div>
  );
};

export default DailySummaryModal;