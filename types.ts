
export enum AppState {
  ONBOARDING = 'ONBOARDING',
  DASHBOARD = 'DASHBOARD',
  LOADING = 'LOADING',
  ERROR = 'ERROR'
}

export interface UserProfile {
  name: string;
  selfPerception: string;
  primaryGoal: string;
  mood: string;
}

export interface DailyQuote {
  id: string;
  content: string;
  author: string;
  explanation: string;
  tags: string[];
  theme: 'solar' | 'vibrant' | 'serene' | 'festive';
}

export const INITIAL_PROFILE: UserProfile = {
  name: '',
  selfPerception: '',
  primaryGoal: '',
  mood: ''
};
