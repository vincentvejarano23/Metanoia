import React, { useState, useEffect } from 'react';
import type { DailyPlan } from '../types';

interface DayPlannerViewProps {
  plan: DailyPlan;
  onUpdate: (plan: Partial<DailyPlan>) => void;
}

const DayPlannerView: React.FC<DayPlannerViewProps> = ({ plan, onUpdate }) => {
  const [formData, setFormData] = useState<DailyPlan>(plan);
  
  useEffect(() => {
    setFormData(plan);
  }, [plan]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    const updatedPart = { [name]: value };
    setFormData(prev => ({ ...prev, ...updatedPart }));
    onUpdate(updatedPart);
  };
  
  const today = new Date().toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold font-display text-zinc-900 dark:text-white">Plan del Día</h2>
        <p className="text-zinc-600 dark:text-gray-300">{today}</p>
      </div>

      {/* Morning Preparation */}
      <div className="bg-white dark:bg-zinc-950 p-4 sm:p-6 rounded-md border border-zinc-200 dark:border-zinc-800">
        <h3 className="text-xl font-bold font-display text-zinc-900 dark:text-white mb-4 border-b border-zinc-200 dark:border-zinc-800 pb-2">☀️ Preparación Matutina</h3>
        <div className="space-y-4">
          <div>
            <label htmlFor="mainGoal" className="block text-sm font-bold text-zinc-700 dark:text-gray-200 mb-1">Mi Principal Objetivo Hoy</label>
            <input
              type="text"
              id="mainGoal"
              name="mainGoal"
              value={formData.mainGoal}
              onChange={handleChange}
              placeholder="Ej. Completar el informe del proyecto X"
              className="w-full p-2 border border-zinc-300 dark:border-zinc-700 rounded-md focus:ring-2 focus:ring-blue-500 dark:focus:ring-amber-500 bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-gray-100"
            />
          </div>
          <div>
            <label htmlFor="potentialObstacles" className="block text-sm font-bold text-zinc-700 dark:text-gray-200 mb-1">Praemeditatio Malorum (Premeditación de los males)</label>
             <textarea
              id="potentialObstacles"
              name="potentialObstacles"
              value={formData.potentialObstacles}
              onChange={handleChange}
              rows={3}
              placeholder="Ej. Obstáculo: Interrupciones. Plan: Silenciar notificaciones."
              className="w-full p-2 border border-zinc-300 dark:border-zinc-700 rounded-md focus:ring-2 focus:ring-blue-500 dark:focus:ring-amber-500 bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-gray-100"
            />
          </div>
        </div>
      </div>

      {/* Evening Reflection */}
      <div className="bg-white dark:bg-zinc-950 p-4 sm:p-6 rounded-md border border-zinc-200 dark:border-zinc-800">
        <h3 className="text-xl font-bold font-display text-zinc-900 dark:text-white mb-4 border-b border-zinc-200 dark:border-zinc-800 pb-2">🌙 Reflexión Nocturna</h3>
        <div className="space-y-4">
          <div>
            <label htmlFor="whatWentWell" className="block text-sm font-bold text-zinc-700 dark:text-gray-200 mb-1">¿Qué acciones virtuosas realicé?</label>
            <textarea
              id="whatWentWell"
              name="whatWentWell"
              value={formData.whatWentWell}
              onChange={handleChange}
              rows={3}
              placeholder="Describe los éxitos del día, grandes o pequeños."
              className="w-full p-2 border border-zinc-300 dark:border-zinc-700 rounded-md focus:ring-2 focus:ring-blue-500 dark:focus:ring-amber-500 bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-gray-100"
            />
          </div>
          <div>
            <label htmlFor="whatCouldBeBetter" className="block text-sm font-bold text-zinc-700 dark:text-gray-200 mb-1">¿Dónde podría haber actuado mejor?</label>
            <textarea
              id="whatCouldBeBetter"
              name="whatCouldBeBetter"
              value={formData.whatCouldBeBetter}
              onChange={handleChange}
              rows={3}
              placeholder="Una oportunidad de aprendizaje para mañana."
              className="w-full p-2 border border-zinc-300 dark:border-zinc-700 rounded-md focus:ring-2 focus:ring-blue-500 dark:focus:ring-amber-500 bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-gray-100"
            />
          </div>
           <div>
            <label htmlFor="gratefulFor" className="block text-sm font-bold text-zinc-700 dark:text-gray-200 mb-1">Amor Fati (Amor al destino)</label>
            <textarea
              id="gratefulFor"
              name="gratefulFor"
              value={formData.gratefulFor}
              onChange={handleChange}
              rows={3}
              placeholder="Anota tres cosas que aceptas y agradeces de tu día."
              className="w-full p-2 border border-zinc-300 dark:border-zinc-700 rounded-md focus:ring-2 focus:ring-blue-500 dark:focus:ring-amber-500 bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-gray-100"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DayPlannerView;