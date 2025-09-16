export type Day = 'L' | 'M' | 'X' | 'J' | 'V' | 'S' | 'D';

export type View = 'today' | 'week' | 'month' | 'planner' | 'profile';

export type Mood = 'great' | 'good' | 'okay' | 'bad' | 'awful';
export type MoodLog = Record<string, Mood>; // Key: 'YYYY-MM-DD'

export interface Task {
  id: string;
  text: string;
  completed: boolean;
  routineId: string;
  time?: string;
  tags?: string[];
  order: number;
}

export interface Routine {
  id:string;
  name: string;
  type: 'recurring' | 'single';
  days: Day[]; // For recurring
  date?: string; // For single day 'YYYY-MM-DD'
}

export interface DailyLog {
  completed: number;
  total: number;
}

// Historial de completado por tarea: { [taskId]: { [dateKey]: boolean } }
export type TaskHistory = Record<string, Record<string, boolean>>;

// Registro de tareas postergadas: { [taskId]: [dateKey, dateKey, ...] }
export type ProcrastinationLog = Record<string, string[]>;

export interface DailyPlan {
  mainGoal: string;
  potentialObstacles: string;
  whatWentWell: string;
  whatCouldBeBetter: string;
  gratefulFor: string;
}

export interface BodyMeasurements {
    weight: number; // in kg
    neck: number; // in cm
    chest: number; // in cm
    bicepsL: number; // in cm
    bicepsR: number; // in cm
    waist: number; // in cm
    hips: number; // in cm
    thighL: number; // in cm
    thighR: number; // in cm
    calfL: number; // in cm
    calfR: number; // in cm
}

export interface UserProfile {
    name: string;
    dob: string; // Date of Birth YYYY-MM-DD
    height: number; // in cm
    bodyType: string;
    gender: string;
    mantra: string;
    profilePicture: string; // base64
    bodyPicture: string; // base64
    measurements: BodyMeasurements;
}

export interface ProfileHistoryEntry {
    date: string; // 'YYYY-MM'
    profile: UserProfile;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}