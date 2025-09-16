import React from 'react';
import type { Mood } from '../types';

interface MoodTrackerProps {
  currentMood?: Mood;
  onSetMood: (mood: Mood) => void;
}

const moods: { mood: Mood; emoji: string; label: string }[] = [
  { mood: 'great', emoji: '😄', label: 'Genial' },
  { mood: 'good', emoji: '😊', label: 'Bien' },
  { mood: 'okay', emoji: '😐', label: 'Normal' },
  { mood: 'bad', emoji: '😕', label: 'Mal' },
  { mood: 'awful', emoji: '😩', label: 'Fatal' },
];

const MoodTracker: React.FC<MoodTrackerProps> = ({ currentMood, onSetMood }) => {
  return (
    <div className="bg-white dark:bg-zinc-950 p-4 sm:p-6 rounded-md border border-zinc-200 dark:border-zinc-800 mb-6">
      <h3 className="text-lg font-bold text-zinc-900 dark:text-white text-center mb-4">Registra tu Estado Interior</h3>
      <div className="flex justify-around items-center">
        {moods.map(({ mood, emoji, label }) => (
          <button
            key={mood}
            onClick={() => onSetMood(mood)}
            className={`flex flex-col items-center space-y-1 p-2 rounded-md transition-all duration-200 ${
              currentMood === mood
                ? 'bg-blue-100 dark:bg-amber-800/50 scale-110'
                : 'hover:bg-zinc-100 dark:hover:bg-zinc-800'
            }`}
            aria-label={label}
            title={label}
          >
            <span className="text-3xl sm:text-4xl">{emoji}</span>
            <span className={`text-xs font-medium ${currentMood === mood ? 'text-blue-600 dark:text-amber-300' : 'text-zinc-600 dark:text-gray-300'}`}>{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default MoodTracker;