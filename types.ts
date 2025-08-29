
export interface ChatMessage {
  id: number;
  role: 'user' | 'model';
  content: string;
  type?: 'summary' | 'action_items' | 'audio_summary';
}

export interface Revision {
  id: number;
  content: string;
}

export interface ActionItem {
  task: string;
  owner: string;
  dueDate: string;
}

export type EditorViewMode = 'editor' | 'original';

export interface PendingChange {
  proposedDocument: string;
}

export type Role = 'Admin' | 'Manager' | 'User';

export interface SchoolPermission {
  schoolId: number;
  departmentIds: number[];
}

export type ColorMode = 'light' | 'dark' | 'system';
export type UITextSize = 'small' | 'regular' | 'large';

export interface AccessibilitySettings {
  colorMode: ColorMode;
  useDyslexicFont: boolean;
  uiTextSize: UITextSize;
}

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  permissions: SchoolPermission[];
  email: string;
  role: Role; // This will be derived, not stored
  password?: string;
  avatarColor?: string;
  avatarUrl?: string | null;
  isApproved?: boolean;
  isSuspended?: boolean;
  accessibilitySettings?: AccessibilitySettings;
  isTestData?: boolean;
}

export interface Department {
  id: number;
  name: string;
  schoolId: number;
  managerId: number | null;
  isTestData?: boolean;
}

export interface ColorScheme {
  h1: string;
  h2: string;
  h3: string;
  p: string;
}

export interface School {
  id: number;
  name: string;
  crestUrl?: string | null;
  managerId?: number | null;
  colorScheme?: ColorScheme | null;
  isTestData?: boolean;
}

export interface MinuteDocument {
  id: number;
  name: string;
  createdAt: string;
  creatorId: number; // Replaces createdBy string for robust filtering
  originalContent: string;
  editedContent: string;
  meetingType: string; // Added to store the type of meeting
  schoolId: number;
  isTestData?: boolean;
}

export interface MeetingType {
  id: number;
  name: string;
  content: string;
  scope: 'global' | 'school';
  schoolIds: number[] | null;
  creatorId: number;
  isTestData?: boolean;
}

export interface SystemSettings {
  appName: string;
  appLogoUrl: string | null;
  allowSelfSignup: boolean;
  timezone: string;
  geminiApiKey: string | null;
  smtpUser: string | null;
  smtpPass: string | null;
  enableGoogleLogin: boolean;
  googleClientId?: string | null;
  adminUserIds: number[];
}

export interface SpeakerIdData {
  id: string; // e.g., 'Speaker 1'
  name: string; // User-provided name
  role: string; // User-provided role
  audioSnippetBase64: string; // Base64 encoded audio data URL
}