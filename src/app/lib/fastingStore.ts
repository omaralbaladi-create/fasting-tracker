/**
 * fastingStore.ts
 * Path: src/app/lib/fastingStore.ts
 */
import { supabase } from './supabase.ts';

// 1. DATA MODELS

/** Shared user type for Auth and App screens */
export interface AuthUser {
  id: string;
  email: string;
  name?: string;
}

export interface FastingScheme {
  id: string;
  name: string;
  fastingHours: number;
  eatingHours: number;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

export interface FastingSession {
  id: string;
  startTime: number;
  endTime: number | null;
  targetHours: number;
  scheme: FastingScheme;
  completed: boolean;
  duration: number; // in seconds
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  target: number;
  progress: number;
  unlockedAt: number | null;
}

export interface UserProfile {
  id?: string;
  name: string;
  age: number;
  weight: number;
  height: number;
  gender: string;
  bmi: number;
  updated_at?: Date | string;
}

export interface AppSettings {
  isPremium: boolean;
  notificationsEnabled: boolean;
  reminderMinutes: number;
  profile?: UserProfile;
}

// 2. STORAGE ENGINE
export const storage = {
  saveCurrentSession: (session: FastingSession | null): void => {
    if (session) {
      localStorage.setItem('currentSession', JSON.stringify(session));
    } else {
      localStorage.removeItem('currentSession');
    }
  },

  getCurrentSession: (): FastingSession | null => {
    const data = localStorage.getItem('currentSession');
    return data ? (JSON.parse(data) as FastingSession) : null;
  },

  /**
   * Add Session with Cloud Sync
   * Offline-first: Saves to LocalStorage immediately, then attempts Supabase sync
   */
  addSession: async (session: FastingSession): Promise<void> => {
    // 1. LOCAL PERSISTENCE
    const sessions = storage.getSessions();
    localStorage.setItem('fastingSessions', JSON.stringify([session, ...sessions]));

    // 2. CLOUD SYNC
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { error } = await supabase
          .from('sessions')
          .insert([{
            user_id: user.id,
            start_time: new Date(session.startTime).toISOString(),
            end_time: session.endTime ? new Date(session.endTime).toISOString() : null,
            target_hours: session.targetHours,
            duration: session.duration,
            completed: session.completed,
            scheme_name: session.scheme.name
          }]);
        if (error) throw error;
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        console.warn("Cloud sync failed (saved locally):", err.message);
      }
    }
  },

  getSessions: (): FastingSession[] => {
    const data = localStorage.getItem('fastingSessions');
    return data ? (JSON.parse(data) as FastingSession[]) : [];
  },

  deleteSession: (id: string): void => {
    const sessions = storage.getSessions();
    const filtered = sessions.filter(s => s.id !== id);
    localStorage.setItem('fastingSessions', JSON.stringify(filtered));
  },

  getSettings: (): AppSettings => {
    const data = localStorage.getItem('userSettings');
    return data ? (JSON.parse(data) as AppSettings) : { 
      isPremium: false, 
      notificationsEnabled: true, 
      reminderMinutes: 30 
    };
  },

  saveSettings: (settings: AppSettings): void => {
    localStorage.setItem('userSettings', JSON.stringify(settings));
  },

  /**
   * Save Profile with Cloud Sync
   */
  saveProfile: async (profile: UserProfile): Promise<void> => {
    // Save locally
    storage.saveSettings({ ...storage.getSettings(), profile });

    // Sync to Cloud
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { error } = await supabase
          .from('profiles')
          .upsert({
            id: user.id,
            ...profile,
            updated_at: new Date().toISOString()
          });
        if (error) throw error;
      }
    } catch (err: unknown) {
      if (err instanceof Error) console.error("Profile cloud sync error:", err.message);
    }
  },

  getProfile: (): UserProfile | null => {
    return storage.getSettings().profile || null;
  },

  getAchievements: (): Achievement[] => {
    const data = localStorage.getItem('achievements');
    if (data) return JSON.parse(data) as Achievement[];
    
    return [
      { id: '1', name: 'First Fast', description: 'Complete your first fast', icon: '🌟', target: 1, progress: 0, unlockedAt: null },
      { id: '2', name: 'Week Warrior', description: 'Fast for 7 days', icon: '🔥', target: 7, progress: 0, unlockedAt: null },
      { id: '3', name: 'Month Master', description: 'Complete 30 fasts', icon: '💪', target: 30, progress: 0, unlockedAt: null },
    ];
  },

  getXPData: () => {
    const sessions = storage.getSessions();
    const totalMinutes = sessions.reduce((acc: number, s: FastingSession) => acc + (s.duration / 60), 0);
    const completedBonus = sessions.filter(s => s.duration >= (s.targetHours * 3600)).length * 50;
    const totalXP = Math.floor(totalMinutes + completedBonus);
    
    const level = Math.floor(Math.sqrt(totalXP / 100)) + 1;
    const currentLevelBaseXP = Math.pow(level - 1, 2) * 100;
    const nextLevelThresholdXP = Math.pow(level, 2) * 100;
    
    const progressInLevel = totalXP - currentLevelBaseXP;
    const totalNeededInLevel = nextLevelThresholdXP - currentLevelBaseXP;
    const progressPercent = Math.min(100, (progressInLevel / totalNeededInLevel) * 100);

    return {
      totalXP,
      level,
      rank: getRankName(level),
      progressPercent,
      xpToNextLevel: Math.floor(nextLevelThresholdXP - totalXP)
    };
  },

  clearAllSessions: (): void => {
    localStorage.clear();
    globalThis.location.reload();
  }
};

// 3. LOGIC & STATS
function getRankName(level: number): string {
  if (level < 5) return "Novice";
  if (level < 10) return "Initiate";
  if (level < 20) return "Disciple";
  if (level < 35) return "Expert";
  if (level < 50) return "Master";
  return "Ascended";
}

export const calculateBMI = (weight: number, heightCm: number): number => {
  if (!weight || !heightCm) return 0;
  const heightMeters = heightCm / 100;
  return parseFloat((weight / (heightMeters * heightMeters)).toFixed(1));
};

export const calculateStats = () => {
  const allSessions = storage.getSessions();
  if (allSessions.length === 0) return { totalFasts: 0, currentStreak: 0, avgHours: 0, successRate: 0, longestFast: 0 };

  const successfulSessions = allSessions.filter(s => s.duration >= (s.targetHours * 3600));
  const successRate = Math.round((successfulSessions.length / allSessions.length) * 100);
  
  const totalHours = allSessions.reduce((acc: number, s: FastingSession) => acc + (s.duration / 3600), 0);
  const longestFast = Math.max(...allSessions.map(s => s.duration / 3600), 0);

  return {
    totalFasts: allSessions.length,
    currentStreak: 0, 
    avgHours: totalHours / allSessions.length,
    successRate,
    longestFast
  };
};

export const getWeeklyData = () => {
  const sessions = storage.getSessions();
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return { dateStr: d.toDateString(), label: days[d.getDay()], hours: 0 };
  });

  sessions.forEach(s => {
    const dStr = new Date(s.startTime).toDateString();
    const match = last7.find(d => d.dateStr === dStr);
    if (match) match.hours += (s.duration / 3600);
  });
  
  return last7.map(d => ({ day: d.label, hours: d.hours }));
};

// 4. ACHIEVEMENT ENGINE
export const checkAndUnlockAchievements = (): Achievement[] => {
  const sessions = storage.getSessions().filter(s => s.duration >= (s.targetHours * 3600));
  const totalCompleted = sessions.length;
  const currentAchievements = storage.getAchievements();
  
  const updatedAchievements = currentAchievements.map(ach => {
    if (ach.unlockedAt) return ach;
    const newProgress = Math.min(totalCompleted, ach.target);
    const isNowUnlocked = newProgress >= ach.target;
    return { 
      ...ach, 
      progress: newProgress, 
      unlockedAt: isNowUnlocked ? Date.now() : null 
    };
  });

  localStorage.setItem('achievements', JSON.stringify(updatedAchievements));
  return updatedAchievements;
};

export const updateAchievements = (): Achievement[] => checkAndUnlockAchievements();

// 5. CSV EXPORT
export const downloadCSV = (): void => {
  const sessions = storage.getSessions();
  if (sessions.length === 0) return;
  
  const headers = "Date,Scheme,Duration(h),GoalReached\n";
  const rows = sessions.map(s => 
    `${new Date(s.startTime).toLocaleDateString()},${s.scheme.name},${(s.duration / 3600).toFixed(1)},${s.duration >= (s.targetHours * 3600)}`
  ).join("\n");
  
  const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", "fasting_history.csv");
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  
  // Cleanup
  setTimeout(() => {
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, 100);
};