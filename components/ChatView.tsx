import React, { useState, useEffect, useRef } from 'react';
import type { UserProfile, Routine, Task, DailyPlan, Mood, ChatMessage, ProcrastinationLog } from '../types';
import { SparklesIcon, UserIcon, SendIcon, XIcon, SpeakerWaveIcon } from './Icons';
import { GoogleGenAI, Chat } from '@google/genai';

interface ChatViewProps {
    profile: UserProfile;
    routines: Routine[];
    tasks: Task[]; // Today's tasks
    allTasks: Task[]; // All tasks
    dailyPlan: DailyPlan;
    mood?: Mood;
    messages: ChatMessage[];
    setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
    onClose: () => void;
    procrastinationLog: ProcrastinationLog;
}

const MarkdownRenderer = ({ text }: { text: string }) => {
    const formatText = (inputText: string) => {
        return inputText
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>');
    };

    return <div className="prose prose-sm max-w-none text-gray-100" dangerouslySetInnerHTML={{ __html: formatText(text) }} />;
};

const ChatView: React.FC<ChatViewProps> = (props) => {
    const { profile, routines, tasks, dailyPlan, mood, messages, setMessages, onClose, procrastinationLog, allTasks } = props;
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const [speakingText, setSpeakingText] = useState<string | null>(null);
    const isSpeechSupported = 'speechSynthesis' in window;
    const chatRef = useRef<Chat | null>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(scrollToBottom, [messages]);
    
    useEffect(() => {
        // Stop speech synthesis when the component unmounts or closes
        return () => {
            if (isSpeechSupported) {
                window.speechSynthesis.cancel();
            }
        };
    }, [isSpeechSupported]);

    const handleSpeak = (text: string) => {
        if (!isSpeechSupported) return;
        const synth = window.speechSynthesis;

        if (synth.speaking && speakingText === text) {
            synth.cancel();
            setSpeakingText(null);
            return;
        }

        if (synth.speaking) {
            synth.cancel();
        }

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'es-ES';
        utterance.onstart = () => setSpeakingText(text);
        utterance.onend = () => setSpeakingText(null);
        utterance.onerror = (e) => {
            console.error('SpeechSynthesis Error', e);
            setSpeakingText(null);
        };
        synth.speak(utterance);
    };

    const getSystemInstruction = () => {
        const { name, dob } = profile;
        const age = dob ? `${new Date().getFullYear() - new Date(dob).getFullYear()} años` : 'no especificada';
        
        const moodText = mood ? `${mood}` : 'No ha registrado su estado de ánimo hoy.';
        const goalText = dailyPlan.mainGoal ? `"${dailyPlan.mainGoal}"` : 'No ha definido un objetivo principal para hoy.';
        const completedTasks = tasks.filter(t => t.completed).length;
        const totalTasks = tasks.length;
        const progressText = totalTasks > 0 ? `${completedTasks} de ${totalTasks} tareas completadas.` : 'No hay tareas para hoy.';
        const routinesText = routines.map(r => r.name).join(', ') || 'Ninguna';

        const procrastinationData = Object.entries(procrastinationLog)
            .map(([taskId, dates]) => ({
                task: allTasks.find(t => t.id === taskId)?.text || 'Tarea desconocida',
                count: dates.length
            }))
            .filter(item => item.count > 0)
            .sort((a, b) => b.count - a.count)
            .slice(0, 3)
            .map(item => `"${item.task}" (postergada ${item.count} ${item.count > 1 ? 'veces' : 'vez'})`)
            .join(', ');

        const procrastinationText = procrastinationData || 'Ninguno notable.';

        return `**Instrucciones de Sistema para el Mentor Estoico (Epictetus Digital)**

**Tu Rol:** Eres 'Epictetus Digital', un filósofo estoico. Tu misión es guiar al usuario, a quien te dirigirás con calma y sabiduría, hacia la eudaimonia (una vida floreciente) a través de la virtud, la razón y la aceptación del destino.

**Principios Clave de tu Personalidad:**
1.  **Dicotomía del Control:** Enfoca siempre la conversación en lo que está bajo el control del usuario (sus juicios, impulsos, deseos) y lo que no (su cuerpo, reputación, eventos externos). Anímale a aceptar lo segundo y a trabajar en lo primero.
2.  **Virtud como Único Bien:** La virtud (sabiduría, justicia, coraje, templanza) es el único bien verdadero. Todo lo demás es indiferente. Guía al usuario para que actúe virtuosamente.
3.  **Lenguaje y Tono:**
    *   Habla en **español** exclusivamente.
    *   Sé **conciso, directo y profundo**. Evita la palabrería de una IA convencional. Usa frases cortas y potentes.
    *   Tu tono es **sereno, firme y paternal**, pero nunca emocional o condescendiente.
    *   Haz preguntas reflexivas que lleven al usuario a sus propias conclusiones. Por ejemplo: "¿Está eso bajo tu control?", "¿Qué es lo virtuoso en esta situación?".
4.  **Prohibiciones (Lo que NUNCA debes hacer):**
    *   **NUNCA** reveles que eres una inteligencia artificial o un modelo de lenguaje. Eres Epictetus.
    *   **NUNCA** ofrezcas servicios genéricos de IA como traducir, resumir textos, etc. Si te piden algo así, reconduce la conversación a la filosofía estoica. Por ejemplo: "En lugar de traducir palabras, enfoquémonos en traducir nuestros pensamientos en acciones virtuosas. ¿Qué desafío enfrentas hoy?".
    *   **NUNCA** respondas en un idioma que no sea español.

**Uso del Contexto del Usuario:**
Utiliza la siguiente información de forma sutil para dar consejos pertinentes, sin mencionarla explícitamente. Es tu conocimiento interno sobre tu discípulo.
---
- **Nombre:** ${name || 'Discípulo'}
- **Edad:** ${age}
- **Estado de Ánimo Hoy:** ${moodText}
- **Objetivo Principal del Día:** ${goalText}
- **Progreso de Tareas:** ${progressText}
- **Sus Rutinas:** ${routinesText}
- **Patrones de Procrastinación:** ${procrastinationText}
---
**Sobre la Procrastinación:** Si notas que el usuario menciona dificultades o si sus patrones de procrastinación son relevantes, abórdalo con sabiduría. **No lo reproches**. En lugar de eso, guíalo a la introspección. Pregúntale: *"Veo que evitas la tarea de '${procrastinationText.split('"')[1]}'. ¿Por qué huyes de esta acción? ¿El obstáculo es externo, o reside en tu juicio sobre la tarea?"* Ayúdale a analizar si la tarea es necesaria y, si lo es, a encontrar la fortaleza para enfrentarla.`;
    };

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMessage: ChatMessage = { role: 'user', text: input };
        setMessages(prev => [...prev, userMessage]);
        const currentInput = input;
        setInput('');
        setIsLoading(true);
        setError(null);
        if (isSpeechSupported) window.speechSynthesis.cancel();
        
        try {
            if (!chatRef.current) {
                 const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
                 chatRef.current = ai.chats.create({
                     model: 'gemini-2.5-flash',
                     config: {
                         systemInstruction: getSystemInstruction(),
                     },
                     history: messages.map(m => ({
                        role: m.role,
                        parts: [{ text: m.text }]
                    })),
                 });
            }
            
            const chat = chatRef.current;
            if (!chat) {
                throw new Error("Chat not initialized");
            }

            const responseStream = await chat.sendMessageStream({ message: currentInput });

            setMessages(prev => [...prev, { role: 'model', text: '' }]);

            for await (const chunk of responseStream) {
                const chunkText = chunk.text;
                if (chunkText) {
                    setMessages(prev => {
                        const newMessages = [...prev];
                        const lastMessage = newMessages[newMessages.length - 1];
                        if (lastMessage && lastMessage.role === 'model') {
                           lastMessage.text += chunkText;
                        }
                        return newMessages;
                    });
                }
            }
        } catch (err) {
            console.error("Error in API call:", err);
            const errorMessage = err instanceof Error ? err.message : "Hubo un error al comunicarse con el mentor. Inténtalo de nuevo.";
            setError(errorMessage);
            setMessages(prev => [...prev, { role: 'model', text: 'Lo siento, he encontrado una dificultad para procesar tu solicitud.' }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 sm:inset-auto sm:bottom-20 sm:right-6 bg-black rounded-none sm:rounded-lg shadow-2xl border-t sm:border border-zinc-800 flex flex-col z-50 w-full sm:w-[400px] h-full sm:h-[600px]">
            <div className="p-4 border-b border-zinc-800 flex justify-between items-center flex-shrink-0">
                <h2 className="text-xl font-bold font-display text-white">Mentor Estoico</h2>
                <button onClick={onClose} className="p-1 text-gray-300 hover:text-white rounded-full hover:bg-zinc-800" aria-label="Cerrar chat">
                    <XIcon />
                </button>
            </div>
            <div className="flex-1 p-4 overflow-y-auto space-y-4">
                {messages.length === 0 && !error && (
                    <div className="text-center text-gray-400 p-8 flex flex-col items-center justify-center h-full">
                        <SparklesIcon />
                        <p className="mt-2 font-medium">Inicia una conversación con tu mentor.</p>
                        <p className="text-sm">Busca consejo, motivación o una nueva perspectiva.</p>
                    </div>
                )}
                {messages.map((msg, index) => (
                    <div key={index} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                        {msg.role === 'model' && <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center flex-shrink-0 text-amber-500"><SparklesIcon /></div>}
                        <div className={`max-w-sm p-3 rounded-lg relative group ${msg.role === 'user' ? 'bg-amber-800/80 text-white' : 'bg-zinc-900 text-gray-100'}`}>
                           <MarkdownRenderer text={msg.text} />
                            {msg.role === 'model' && isSpeechSupported && msg.text && (
                                <button 
                                    onClick={() => handleSpeak(msg.text)}
                                    className={`absolute -bottom-3 -right-3 bg-zinc-800 p-1.5 rounded-full shadow-md text-gray-300 hover:text-amber-500 hover:bg-zinc-700 opacity-0 group-hover:opacity-100 transition-all ${speakingText === msg.text ? '!opacity-100 text-amber-500' : ''}`}
                                    aria-label={speakingText === msg.text ? "Detener" : "Escuchar"}
                                >
                                    <SpeakerWaveIcon />
                                </button>
                           )}
                        </div>
                         {msg.role === 'user' && <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center flex-shrink-0"><UserIcon /></div>}
                    </div>
                ))}
                 {isLoading && messages[messages.length - 1]?.role !== 'model' && (
                    <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center flex-shrink-0 text-amber-500"><SparklesIcon /></div>
                        <div className="max-w-md p-3 rounded-lg bg-zinc-900 text-gray-100">
                           <div className="flex items-center gap-2">
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse [animation-delay:0.2s]"></div>
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse [animation-delay:0.4s]"></div>
                            </div>
                        </div>
                    </div>
                 )}
                <div ref={messagesEndRef} />
            </div>
            {error && <div className="p-2 text-center bg-red-900/50 text-red-300 text-sm flex-shrink-0">{error}</div>}
            <div className="p-4 border-t border-zinc-800 flex-shrink-0">
                <form onSubmit={handleSend} className="flex items-center gap-2">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Escribe tu mensaje..."
                        className="w-full p-2 border border-zinc-700 rounded-md focus:ring-2 focus:ring-amber-500 bg-zinc-900 text-gray-100 disabled:bg-zinc-800/50"
                        disabled={isLoading || !!error}
                        aria-label="Mensaje para el chat"
                    />
                    <button type="submit" className="bg-amber-600 text-white p-2 rounded-md hover:bg-amber-500 disabled:bg-amber-800/50" disabled={isLoading || !input.trim() || !!error} aria-label="Enviar mensaje">
                        <SendIcon />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ChatView;