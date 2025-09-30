import AsyncStorage from '@react-native-async-storage/async-storage';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  age?: number;
  gender?: string;
  weight?: number;
  height?: number;
  profession?: string;
  healthConditions?: string[];
  dosha?: 'vata' | 'pitta' | 'kapha';
  location?: {
    latitude: number;
    longitude: number;
    region?: string;
  };
  menstrualTracking?: boolean;
  sleepHours?: number;
  createdAt: string;
  lastLogin: string;
}

export interface AppState {
  isFirstLaunch: boolean;
  currentUser?: UserProfile;
  surveyCompleted: boolean;
  weeklyPlan?: any;
  dietPlan?: any;
}

class StorageManager {
  private static instance: StorageManager;
  
  static getInstance(): StorageManager {
    if (!StorageManager.instance) {
      StorageManager.instance = new StorageManager();
    }
    return StorageManager.instance;
  }

  async setItem(key: string, value: any): Promise<void> {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('Error storing data:', error);
    }
  }

  async getItem<T>(key: string): Promise<T | null> {
    try {
      const value = await AsyncStorage.getItem(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error('Error retrieving data:', error);
      return null;
    }
  }

  async removeItem(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error('Error removing data:', error);
    }
  }

  async clear(): Promise<void> {
    try {
      await AsyncStorage.clear();
    } catch (error) {
      console.error('Error clearing storage:', error);
    }
  }

  // User Profile methods
  async saveUserProfile(profile: UserProfile): Promise<void> {
    await this.setItem('userProfile', profile);
  }

  async getUserProfile(): Promise<UserProfile | null> {
    return await this.getItem<UserProfile>('userProfile');
  }

  async updateUserProfile(updates: Partial<UserProfile>): Promise<void> {
    const currentProfile = await this.getUserProfile();
    if (currentProfile) {
      const updatedProfile = { ...currentProfile, ...updates };
      await this.saveUserProfile(updatedProfile);
    }
  }

  // App State methods
  async getAppState(): Promise<AppState> {
    const state = await this.getItem<AppState>('appState');
    return state || {
      isFirstLaunch: true,
      surveyCompleted: false,
    };
  }

  async updateAppState(updates: Partial<AppState>): Promise<void> {
    const currentState = await this.getAppState();
    const updatedState = { ...currentState, ...updates };
    await this.setItem('appState', updatedState);
  }
}

export default StorageManager.getInstance();