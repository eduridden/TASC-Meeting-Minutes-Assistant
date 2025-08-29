
import { User } from '../types';

// NOTE: The 'role' property will be dynamically added by the App logic.
// It is not stored in the base user data anymore.
export const MOCK_USERS: Omit<User, 'role'>[] = [
  { 
    id: 1, 
    firstName: 'Admin', 
    lastName: 'User', 
    permissions: [],
    email: 'admin@tasc.nsw.edu.au', 
    password: 'P@ssword01!',
    isApproved: true,
    isSuspended: false,
    accessibilitySettings: { colorMode: 'system', useDyslexicFont: false, uiTextSize: 'regular' },
  },
];