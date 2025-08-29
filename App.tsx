
import React, { useState, useEffect, useMemo, useRef } from 'react';
import FileUpload from './components/FileUpload';
import EditorView from './components/EditorView';
import ReviewView from './components/ReviewView';
import Login from './components/Login';
import AdminPanel from './components/AdminPanel';
import Dashboard from './components/Dashboard';
import ProfileModal from './components/ProfileModal';
import MeetingTypeEditorView from './components/MeetingTypeEditorView';
import GoogleUserSelectionModal from './components/GoogleUserSelectionModal';
import SpeakerIdModal from './components/SpeakerIdModal';
// FIX: Import ColorMode and UITextSize to resolve compilation errors.
import { User, MinuteDocument, School, SystemSettings, MeetingType, SpeakerIdData, Department, Role, AccessibilitySettings, ColorMode, UITextSize } from './types';
import { MOCK_USERS } from './auth/mockUsers';
import { MOCK_MINUTES } from './auth/mockMinutes';
import { INITIAL_MEETING_TYPES, SCHOOL_COUNCIL_MINUTES_TEMPLATE, HEADS_OF_DEPARTMENT_TEMPLATE, STAFF_1_ON_1_TEMPLATE, PARENT_COMPLAINT_TEMPLATE } from './constants';
import { updateApiKey, transcribeAudio } from './services/geminiService';
import { extractTextFromFile } from './utils/fileProcessor';

type NewMinuteData = {
  originalContent: string;
  templateContent: string;
  meetingType: string;
  schoolId: number;
}

const LOCAL_STORAGE_KEY = 'meetingMinutesAppState';

const loadState = () => {
  try {
    const serializedState = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (serializedState === null) {
      return undefined; // No state saved, use defaults
    }
    const parsedState = JSON.parse(serializedState);
    // In a real app, you might add versioning/migration logic here
    return parsedState;
  } catch (err) {
    console.error("Could not load state from localStorage:", err);
    return undefined;
  }
};


const App: React.FC = () => {
  const [persistedState] = useState(loadState());

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<'login' | 'dashboard' | 'upload' | 'editing' | 'review' | 'admin' | 'meetingTypeEditing'>('login');
  
  const [users, setUsers] = useState<Omit<User, 'role'>[]>(persistedState?.users || MOCK_USERS);
  const [minutes, setMinutes] = useState<MinuteDocument[]>(persistedState?.minutes || MOCK_MINUTES);
  const [schools, setSchools] = useState<School[]>(persistedState?.schools || []);
  const [departments, setDepartments] = useState<Department[]>(persistedState?.departments || []);
  const [meetingTypes, setMeetingTypes] = useState<MeetingType[]>(persistedState?.meetingTypes || INITIAL_MEETING_TYPES);
  
  const [editingMinute, setEditingMinute] = useState<MinuteDocument | null>(null);
  const [editingMeetingType, setEditingMeetingType] = useState<MeetingType | null>(null);

  const [newMinuteData, setNewMinuteData] = useState<NewMinuteData | null>(null);
  const [startInEditMode, setStartInEditMode] = useState(false);
  
  const [reviewContent, setReviewContent] = useState<string>('');
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  
  const [systemSettings, setSystemSettings] = useState<SystemSettings>(persistedState?.systemSettings || {
    appName: 'Meeting Minutes Assistant',
    appLogoUrl: null,
    allowSelfSignup: false,
    timezone: 'UTC',
    geminiApiKey: null,
    smtpUser: null,
    smtpPass: null,
    enableGoogleLogin: false,
    googleClientId: null,
    adminUserIds: [1], // User with ID 1 is an Admin by default
  });
  
  const [isGoogleSignupModalOpen, setIsGoogleSignupModalOpen] = useState(false);
  const [pendingGoogleUser, setPendingGoogleUser] = useState<{firstName: string; lastName: string; email: string} | null>(null);
  const [loginError, setLoginError] = useState('');

  // State for audio transcription flow
  const [isSpeakerIdModalOpen, setIsSpeakerIdModalOpen] = useState(false);
  const [speakerIdData, setSpeakerIdData] = useState<SpeakerIdData[]>([]);
  const [pendingTranscript, setPendingTranscript] = useState<{ transcript: string, templateContent: string, meetingType: string, schoolId: number } | null>(null);
  const [isProcessingFile, setIsProcessingFile] = useState(false);
  
  // State for masquerade feature
  const [originalUser, setOriginalUser] = useState<User | null>(null);
  const [masqueradingAs, setMasqueradingAs] = useState<User | null>(null);
  
  // State for live accessibility previews
  const [previewAccessibilitySettings, setPreviewAccessibilitySettings] = useState<AccessibilitySettings | null>(null);
  const [isRemovingTestData, setIsRemovingTestData] = useState(false);


  // Effect to save state to localStorage whenever it changes
  useEffect(() => {
    try {
      const stateToSave = {
        users,
        minutes,
        schools,
        departments,
        meetingTypes,
        systemSettings,
      };
      const serializedState = JSON.stringify(stateToSave);
      localStorage.setItem(LOCAL_STORAGE_KEY, serializedState);
    } catch (err) {
      console.error("Could not save state to localStorage:", err);
    }
  }, [users, minutes, schools, departments, meetingTypes, systemSettings]);


  const usersWithDerivedRoles: User[] = useMemo(() => {
    const schoolManagerIds = new Set(schools.map(s => s.managerId).filter(Boolean));
    const departmentManagerIds = new Set(departments.map(d => d.managerId).filter(Boolean));
    const adminIds = new Set(systemSettings.adminUserIds);

    return users.map(user => {
      let role: Role = 'User';
      if (adminIds.has(user.id)) {
        role = 'Admin';
      } else if (schoolManagerIds.has(user.id) || departmentManagerIds.has(user.id)) {
        role = 'Manager';
      }
      return { ...user, role };
    });
  }, [users, schools, departments, systemSettings.adminUserIds]);


  const isEmailConfigured = useMemo(() => {
    return !!systemSettings.smtpUser && !!systemSettings.smtpPass;
  }, [systemSettings]);

  useEffect(() => {
    document.title = systemSettings.appName;
  }, [systemSettings.appName]);
  
  // Apply accessibility settings
  useEffect(() => {
    // The settings to apply are the preview settings if they exist, otherwise the current user's settings.
    const settingsToApply = previewAccessibilitySettings || (masqueradingAs || currentUser)?.accessibilitySettings;
    
    if (settingsToApply) {
      const { colorMode } = settingsToApply;
      const root = document.documentElement;
      
      const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (colorMode === 'dark' || (colorMode === 'system' && systemPrefersDark)) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    }
  }, [currentUser, masqueradingAs, previewAccessibilitySettings]);

  const generateRandomColor = (): string => {
    const colors = [
        'bg-blue-500', 'bg-red-500', 'bg-green-500', 'bg-yellow-500', 
        'bg-purple-500', 'bg-pink-500', 'bg-indigo-500', 'bg-teal-500'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  useEffect(() => {
    const handleHashChange = () => {
      try {
        const hash = window.location.hash;
        if (hash.startsWith('#review=')) {
          const encodedContent = hash.substring(8);
          const base64 = encodedContent.replace(/-/g, '+').replace(/_/g, '/');
          const decodedContent = atob(base64);
          setReviewContent(decodedContent);
          setCurrentView('review');
        } else {
           if (currentView === 'review') {
              if (currentUser) {
                setCurrentView('dashboard');
              } else {
                setCurrentView('login');
              }
           }
        }
      } catch (error) {
        console.error("Failed to decode review content from URL hash:", error);
        if (currentUser) {
          setCurrentView('dashboard');
        }
      }
    };
    
    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, [currentView, currentUser]);

  const handleLogin = (user: User) => {
    setLoginError('');
    if (user.isSuspended) {
        setLoginError('Your account has been suspended. Please contact an administrator.');
        return;
    }
    setOriginalUser(null);
    setMasqueradingAs(null);
    const fullUser = usersWithDerivedRoles.find(u => u.id === user.id);
    if(fullUser) {
        const userWithColor = { ...fullUser, avatarColor: fullUser.avatarColor || generateRandomColor() };
        setCurrentUser(userWithColor);
    }
    if (!window.location.hash.startsWith('#review=')) {
        setCurrentView('dashboard');
    }
  };
  
  const handleGoogleLogin = (googleUser: {firstName: string, lastName: string, email: string}) => {
    setLoginError('');
    const existingUser = usersWithDerivedRoles.find(u => u.email.toLowerCase() === googleUser.email.toLowerCase());
    if (existingUser) {
        handleLogin(existingUser);
    } else {
        if (systemSettings.allowSelfSignup) {
            setPendingGoogleUser(googleUser);
            setIsGoogleSignupModalOpen(true);
        } else {
            setLoginError('Account not found. Please contact an administrator to have an account created for you.');
        }
    }
  };

  const handleCompleteGoogleSignup = (schoolId: number) => {
    if (!pendingGoogleUser || !schoolId) return;
    
    const newUser: Omit<User, 'id' | 'role'> = {
        ...pendingGoogleUser,
        permissions: [{ schoolId, departmentIds: [] }],
        password: `google-auth-${Date.now()}`, // Mock password for internal consistency
        isApproved: false, // User starts in a pending state
        isSuspended: false,
        accessibilitySettings: { colorMode: 'system', useDyslexicFont: false, uiTextSize: 'regular' },
    };
    
    const newUserId = Date.now();
    const createdUser: Omit<User, 'role'> = { ...newUser, id: newUserId, avatarColor: generateRandomColor() };
    setUsers(prev => [...prev, createdUser]);

    // Re-derive roles to find the newly created user with their correct role
    const createdUserWithRole = { ...createdUser, role: 'User' as Role };

    const schoolForUser = schools.find(s => s.id === schoolId);
    if (schoolForUser?.managerId) {
        const manager = usersWithDerivedRoles.find(u => u.id === schoolForUser.managerId);
        if (manager) {
            const userName = `${createdUser.firstName} ${createdUser.lastName}`;
            const managerName = `${manager.firstName} ${manager.lastName}`;
            if (isEmailConfigured) {
                window.alert(`An email has been sent to the school manager (${managerName}) to approve the new user: ${userName}.`);
            } else {
                window.alert(`New user ${userName} requires approval from their manager (${managerName}), but the email service is not configured to send a notification.`);
            }
        }
    }

    setIsGoogleSignupModalOpen(false);
    setPendingGoogleUser(null);
    handleLogin(createdUserWithRole);
  };


  const handleLogout = () => {
    setCurrentUser(null);
    setOriginalUser(null);
    setMasqueradingAs(null);
    setCurrentView('login');
    window.location.hash = '';
  };

  const handleNavigateToUpload = () => {
    setEditingMinute(null);
    setNewMinuteData(null);
    setCurrentView('upload');
  };

  const handleProcessRequest = async ({ minutesFile, audioFile, templateContent, meetingType, schoolId }: { minutesFile: File | null, audioFile: File | null, templateContent: string, meetingType: string, schoolId: number }) => {
      setIsProcessingFile(true);

      if (audioFile) {
          try {
              const { transcript, speakers } = await transcribeAudio(audioFile);
              setPendingTranscript({ transcript, templateContent, meetingType, schoolId });
              setSpeakerIdData(speakers.map(s => ({ id: s.id, name: '', role: '', audioSnippetBase64: s.audioSnippetBase64 })));
              setIsSpeakerIdModalOpen(true);
          } catch (error) {
              console.error("Audio transcription failed:", error);
              alert("Failed to transcribe the audio file. Please try again.");
              setIsProcessingFile(false);
          }
      } else if (minutesFile) {
          try {
              const minutesText = await extractTextFromFile(minutesFile);
              setNewMinuteData({ originalContent: minutesText, templateContent, meetingType, schoolId });
              setEditingMinute(null);
              setStartInEditMode(true);
              setCurrentView('editing');
          } catch (error: any) {
              console.error("File processing error:", error);
              alert(`Error reading file: ${error.message}`);
              setIsProcessingFile(false);
          }
      } else {
          setIsProcessingFile(false);
      }
  };
  
  const handleSpeakersIdentified = (identifiedSpeakers: SpeakerIdData[]) => {
      if (!pendingTranscript) return;
      
      let finalTranscript = pendingTranscript.transcript;
      identifiedSpeakers.forEach(speaker => {
          const speakerLabel = new RegExp(`${speaker.id}:`, 'g');
          const speakerName = speaker.name.trim();
          const speakerRole = speaker.role.trim();
          let replacement = speakerName ? `**${speakerName}**:` : `${speaker.id}:`;
          if (speakerName && speakerRole) {
              replacement = `**${speakerName} (${speakerRole})**:`;
          }
          finalTranscript = finalTranscript.replace(speakerLabel, replacement);
      });
  
      setNewMinuteData({
          originalContent: finalTranscript,
          templateContent: pendingTranscript.templateContent,
          meetingType: pendingTranscript.meetingType,
          schoolId: pendingTranscript.schoolId,
      });
      setEditingMinute(null);
      setStartInEditMode(true);
      setCurrentView('editing');
      
      setIsSpeakerIdModalOpen(false);
      setSpeakerIdData([]);
      setPendingTranscript(null);
      setIsProcessingFile(false);
  };

  const handleCloseSpeakerIdModal = () => {
    setIsSpeakerIdModalOpen(false);
    setSpeakerIdData([]);
    setPendingTranscript(null);
    setIsProcessingFile(false);
  }

  const handleViewMinute = (minuteId: number) => {
    const minute = minutes.find(m => m.id === minuteId);
    if (minute) {
        setEditingMinute(minute);
        setNewMinuteData(null);
        setStartInEditMode(false); 
        setCurrentView('editing');
    }
  };

  const handleEditMinute = (minuteId: number) => {
    const minute = minutes.find(m => m.id === minuteId);
    if (minute) {
        setEditingMinute(minute);
        setNewMinuteData(null);
        setStartInEditMode(true); 
        setCurrentView('editing');
    }
  };
  
  const handleDeleteMinute = (minuteId: number) => {
      const minuteToDelete = minutes.find(m => m.id === minuteId);
      if (minuteToDelete) {
          if (window.confirm(`Are you sure you want to delete "${minuteToDelete.name}"? This action cannot be undone.`)) {
              setMinutes(prevMinutes => prevMinutes.filter(m => m.id !== minuteId));
          }
      }
  };
  
  const handleSaveMinute = (minuteData: { name: string; originalContent: string; editedContent: string; id?: number; meetingType: string; schoolId: number; }) => {
    if (!currentUser) return;

    if (minuteData.id) {
        setMinutes(prevMinutes => prevMinutes.map(m => m.id === minuteData.id ? { ...m, ...minuteData } : m));
    } else {
        const newMinute: MinuteDocument = {
            id: Date.now(),
            name: minuteData.name,
            createdAt: new Date().toLocaleDateString(),
            creatorId: currentUser.id,
            originalContent: minuteData.originalContent,
            editedContent: minuteData.editedContent,
            meetingType: minuteData.meetingType,
            schoolId: minuteData.schoolId,
        };
        setMinutes(prevMinutes => [newMinute, ...prevMinutes]);
    }
    setCurrentView('dashboard');
  };

  const handleBackToDashboard = () => {
    setEditingMinute(null);
    setNewMinuteData(null);
    setCurrentView('dashboard');
  };

  const handleNavigateToAdmin = () => {
    if (currentUser?.role === 'Admin' || currentUser?.role === 'Manager') {
      setCurrentView('admin');
    }
  };
  
  const handleExitAdmin = () => {
      setCurrentView('dashboard');
  }

  const handleCreateUser = (newUser: Omit<User, 'id' | 'role'>) => {
    const userWithDefaults: Omit<User, 'id' | 'role'> = {
        ...newUser,
        isApproved: true,
        isSuspended: false,
        accessibilitySettings: { colorMode: 'system', useDyslexicFont: false, uiTextSize: 'regular' },
    };
    setUsers(prevUsers => [...prevUsers, { ...userWithDefaults, id: Date.now(), avatarColor: generateRandomColor() }]);
    if (isEmailConfigured) {
        window.alert(`An email has been sent to ${newUser.email} to complete the signup process.`);
    } else {
        window.alert(`User created, but email service is not configured. No welcome email sent.`);
    }
  };

  const handleUpdateUser = (updatedUser: Omit<User, 'role'>) => {
    setUsers(prevUsers => prevUsers.map(user => user.id === updatedUser.id ? { ...user, ...updatedUser } : user));
    
    if (currentUser && currentUser.id === updatedUser.id) {
        const updatedUserWithRole = usersWithDerivedRoles.find(u => u.id === updatedUser.id);
        if (updatedUserWithRole) {
          setCurrentUser(prev => ({ ...prev!, ...updatedUserWithRole }));
        }
    }
  };

  const handleApproveUser = (userId: number) => {
    const userToApprove = users.find(u => u.id === userId);
    if (userToApprove) {
        handleUpdateUser({ ...userToApprove, isApproved: true });
        window.alert(`User ${userToApprove.firstName} ${userToApprove.lastName} has been approved and now has full access.`);
    }
  };

  const handleToggleUserSuspension = (userId: number) => {
    setUsers(prevUsers => prevUsers.map(user => user.id === userId ? { ...user, isSuspended: !user.isSuspended } : user));
  };
  
  const handleDeleteUser = (userId: number) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
        setUsers(prevUsers => prevUsers.filter(user => user.id !== userId));
    }
  };

  const handleCreateSchool = (newSchoolData: Omit<School, 'id'>) => {
    if (schools.find(s => s.name.toLowerCase() === newSchoolData.name.toLowerCase())) {
        window.alert(`A school with the name "${newSchoolData.name}" already exists.`);
        return;
    }
    const newSchool: School = { ...newSchoolData, id: Date.now() };
    setSchools(prevSchools => [...prevSchools, newSchool]);
  };

  const handleUpdateSchool = (updatedSchool: School) => {
      const originalSchool = schools.find(s => s.id === updatedSchool.id);
      if (!originalSchool) return;
      
      if (originalSchool.name.toLowerCase() !== updatedSchool.name.toLowerCase() && schools.some(s => s.id !== updatedSchool.id && s.name.toLowerCase() === updatedSchool.name.toLowerCase())) {
        window.alert(`A school with the name "${updatedSchool.name}" already exists.`);
        return;
      }
      setSchools(prevSchools => prevSchools.map(s => s.id === updatedSchool.id ? updatedSchool : s));
  };

  const handleDeleteSchool = (schoolId: number) => {
      const schoolToDelete = schools.find(s => s.id === schoolId);
      if (!schoolToDelete) return;
      
      if (window.confirm(`Are you sure you want to delete "${schoolToDelete.name}"? This will unassign any associated users from the school and delete associated departments. This action cannot be undone.`)) {
          setSchools(prevSchools => prevSchools.filter(s => s.id !== schoolId));
          setUsers(prevUsers => prevUsers.map(u => ({ ...u, permissions: u.permissions.filter(p => p.schoolId !== schoolId) })));
          
          const deptsToDelete = departments.filter(d => d.schoolId === schoolId).map(d => d.id);
          setDepartments(prev => prev.filter(d => d.schoolId !== schoolId));
          setUsers(prev => prev.map(u => ({
              ...u,
              permissions: u.permissions.map(p => ({ ...p, departmentIds: p.departmentIds.filter(id => !deptsToDelete.includes(id)) }))
          })));
      }
  };

  const handleCreateDepartment = (newDepartmentData: Omit<Department, 'id'>) => {
    const newDepartment: Department = { ...newDepartmentData, id: Date.now() };
    setDepartments(prev => [...prev, newDepartment]);
  };

  const handleUpdateDepartment = (updatedDepartment: Department) => {
    setDepartments(prev => prev.map(d => d.id === updatedDepartment.id ? updatedDepartment : d));
  };
  
  const handleDeleteDepartment = (departmentId: number) => {
    if (window.confirm('Are you sure you want to delete this department? This will unassign any users from it.')) {
        setDepartments(prev => prev.filter(d => d.id !== departmentId));
        setUsers(prev => prev.map(u => ({
            ...u,
            permissions: u.permissions.map(p => ({ ...p, departmentIds: p.departmentIds.filter(id => id !== departmentId) }))
        })));
    }
  };
  
  const handleEditMeetingType = (id: number) => {
    const type = meetingTypes.find(mt => mt.id === id);
    if(type) {
        setEditingMeetingType(type);
        setCurrentView('meetingTypeEditing');
    }
  };

  const handleCreateNewMeetingType = (initialContent: string = '') => {
    if (!currentUser) return;
    const newMeetingType: MeetingType = {
        id: -1, 
        name: 'Untitled Template',
        content: initialContent,
        scope: 'global',
        schoolIds: null,
        creatorId: currentUser.id
    };
    setEditingMeetingType(newMeetingType);
    setCurrentView('meetingTypeEditing');
  };

  const handleSaveMeetingType = (data: MeetingType) => {
    if (data.id === -1) { 
        setMeetingTypes(prev => [...prev, { ...data, id: Date.now() }]);
    } else { 
        setMeetingTypes(prev => prev.map(mt => mt.id === data.id ? data : mt));
    }
    setEditingMeetingType(null);
    setCurrentView('admin');
  };

  const handleExitMeetingTypeEditor = () => {
    setEditingMeetingType(null);
    setCurrentView('admin');
  };

  const handleDeleteMeetingType = (meetingTypeId: number) => {
    if (window.confirm('Are you sure you want to delete this meeting type? This cannot be undone.')) {
        setMeetingTypes(prev => prev.filter(mt => mt.id !== meetingTypeId));
    }
  };

  const handleUpdateSystemSettings = (newSettings: SystemSettings) => {
    setSystemSettings(newSettings);
    if (newSettings.geminiApiKey) {
        updateApiKey(newSettings.geminiApiKey);
    }
  };

  const handleProfileUpdate = (updatedProfile: Omit<User, 'role'>) => {
      handleUpdateUser(updatedProfile);
      setPreviewAccessibilitySettings(null); // Clear preview on save
      setIsProfileModalOpen(false);
  };
  
  const handlePreviewAccessibilityChange = (settings: AccessibilitySettings) => {
    setPreviewAccessibilitySettings(settings);
  };
  
  const handleStartMasquerade = (userIdToMasqueradeAs: number) => {
    if (!currentUser || currentUser.role !== 'Admin') return;
    const targetUser = usersWithDerivedRoles.find(u => u.id === userIdToMasqueradeAs);
    if (targetUser) {
        setOriginalUser(currentUser);
        setMasqueradingAs(targetUser);
        setCurrentUser(targetUser);
        setCurrentView('dashboard');
    }
  };

  const handleEndMasquerade = () => {
    if (originalUser) {
        setCurrentUser(originalUser);
        setOriginalUser(null);
        setMasqueradingAs(null);
        setCurrentView('admin'); // Go back to the admin panel
    }
  };

  const handleCreateTestData = () => {
    let idCounter = Date.now();
    const testPassword = 'P@ssword01!';

    // 1. Schools
    const schoolNames = ['Gryffindor', 'Hufflepuff', 'Slytherin'];
    const newSchools: School[] = schoolNames.map(name => ({
        id: ++idCounter,
        name,
        isTestData: true,
        managerId: null, // will be assigned later
    }));

    // 2. Departments
    const departmentData: { [key: string]: string[] } = {
        Gryffindor: ['Transfiguration', 'Charms', 'Defence Against the Dark Arts', 'Herbology'],
        Hufflepuff: ['Potions', 'History of Magic', 'Astronomy', 'Care of Magical Creatures'],
        Slytherin: ['Divination', 'Arithmancy', 'Ancient Runes', 'Muggle Studies'],
    };

    const newDepartments: Department[] = newSchools.flatMap(school =>
        departmentData[school.name].map(deptName => ({
            id: ++idCounter,
            name: deptName,
            schoolId: school.id,
            managerId: null, // will be assigned later
            isTestData: true,
        }))
    );
    
    // 3. Users
    let newUsers: Omit<User, 'role'>[] = [];

    // School Managers
    const schoolManagersData = [
        { name: 'Albus Dumbledore', schoolName: 'Gryffindor' },
        { name: 'Minerva McGonagall', schoolName: 'Hufflepuff' },
        { name: 'Dolores Umbridge', schoolName: 'Slytherin' },
    ];

    schoolManagersData.forEach(data => {
        const school = newSchools.find(s => s.name === data.schoolName);
        if (school) {
            const [firstName, lastName] = data.name.split(' ');
            const newUser = {
                id: ++idCounter,
                firstName,
                lastName,
                email: `${firstName.charAt(0).toLowerCase()}.${lastName.toLowerCase()}@hogwarts.edu`.replace(/\s/g, ''),
                password: testPassword,
                permissions: [{ schoolId: school.id, departmentIds: [] }],
                isApproved: true, isSuspended: false, isTestData: true,
                accessibilitySettings: { colorMode: 'system' as ColorMode, useDyslexicFont: false, uiTextSize: 'regular' as UITextSize },
            };
            newUsers.push(newUser);
            school.managerId = newUser.id;
        }
    });

    // Department Managers
    const deptManagersData = [
        { name: 'Pomona Sprout', deptName: 'Herbology' },
        { name: 'Filius Flitwick', deptName: 'Charms' },
        { name: 'Severus Snape', deptName: 'Potions' },
        { name: 'Cuthbert Binns', deptName: 'History of Magic' },
        { name: 'Remus Lupin', deptName: 'Defence Against the Dark Arts' },
        { name: 'Sybill Trelawney', deptName: 'Divination' },
        { name: 'Septima Vector', deptName: 'Arithmancy' },
        { name: 'Charity Burbage', deptName: 'Muggle Studies'},
    ];

    deptManagersData.forEach(data => {
        const department = newDepartments.find(d => d.name === data.deptName);
        if (department) {
            const [firstName, lastName] = data.name.split(' ');
            const newUser = {
                id: ++idCounter,
                firstName,
                lastName,
                email: `${firstName.charAt(0).toLowerCase()}.${lastName.toLowerCase()}@hogwarts.edu`.replace(/\s/g, ''),
                password: testPassword,
                permissions: [{ schoolId: department.schoolId, departmentIds: [department.id] }],
                isApproved: true, isSuspended: false, isTestData: true,
                accessibilitySettings: { colorMode: 'system' as ColorMode, useDyslexicFont: false, uiTextSize: 'regular' as UITextSize },
            };
            newUsers.push(newUser);
            department.managerId = newUser.id;
        }
    });
    
    // Student Users
    const studentsData: { [key: string]: string[] } = {
        'Transfiguration': ['Harry Potter', 'Hermione Granger'],
        'Charms': ['Ron Weasley', 'Dean Thomas'],
        'Defence Against the Dark Arts': ['Neville Longbottom', 'Ginny Weasley'],
        'Herbology': ['Fred Weasley', 'George Weasley'],
        'Potions': ['Cedric Diggory', 'Nymphadora Tonks'],
        'History of Magic': ['Hannah Abbott', 'Susan Bones'],
        'Astronomy': ['Justin Finch-Fletchley', 'Ernie Macmillan'],
        'Care of Magical Creatures': ['Zacharias Smith', 'Leanne'],
        'Divination': ['Draco Malfoy', 'Pansy Parkinson'],
        'Arithmancy': ['Vincent Crabbe', 'Gregory Goyle'],
        'Ancient Runes': ['Blaise Zabini', 'Millicent Bulstrode'],
        'Muggle Studies': ['Theodore Nott', 'Daphne Greengrass'],
    };
    
    let studentUsers: Omit<User, 'role'>[] = [];
    Object.entries(studentsData).forEach(([deptName, studentNames]) => {
        const department = newDepartments.find(d => d.name === deptName);
        if (department) {
            studentNames.forEach(name => {
                const nameParts = name.split(' ');
                const firstName = nameParts[0];
                const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';
                const emailLastName = lastName ? lastName.toLowerCase() : '';

                const newUser = {
                    id: ++idCounter,
                    firstName,
                    lastName,
                    email: `${firstName.charAt(0).toLowerCase()}${emailLastName}@hogwarts.edu`.replace(/\s/g, ''),
                    password: testPassword,
                    permissions: [{ schoolId: department.schoolId, departmentIds: [department.id] }],
                    isApproved: true, isSuspended: false, isTestData: true,
                    accessibilitySettings: { colorMode: 'system' as ColorMode, useDyslexicFont: false, uiTextSize: 'regular' as UITextSize },
                };
                newUsers.push(newUser);
                studentUsers.push(newUser);
            });
        }
    });

    // 4. Meeting Types
    const newMeetingTypes: MeetingType[] = [
        { id: ++idCounter, name: 'School Council Minutes', content: SCHOOL_COUNCIL_MINUTES_TEMPLATE, scope: 'global', schoolIds: null, creatorId: 1, isTestData: true },
        { id: ++idCounter, name: 'Heads of Department Meeting', content: HEADS_OF_DEPARTMENT_TEMPLATE, scope: 'global', schoolIds: null, creatorId: 1, isTestData: true },
        { id: ++idCounter, name: 'Staff 1-on-1 Meeting', content: STAFF_1_ON_1_TEMPLATE, scope: 'global', schoolIds: null, creatorId: 1, isTestData: true },
        { id: ++idCounter, name: 'Parent Complaint Resolution', content: PARENT_COMPLAINT_TEMPLATE, scope: 'global', schoolIds: null, creatorId: 1, isTestData: true },
    ];

    // 5. Minutes for each user
    const newMinutes: MinuteDocument[] = studentUsers.flatMap(user => {
        const schoolId = user.permissions[0]?.schoolId;
        if (!schoolId) return [];
        return Array.from({ length: 3 }).map((_, i) => {
            const date = new Date();
            date.setDate(date.getDate() - (i + 1) * 7); // weekly meetings for the past 3 weeks
            return {
                id: ++idCounter,
                name: `Random Meeting ${i + 1} for ${user.firstName}`,
                createdAt: date.toLocaleDateString(),
                creatorId: user.id,
                originalContent: `This is random meeting content number ${i + 1}.`,
                editedContent: `<h1>Random Meeting ${i + 1} for ${user.firstName}</h1><p>Meeting held on ${date.toLocaleDateString()}.</p>`,
                meetingType: 'Staff 1-on-1 Meeting',
                schoolId,
                isTestData: true,
            };
        });
    });

    // 6. Update state
    setSchools(prev => [...prev, ...newSchools]);
    setDepartments(prev => [...prev, ...newDepartments]);
    setUsers(prev => [...prev, ...newUsers]);
    setMeetingTypes(prev => [...prev, ...newMeetingTypes]);
    setMinutes(prev => [...prev, ...newMinutes]);

    alert('Testing content created successfully!');
  };

  const handleRemoveTestData = () => {
    if (window.confirm('Are you sure you want to remove all testing content? This action cannot be undone.')) {
        // Set the loading state to true immediately. React will schedule a re-render.
        setIsRemovingTestData(true);

        // Defer the data removal operation to the next tick of the event loop.
        // This ensures the browser has a chance to render the loading spinner
        // before the main thread is potentially blocked by the filtering operations.
        setTimeout(() => {
            setSchools(prev => prev.filter(item => !item.isTestData));
            setDepartments(prev => prev.filter(item => !item.isTestData));
            setUsers(prev => prev.filter(item => !item.isTestData));
            setMeetingTypes(prev => prev.filter(item => !item.isTestData));
            setMinutes(prev => prev.filter(item => !item.isTestData));
            
            // Once the data is removed, set the loading state back to false.
            // This will be batched with the data updates for a single re-render.
            setIsRemovingTestData(false);
        }, 50); // Using a small delay to ensure the UI update is visible.
    }
  };


  const derivedCurrentUser = useMemo(() => {
    return usersWithDerivedRoles.find(u => u.id === (masqueradingAs || currentUser)?.id) || null;
  }, [usersWithDerivedRoles, currentUser, masqueradingAs]);

  const visibleMinutes = useMemo(() => {
    if (!derivedCurrentUser) return [];
    if (derivedCurrentUser.role === 'Admin') return minutes;
    
    const userSchoolIds = new Set(derivedCurrentUser.permissions.map(p => p.schoolId));
    
    // Managers see all minutes from schools they manage
    const managedSchoolIds = new Set(schools.filter(s => s.managerId === derivedCurrentUser.id).map(s => s.id));
    const managedDeptIds = new Set(departments.filter(d => d.managerId === derivedCurrentUser.id).map(d => d.id));
    
    if (derivedCurrentUser.role === 'Manager') {
        const creatorIdsInManagedDepts = new Set(users.filter(u => 
            u.permissions.some(p => p.departmentIds.some(deptId => managedDeptIds.has(deptId)))
        ).map(u => u.id));

        return minutes.filter(m => 
            managedSchoolIds.has(m.schoolId) ||
            creatorIdsInManagedDepts.has(m.creatorId) ||
            m.creatorId === derivedCurrentUser.id
        );
    }
    
    // Regular users see their own minutes and minutes from their school(s)
    return minutes.filter(m => m.creatorId === derivedCurrentUser.id || userSchoolIds.has(m.schoolId));
  }, [derivedCurrentUser, minutes, users, schools, departments]);

  const visibleUsersForAdmin = useMemo(() => {
      if (!derivedCurrentUser) return [];
      if (derivedCurrentUser.role === 'Admin') return usersWithDerivedRoles;
      
      const manageableSchoolIds = new Set(schools.filter(s => s.managerId === derivedCurrentUser.id).map(s => s.id));
      const manageableDeptIds = new Set(departments.filter(d => d.managerId === derivedCurrentUser.id).map(d => d.id));

      return usersWithDerivedRoles.filter(u =>
          u.permissions.some(p =>
              manageableSchoolIds.has(p.schoolId) ||
              p.departmentIds.some(deptId => manageableDeptIds.has(deptId))
          )
      );
  }, [derivedCurrentUser, usersWithDerivedRoles, schools, departments]);
  
  const manageableSchoolIdsForManager = useMemo(() => {
      if (derivedCurrentUser?.role !== 'Manager') return [];
      return schools.filter(s => s.managerId === derivedCurrentUser.id).map(s => s.id);
  }, [derivedCurrentUser, schools]);

  const manageableDeptIdsForManager = useMemo(() => {
      if (derivedCurrentUser?.role !== 'Manager') return [];
      return departments.filter(d => d.managerId === derivedCurrentUser.id).map(d => d.id);
  }, [derivedCurrentUser, departments]);


  const visibleSchoolsForAdmin = useMemo(() => {
      if (!derivedCurrentUser) return [];
      if (derivedCurrentUser.role === 'Admin') return schools;
      const schoolIds = new Set(derivedCurrentUser.permissions.map(p => p.schoolId));
      return schools.filter(s => schoolIds.has(s.id));
  }, [derivedCurrentUser, schools]);

  const visibleMeetingTypes = useMemo(() => {
      if (!derivedCurrentUser) return [];
      if (derivedCurrentUser.role === 'Admin') return meetingTypes;
      const userSchoolIds = new Set(derivedCurrentUser.permissions.map(p => p.schoolId));
      return meetingTypes.filter(mt => 
        mt.scope === 'global' || 
        (mt.schoolIds && mt.schoolIds.some(id => userSchoolIds.has(id)))
      );
  }, [derivedCurrentUser, meetingTypes]);
  
  const pendingApprovalsCount = useMemo(() => {
      if (!derivedCurrentUser || derivedCurrentUser.role === 'User') return 0;
      if (derivedCurrentUser.role === 'Admin') {
          return users.filter(u => !u.isApproved).length;
      }
      // Manager role
      const manageableSchoolIds = new Set(schools.filter(s => s.managerId === derivedCurrentUser.id).map(s => s.id));
      return users.filter(u => 
          !u.isApproved && u.permissions.some(p => manageableSchoolIds.has(p.schoolId))
      ).length;
  }, [derivedCurrentUser, users, schools]);
  
  const hasTestData = useMemo(() => schools.some(s => s.isTestData), [schools]);

  const accessibilityClasses = useMemo(() => {
    const settings = previewAccessibilitySettings || (masqueradingAs || currentUser)?.accessibilitySettings;
    if (!settings) return '';
    const fontClass = settings.useDyslexicFont ? 'font-dyslexic' : 'font-sans';
    const sizeClass = {
        small: 'text-sm',
        regular: 'text-base',
        large: 'text-lg',
    }[settings.uiTextSize] || 'text-base';
    return `${fontClass} ${sizeClass}`;
  }, [currentUser, masqueradingAs, previewAccessibilitySettings]);


  const renderView = () => {
    switch (currentView) {
      case 'login':
        return <Login onLogin={handleLogin} onGoogleLogin={handleGoogleLogin} loginError={loginError} users={usersWithDerivedRoles} systemSettings={systemSettings} isEmailConfigured={isEmailConfigured} />;
      case 'dashboard':
        if (derivedCurrentUser) {
          return <Dashboard 
                    user={derivedCurrentUser} 
                    users={usersWithDerivedRoles}
                    schools={schools}
                    minutes={visibleMinutes} 
                    onLogout={handleLogout} 
                    onNavigateToAdmin={handleNavigateToAdmin}
                    onViewMinute={handleViewMinute}
                    onEditMinute={handleEditMinute}
                    onDeleteMinute={handleDeleteMinute}
                    onCreateNew={handleNavigateToUpload}
                    onOpenProfileModal={() => setIsProfileModalOpen(true)}
                    pendingApprovalsCount={pendingApprovalsCount}
                 />;
        }
        return null;
      case 'upload':
        if (derivedCurrentUser) {
          return <FileUpload 
                    onProcessRequest={handleProcessRequest} 
                    user={derivedCurrentUser}
                    schools={schools.filter(s => derivedCurrentUser.permissions.some(p => p.schoolId === s.id))}
                    availableMeetingTypes={visibleMeetingTypes}
                    onLogout={handleLogout}
                    onNavigateToAdmin={handleNavigateToAdmin}
                    onBackToDashboard={handleBackToDashboard}
                    onOpenProfileModal={() => setIsProfileModalOpen(true)}
                    pendingApprovalsCount={pendingApprovalsCount}
                    isProcessing={isProcessingFile}
                 />;
        }
        return null;
      case 'editing':
         if (derivedCurrentUser) {
            return <EditorView 
                      user={derivedCurrentUser}
                      users={usersWithDerivedRoles}
                      schools={schools}
                      onLogout={handleLogout}
                      onNavigateToAdmin={handleNavigateToAdmin}
                      onBackToDashboard={handleBackToDashboard}
                      onSave={handleSaveMinute}
                      existingMinute={editingMinute}
                      newMinuteData={newMinuteData}
                      startInEditMode={startInEditMode}
                      onOpenProfileModal={() => setIsProfileModalOpen(true)}
                      pendingApprovalsCount={pendingApprovalsCount}
                   />;
         }
         return null;
        case 'review':
            return <ReviewView content={reviewContent} onReset={() => {
                window.location.hash = '';
                setCurrentView('login');
            }} />;
        case 'admin':
            if (derivedCurrentUser && (derivedCurrentUser.role === 'Admin' || derivedCurrentUser.role === 'Manager')) {
                return <AdminPanel 
                          users={visibleUsersForAdmin}
                          allUsers={usersWithDerivedRoles}
                          schools={visibleSchoolsForAdmin}
                          allSchools={schools}
                          departments={departments}
                          meetingTypes={visibleMeetingTypes}
                          onExit={handleExitAdmin}
                          onCreateUser={handleCreateUser}
                          onUpdateUser={handleUpdateUser}
                          onDeleteUser={handleDeleteUser}
                          onCreateSchool={handleCreateSchool}
                          onUpdateSchool={handleUpdateSchool}
                          onDeleteSchool={handleDeleteSchool}
                          onCreateDepartment={handleCreateDepartment}
                          onUpdateDepartment={handleUpdateDepartment}
                          onDeleteDepartment={handleDeleteDepartment}
                          onEditMeetingType={handleEditMeetingType}
                          onCreateNewMeetingType={handleCreateNewMeetingType}
                          onDeleteMeetingType={handleDeleteMeetingType}
                          currentUser={derivedCurrentUser}
                          systemSettings={systemSettings}
                          onUpdateSystemSettings={handleUpdateSystemSettings}
                          isEmailConfigured={isEmailConfigured}
                          onApproveUser={handleApproveUser}
                          onToggleUserSuspension={handleToggleUserSuspension}
                          onStartMasquerade={handleStartMasquerade}
                          manageableSchoolIds={manageableSchoolIdsForManager}
                          manageableDeptIds={manageableDeptIdsForManager}
                          onCreateTestData={handleCreateTestData}
                          onRemoveTestData={handleRemoveTestData}
                          hasTestData={hasTestData}
                          isRemovingTestData={isRemovingTestData}
                        />;
            }
            return null;
        case 'meetingTypeEditing':
            if (derivedCurrentUser && editingMeetingType) {
                return <MeetingTypeEditorView 
                            meetingTypeToEdit={editingMeetingType}
                            onSave={handleSaveMeetingType}
                            onCancel={handleExitMeetingTypeEditor}
                            currentUser={derivedCurrentUser}
                            allSchools={schools}
                        />;
            }
            return null;
      default:
        return <div>Invalid view state</div>;
    }
  };

  return (
    <div className={`bg-slate-100 dark:bg-slate-950 ${accessibilityClasses}`}>
      {renderView()}
      {derivedCurrentUser && isProfileModalOpen && (
        <ProfileModal 
            isOpen={isProfileModalOpen}
            onClose={() => {
                setIsProfileModalOpen(false);
                setPreviewAccessibilitySettings(null); // Clear preview on close
            }}
            onSave={handleProfileUpdate}
            user={derivedCurrentUser}
            allSchools={schools}
            allDepartments={departments}
            onPreviewSettingsChange={handlePreviewAccessibilityChange}
        />
      )}
      {isGoogleSignupModalOpen && (
        <GoogleUserSelectionModal
            isOpen={isGoogleSignupModalOpen}
            onClose={() => setIsGoogleSignupModalOpen(false)}
            onComplete={handleCompleteGoogleSignup}
            schools={schools}
        />
      )}
      {isSpeakerIdModalOpen && (
        <SpeakerIdModal
            isOpen={isSpeakerIdModalOpen}
            onClose={handleCloseSpeakerIdModal}
            onSave={handleSpeakersIdentified}
            speakers={speakerIdData}
        />
      )}
       {masqueradingAs && (
        <div className="fixed bottom-0 left-0 right-0 bg-green-600 text-white p-3 text-center text-sm shadow-lg z-50 flex justify-between items-center px-8">
            <span>
                You are masquerading as <strong>{masqueradingAs.firstName} {masqueradingAs.lastName}</strong>.
            </span>
            <button
                onClick={handleEndMasquerade}
                className="px-4 py-1 bg-white text-green-700 font-semibold rounded-md hover:bg-green-100"
            >
                Return to Admin Role
            </button>
        </div>
      )}
    </div>
  );
};

export default App;
