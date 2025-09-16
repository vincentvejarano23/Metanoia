import React from 'react';
import { useState, useEffect, useMemo, ChangeEvent, ReactNode } from 'react';
import type { UserProfile, Task, TaskHistory, ProfileHistoryEntry, BodyMeasurements, ProcrastinationLog } from '../types';
import RadarChart from './RadarChart';
import ProcrastinationTracker from './ProcrastinationTracker';
import { ScaleIcon, HistoryIcon, LogoutIcon, FireIcon, BrokenChainIcon, CogIcon, SparklesIcon, PencilIcon, UserIcon, CameraIcon, ScrollIcon } from './Icons';

type Theme = 'light' | 'dark';

interface ProfileViewProps {
  profile: UserProfile;
  onUpdate: (profile: UserProfile) => void;
  tasks: Task[];
  taskHistory: TaskHistory;
  history: ProfileHistoryEntry[];
  onLogout: () => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  procrastinationLog: ProcrastinationLog;
  getStreakForTask: (taskId: string) => number;
}

interface CardProps {
    children: ReactNode;
    className?: string;
    colSpan?: number;
}

const Card: React.FC<CardProps> = ({ children, className = '', colSpan = 1 }) => (
    <div className={`bg-white dark:bg-zinc-950 p-4 sm:p-6 rounded-md border border-zinc-200 dark:border-zinc-800 ${colSpan === 2 ? 'md:col-span-2' : ''} ${className}`}>
        {children}
    </div>
);

interface CardHeaderProps {
    icon: ReactNode;
    title: string;
    children?: ReactNode;
}

const CardHeader: React.FC<CardHeaderProps> = ({ icon, title, children }) => (
    <div className="flex justify-between items-center mb-4">
        <div className="flex items-center space-x-2">
            <span className="text-zinc-500 dark:text-amber-500">{icon}</span>
            <h3 className="text-lg font-bold font-display text-zinc-900 dark:text-white">{title}</h3>
        </div>
        {children}
    </div>
);

const ProfileView: React.FC<ProfileViewProps> = ({ profile, onUpdate, tasks, taskHistory, history, onLogout, theme, setTheme, procrastinationLog, getStreakForTask }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<UserProfile>(profile);
  const [showUpdatePrompt, setShowUpdatePrompt] = useState(false);
  const [selectedHistoryKey, setSelectedHistoryKey] = useState<string>('');

  useEffect(() => {
    setFormData(profile);
  }, [profile]);

  useEffect(() => {
    const today = new Date();
    const currentMonthKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
    const lastUpdateKey = history[0]?.date;
    if (history.length === 0 || lastUpdateKey !== currentMonthKey) {
        setShowUpdatePrompt(true);
    } else {
        setShowUpdatePrompt(false);
    }
  }, [history]);
  
  const selectedHistoryProfile = useMemo(() => {
    if (!selectedHistoryKey) return null;
    return history.find(h => h.date === selectedHistoryKey)?.profile || null;
  }, [selectedHistoryKey, history]);

  const handleSave = () => {
    onUpdate(formData);
    setIsEditing(false);
    setShowUpdatePrompt(false);
  };
  
  const handleCancel = () => {
    setFormData(profile);
    setIsEditing(false);
  }

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: name === 'height' ? parseInt(value) || 0 : value }));
  };
  
  const handleMeasurementChange = (e: ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      setFormData(prev => ({
          ...prev,
          measurements: {
              ...prev.measurements,
              [name]: parseFloat(value) || 0,
          }
      }))
  }

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>, field: 'profilePicture' | 'bodyPicture') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, [field]: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };
  
  const calculateAge = (dob: string): string => {
      if (!dob) return "N/A";
      const birthDate = new Date(dob);
      const today = new Date();
      let years = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
          years--;
      }
      return `${years} años`;
  }
  
  const tagData = useMemo(() => {
    const tagCounts: Record<string, number> = {};
    tasks.forEach(task => {
        if (task.tags && taskHistory[task.id]) {
            const completedCount = Object.values(taskHistory[task.id]).filter(Boolean).length;
            task.tags.forEach(tag => {
                tagCounts[tag] = (tagCounts[tag] || 0) + completedCount;
            })
        }
    });
    return Object.entries(tagCounts)
      .map(([label, value]) => ({ label, value }))
      .sort((a,b) => b.value - a.value);
  }, [tasks, taskHistory]);

  const consolidatedHabits = useMemo(() => {
    return tasks
        .map(task => ({
            task,
            streak: getStreakForTask(task.id)
        }))
        .filter(item => item.streak > 24)
        .sort((a, b) => b.streak - a.streak);
    }, [tasks, getStreakForTask]);

  const renderMeasurementField = (label: string, name: keyof BodyMeasurements, value: number, isEditing: boolean) => (
    <div>
        <label htmlFor={name} className="text-sm font-medium text-zinc-500 dark:text-gray-300">{label}</label>
        {isEditing ? (
             <div className="relative mt-1">
                <input
                    type="number"
                    id={name}
                    name={name}
                    value={value || ''}
                    onChange={handleMeasurementChange}
                    className="w-full p-2 border border-zinc-300 dark:border-zinc-700 rounded-md focus:ring-2 focus:ring-blue-500 dark:focus:ring-amber-500 bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-gray-100 pr-10"
                />
                <span className="absolute inset-y-0 right-0 flex items-center pr-3 text-zinc-400 dark:text-gray-300 text-sm">{name === 'weight' ? 'kg' : 'cm'}</span>
             </div>
        ) : (
            <p className="text-lg font-semibold text-zinc-900 dark:text-white">{value ? `${value} ${name === 'weight' ? 'kg' : 'cm'}` : 'N/A'}</p>
        )}
    </div>
  );
  
  const displayedProfile = selectedHistoryProfile || profile;

  if (isEditing) {
    return (
       <form onSubmit={(e) => { e.preventDefault(); handleSave(); }} className="space-y-6">
        <Card>
            <div className="flex flex-col sm:flex-row items-center sm:items-start space-y-4 sm:space-y-0 sm:space-x-6">
                <div className="relative">
                    <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-zinc-200 dark:bg-zinc-800 flex-shrink-0 overflow-hidden border-4 border-white dark:border-zinc-950">
                        {formData.profilePicture ? <img src={formData.profilePicture} alt="Foto de perfil" className="w-full h-full object-cover"/> : <div className="w-full h-full flex items-center justify-center text-zinc-400 dark:text-gray-500"><UserIcon /></div>}
                    </div>
                    <label htmlFor="profilePicture" className="absolute bottom-0 right-0 bg-blue-600 dark:bg-amber-600 text-white p-2 rounded-full cursor-pointer hover:bg-blue-500 dark:hover:bg-amber-500">
                        <PencilIcon />
                        <input type="file" id="profilePicture" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, 'profilePicture')} />
                    </label>
                </div>
                <div className="flex-grow text-center sm:text-left">
                    <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Nombre" className="text-3xl font-bold font-display bg-transparent border-b-2 border-zinc-300 dark:border-zinc-700 focus:border-blue-500 dark:focus:border-amber-500 outline-none text-zinc-900 dark:text-white text-center sm:text-left"/>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-4">
                        <div>
                            <label className="text-sm font-medium text-zinc-500 dark:text-gray-300">Fecha Nacimiento</label>
                            <input type="date" name="dob" value={formData.dob} onChange={handleChange} className="w-full p-1 border border-zinc-300 dark:border-zinc-700 rounded-md bg-zinc-50 dark:bg-zinc-900"/>
                        </div>
                        <div>
                           <label className="text-sm font-medium text-zinc-500 dark:text-gray-300">Altura (cm)</label>
                           <input type="number" name="height" value={formData.height || ''} onChange={handleChange} placeholder="cm" className="w-full p-1 border border-zinc-300 dark:border-zinc-700 rounded-md bg-zinc-50 dark:bg-zinc-900"/>
                        </div>
                    </div>
                </div>
            </div>
        </Card>

        <Card colSpan={2}>
            <CardHeader icon={<ScrollIcon />} title="Principio Rector (Mantra)" />
            <textarea
                name="mantra"
                value={formData.mantra}
                onChange={handleChange}
                rows={3}
                placeholder="Escribe una cita o principio que te guíe..."
                className="w-full p-2 border border-zinc-300 dark:border-zinc-700 rounded-md focus:ring-2 focus:ring-blue-500 dark:focus:ring-amber-500 bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-gray-100 italic text-center"
            />
        </Card>
        
        <Card colSpan={2}>
            <CardHeader icon={<ScaleIcon />} title="Medidas Corporales" />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {renderMeasurementField('Peso', 'weight', formData.measurements.weight, true)}
                {renderMeasurementField('Cuello', 'neck', formData.measurements.neck, true)}
                {renderMeasurementField('Pecho', 'chest', formData.measurements.chest, true)}
                {renderMeasurementField('Cintura', 'waist', formData.measurements.waist, true)}
                {renderMeasurementField('Caderas', 'hips', formData.measurements.hips, true)}
                {renderMeasurementField('Bíceps Izq.', 'bicepsL', formData.measurements.bicepsL, true)}
                {renderMeasurementField('Bíceps Der.', 'bicepsR', formData.measurements.bicepsR, true)}
                {renderMeasurementField('Muslo Izq.', 'thighL', formData.measurements.thighL, true)}
                {renderMeasurementField('Muslo Der.', 'thighR', formData.measurements.thighR, true)}
                {renderMeasurementField('Pantorrilla Izq.', 'calfL', formData.measurements.calfL, true)}
                {renderMeasurementField('Pantorrilla Der.', 'calfR', formData.measurements.calfR, true)}
            </div>
        </Card>

        <Card colSpan={2}>
            <CardHeader icon={<CameraIcon />} title="Foto de Progreso Físico" />
            <div className="flex flex-col items-center justify-center space-y-4">
                <div className="w-full max-w-sm h-64 rounded-md bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center overflow-hidden border border-zinc-300 dark:border-zinc-700">
                    {formData.bodyPicture ? (
                        <img src={formData.bodyPicture} alt="Progreso físico" className="w-full h-full object-contain" />
                    ) : (
                        <div className="text-center text-zinc-400 dark:text-gray-500 p-4">
                            <CameraIcon />
                            <p className="mt-2 text-sm">Sube una foto para ver tu progreso</p>
                        </div>
                    )}
                </div>
                <label htmlFor="bodyPicture" className="inline-flex items-center space-x-2 bg-blue-600 dark:bg-amber-600 text-white px-4 py-2 rounded-md hover:bg-blue-500 dark:hover:bg-amber-500 font-bold cursor-pointer">
                    <CameraIcon />
                    <span>{formData.bodyPicture ? 'Cambiar Foto' : 'Subir Foto'}</span>
                    <input type="file" id="bodyPicture" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, 'bodyPicture')} />
                </label>
            </div>
        </Card>

        <div className="flex justify-end space-x-2">
            <button type="button" onClick={handleCancel} className="bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-gray-100 px-4 py-2 rounded-md hover:bg-zinc-300 dark:hover:bg-zinc-700 font-bold">Cancelar</button>
            <button type="submit" className="bg-blue-600 dark:bg-amber-600 text-white px-4 py-2 rounded-md hover:bg-blue-500 dark:hover:bg-amber-500 font-bold">Guardar Cambios</button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-6">
      {showUpdatePrompt && (
        <div className="bg-yellow-400/20 border-l-4 border-yellow-500 text-yellow-800 dark:text-yellow-200 p-4 rounded-md flex justify-between items-center" role="alert">
          <div>
            <p className="font-bold">Es hora de registrar tu progreso mensual.</p>
            <p className="text-sm">Registra tus medidas para mantener un seguimiento preciso.</p>
          </div>
          <button onClick={() => setIsEditing(true)} className="ml-4 px-3 py-1.5 text-sm font-bold bg-yellow-500 text-white rounded-md hover:bg-yellow-600 flex-shrink-0">Actualizar</button>
        </div>
      )}

      <Card>
        <div className="flex flex-col sm:flex-row items-center sm:items-start space-y-4 sm:space-y-0 sm:space-x-6">
            <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-zinc-200 dark:bg-zinc-800 flex-shrink-0 overflow-hidden border-4 border-white dark:border-zinc-950">
                {displayedProfile.profilePicture ? <img src={displayedProfile.profilePicture} alt="Foto de perfil" className="w-full h-full object-cover"/> : <div className="w-full h-full flex items-center justify-center text-zinc-400 dark:text-gray-500"><UserIcon /></div>}
            </div>
            <div className="flex-grow text-center sm:text-left">
                <h2 className="text-3xl font-bold font-display text-zinc-900 dark:text-white">{displayedProfile.name || 'Sin Nombre'}</h2>
                <div className="flex justify-center sm:justify-start items-center space-x-4 mt-2 text-zinc-600 dark:text-gray-300">
                    <span>{calculateAge(displayedProfile.dob)}</span>
                    <span className="text-zinc-300 dark:text-zinc-700">|</span>
                    <span>{displayedProfile.height ? `${displayedProfile.height} cm` : 'N/A'}</span>
                    <span className="text-zinc-300 dark:text-zinc-700">|</span>
                    <span>{displayedProfile.measurements.weight ? `${displayedProfile.measurements.weight} kg` : 'N/A'}</span>
                </div>
            </div>
            <button onClick={() => setIsEditing(true)} className="flex-shrink-0 px-4 py-2 text-sm font-bold bg-blue-600 dark:bg-amber-600 text-white rounded-md hover:bg-blue-500 dark:hover:bg-amber-500">Editar Perfil</button>
        </div>
      </Card>

      <Card colSpan={2}>
        <CardHeader icon={<ScrollIcon />} title="Principio Rector" />
        {displayedProfile.mantra ? (
            <blockquote className="text-center italic text-lg text-zinc-700 dark:text-gray-200 border-l-4 border-zinc-300 dark:border-zinc-700 pl-4">
                "{displayedProfile.mantra}"
            </blockquote>
        ) : (
            <p className="text-center text-sm text-zinc-500 dark:text-gray-400 py-4">Define un principio que guíe tus acciones. Edita tu perfil para añadirlo.</p>
        )}
      </Card>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
            <CardHeader icon={<SparklesIcon />} title="Balance de Disciplina" />
            <div className="flex justify-center">
                <RadarChart data={tagData} size={250} />
            </div>
        </Card>
        
        <div className="space-y-6">
            <Card>
                <CardHeader icon={<FireIcon />} title="Hábitos Consolidados" />
                {consolidatedHabits.length > 0 ? (
                    <div className="space-y-2 text-sm">
                        {consolidatedHabits.map(({ task, streak }) => (
                            <div key={task.id} className="flex items-center justify-between p-2 bg-zinc-100 dark:bg-zinc-900 rounded-md">
                                <span className="font-medium text-zinc-800 dark:text-gray-100">{task.text}</span>
                                <div className="flex items-center space-x-1 text-green-500 dark:text-green-400" title={`Racha de ${streak} días`}>
                                    <FireIcon />
                                    <span className="font-bold">{streak}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-center text-sm text-zinc-500 dark:text-gray-400 py-4">La constancia forja el carácter. Sigue adelante.</p>
                )}
            </Card>

            <Card>
                <CardHeader icon={<BrokenChainIcon />} title="Patrones de Procrastinación" />
                <ProcrastinationTracker procrastinationLog={procrastinationLog} tasks={tasks} />
            </Card>
        </div>

        <Card colSpan={2}>
            <CardHeader icon={<ScaleIcon />} title="Medidas Corporales">
                {history.length > 0 && (
                    <div className="relative">
                        <select value={selectedHistoryKey} onChange={(e) => setSelectedHistoryKey(e.target.value)} className="appearance-none bg-zinc-100 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-800 dark:text-gray-100 py-1 pl-3 pr-8 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-amber-500 text-sm">
                            <option value="">Vista Actual</option>
                            {history.map(h => <option key={h.date} value={h.date}>{h.date}</option>)}
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-zinc-500 dark:text-gray-300"><HistoryIcon /></div>
                    </div>
                )}
            </CardHeader>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {renderMeasurementField('Peso', 'weight', displayedProfile.measurements.weight, false)}
                {renderMeasurementField('Cuello', 'neck', displayedProfile.measurements.neck, false)}
                {renderMeasurementField('Pecho', 'chest', displayedProfile.measurements.chest, false)}
                {renderMeasurementField('Cintura', 'waist', displayedProfile.measurements.waist, false)}
                {renderMeasurementField('Caderas', 'hips', displayedProfile.measurements.hips, false)}
                {renderMeasurementField('Bíceps Izq.', 'bicepsL', displayedProfile.measurements.bicepsL, false)}
                {renderMeasurementField('Bíceps Der.', 'bicepsR', displayedProfile.measurements.bicepsR, false)}
                {renderMeasurementField('Muslo Izq.', 'thighL', displayedProfile.measurements.thighL, false)}
                {renderMeasurementField('Muslo Der.', 'thighR', displayedProfile.measurements.thighR, false)}
                {renderMeasurementField('Pantorrilla Izq.', 'calfL', displayedProfile.measurements.calfL, false)}
                {renderMeasurementField('Pantorrilla Der.', 'calfR', displayedProfile.measurements.calfR, false)}
            </div>
        </Card>

        <Card colSpan={2}>
            <CardHeader icon={<CameraIcon />} title="Progreso Físico" />
            <div className="flex justify-center p-2 bg-zinc-100 dark:bg-black/50 rounded-md">
                {displayedProfile.bodyPicture ? (
                    <img src={displayedProfile.bodyPicture} alt="Progreso físico" className="max-h-96 rounded-md object-contain" />
                ) : (
                    <div className="text-center text-zinc-500 dark:text-gray-400 py-8">
                        <p>No has subido una foto de tu progreso.</p>
                        <p className="text-sm">Edita tu perfil para añadir una.</p>
                    </div>
                )}
            </div>
        </Card>

        <Card colSpan={2}>
            <CardHeader icon={<CogIcon />} title="Configuración" />
            <div className="flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0">
                <div>
                    <h4 className="font-semibold text-zinc-800 dark:text-gray-100 mb-2">Apariencia</h4>
                    <div className="flex bg-zinc-200 dark:bg-black/50 p-1 rounded-md">
                        <button onClick={() => setTheme('light')} className={`w-24 py-1 text-sm font-semibold rounded-md transition-colors ${theme === 'light' ? 'bg-white dark:bg-zinc-800 text-blue-600 dark:text-amber-500' : 'text-zinc-500 dark:text-gray-300'}`}>Claro</button>
                        <button onClick={() => setTheme('dark')} className={`w-24 py-1 text-sm font-semibold rounded-md transition-colors ${theme === 'dark' ? 'bg-white dark:bg-zinc-800 text-blue-600 dark:text-amber-500' : 'text-zinc-500 dark:text-gray-300'}`}>Oscuro</button>
                    </div>
                </div>
                 <button onClick={onLogout} className="inline-flex items-center space-x-2 bg-zinc-200 dark:bg-zinc-900 text-zinc-600 dark:text-gray-300 px-4 py-2 rounded-md border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-300 dark:hover:bg-zinc-800 font-bold">
                    <LogoutIcon />
                    <span>Cerrar Sesión</span>
                </button>
            </div>
        </Card>
      </div>
    </div>
  );
};

export default ProfileView;