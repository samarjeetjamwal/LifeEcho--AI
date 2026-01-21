
export interface Reflection {
  summary: string;
  lessons: string[];
  messageToYoungerSelf: string;
  gratitudePrompt: string;
}

export interface JournalEntry {
  id: string;
  date: string;
  content: string;
  reflection?: Reflection;
}

export enum Theme {
  LIGHT = 'light',
  DARK = 'dark'
}
