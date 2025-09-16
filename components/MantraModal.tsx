import React from 'react';

interface MantraModalProps {
  mantra: string;
  onClose: () => void;
}

const MantraModal: React.FC<MantraModalProps> = ({ mantra, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-zinc-950/80 border border-zinc-800 rounded-lg shadow-2xl w-full max-w-2xl p-6 sm:p-8 flex flex-col text-center">
        <h1 className="text-sm font-bold uppercase tracking-widest text-amber-500 mb-4">
          Tu Principio Rector para Hoy
        </h1>
        <div className="max-h-[50vh] overflow-y-auto pr-4 -mr-4 custom-scrollbar">
            <blockquote className="text-lg md:text-xl leading-relaxed italic text-gray-100 text-left my-4">
              "{mantra}"
            </blockquote>
        </div>
        <button
          onClick={onClose}
          className="mt-8 bg-amber-600 text-white px-8 py-3 rounded-md hover:bg-amber-500 font-bold transition-transform transform hover:scale-105 self-center"
        >
          Comenzar el Día
        </button>
      </div>
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-in-out;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: var(--accent-primary);
          border-radius: 10px;
          border: 3px solid transparent;
        }
      `}</style>
    </div>
  );
};

export default MantraModal;