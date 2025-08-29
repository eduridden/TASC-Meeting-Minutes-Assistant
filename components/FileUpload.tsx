
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { TASC_SCHOOLS_CORPORATION } from '../constants';
import { User, MeetingType, School } from '../types';
import UserAvatar from './UserAvatar';
import AudioRecorderModal from './AudioRecorderModal';

interface FileUploadProps {
  onProcessRequest: (payload: { minutesFile: File | null, audioFile: File | null, templateContent: string, meetingType: string, schoolId: number }) => void;
  user: User;
  schools: School[];
  availableMeetingTypes: MeetingType[];
  onLogout: () => void;
  onNavigateToAdmin: () => void;
  onBackToDashboard: () => void;
  onOpenProfileModal: () => void;
  pendingApprovalsCount: number;
  isProcessing: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({ 
    onProcessRequest, 
    user, 
    schools, 
    availableMeetingTypes,
    onLogout, 
    onNavigateToAdmin, 
    onBackToDashboard, 
    onOpenProfileModal,
    pendingApprovalsCount,
    isProcessing,
}) => {
  const [error, setError] = useState<string | null>(null);
  const [minutesFile, setMinutesFile] = useState<File | null>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(availableMeetingTypes[0]?.id.toString() || '');
  const [selectedSchoolId, setSelectedSchoolId] = useState<number>(user.permissions[0]?.schoolId || 0);

  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const [isAudioRecorderOpen, setIsAudioRecorderOpen] = useState(false);
  
  useEffect(() => {
    // Pre-select the first available template if the list changes
    if (availableMeetingTypes.length > 0 && !availableMeetingTypes.find(mt => mt.id.toString() === selectedTemplateId)) {
        setSelectedTemplateId(availableMeetingTypes[0].id.toString());
    }
  }, [availableMeetingTypes, selectedTemplateId]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
        const target = event.target as Node;
        if (profileMenuRef.current && !profileMenuRef.current.contains(target)) {
            setIsProfileMenuOpen(false);
        }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
        document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleMinutesFileSelect = (file: File | null | undefined) => {
    if (file) {
      setMinutesFile(file);
      setError(null);
    }
  };
  
  const handleAudioFileSelect = (file: File | null | undefined) => {
    if (file) {
      setAudioFile(file);
      setError(null);
    }
  };

  const handleRemoveFile = (type: 'minutes' | 'audio', e: React.MouseEvent) => {
      e.stopPropagation();
      e.preventDefault();
      if (type === 'minutes') {
          setMinutesFile(null);
          const fileInput = document.getElementById('minutes-file-upload') as HTMLInputElement;
          if(fileInput) fileInput.value = '';
      } else {
          setAudioFile(null);
          const fileInput = document.getElementById('audio-file-upload') as HTMLInputElement;
          if(fileInput) fileInput.value = '';
      }
  }
  
  const handleRecordingComplete = (recordedAudioFile: File) => {
    setIsAudioRecorderOpen(false);
    const selectedTemplate = availableMeetingTypes.find(mt => mt.id.toString() === selectedTemplateId);
    const selectedSchool = schools.find(s => s.id === selectedSchoolId);
     if (!selectedTemplate) {
      setError('Selected meeting type not found. Please select a meeting type before recording.');
      return;
    }
     if (!selectedSchoolId) {
        setError('Please select a school before recording.');
        return;
    }
    onProcessRequest({
        minutesFile: null,
        audioFile: recordedAudioFile,
        templateContent: selectedTemplate.content.replace(/\[Insert School Name\]/g, selectedSchool?.name || TASC_SCHOOLS_CORPORATION),
        meetingType: selectedTemplate.name,
        schoolId: selectedSchoolId,
    });
  }

  const handleSubmit = useCallback(async () => {
    if (!minutesFile && !audioFile) {
      setError('Please select your notes file or an audio file.');
      return;
    }
    if (!selectedTemplateId) {
      setError('Please select a meeting type.');
      return;
    }
    if (!selectedSchoolId) {
        setError('Please select a school.');
        return;
    }
    setError(null);

    const selectedTemplate = availableMeetingTypes.find(mt => mt.id.toString() === selectedTemplateId);
    if (!selectedTemplate) {
      setError('Selected meeting type not found. Please refresh and try again.');
      return;
    }
    const selectedSchool = schools.find(s => s.id === selectedSchoolId);

    onProcessRequest({
        minutesFile,
        audioFile,
        templateContent: selectedTemplate.content.replace(/\[Insert School Name\]/g, selectedSchool?.name || TASC_SCHOOLS_CORPORATION),
        meetingType: selectedTemplate.name,
        schoolId: selectedSchoolId
    });

  }, [minutesFile, audioFile, onProcessRequest, selectedSchoolId, selectedTemplateId, availableMeetingTypes, schools]);

  const onDragOver = (event: React.DragEvent<HTMLLabelElement>) => event.preventDefault();
  const onMinutesDrop = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    if (isProcessing) return;
    handleMinutesFileSelect(event.dataTransfer.files?.[0]);
  };
   const onAudioDrop = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    if (isProcessing) return;
    handleAudioFileSelect(event.dataTransfer.files?.[0]);
  };
  
  const notesFormats = ".txt,.md,text/plain,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,.pdf,application/pdf";
  const audioFormats = ".mp3,.wav,audio/mpeg,audio/wav";

  return (
    <>
    <div className="flex flex-col h-screen bg-slate-50 dark:bg-slate-900">
      <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 p-4 flex items-center justify-between z-10 w-full shrink-0">
          <div className="flex items-center gap-4">
              <button
                  onClick={onBackToDashboard}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 rounded-md hover:bg-slate-200 dark:hover:bg-slate-600"
                  title="Back to Dashboard"
              >
                  <i className="fa-solid fa-house"></i>
                  <span className="hidden sm:inline">Dashboard</span>
              </button>
          </div>
          <div className="relative" ref={profileMenuRef}>
              <button onClick={() => setIsProfileMenuOpen(p => !p)}>
                  <UserAvatar user={user} notificationCount={pendingApprovalsCount} />
              </button>
              {isProfileMenuOpen && (
                  <div className="origin-top-right absolute right-0 mt-2 w-64 rounded-md shadow-lg bg-white dark:bg-slate-800 ring-1 ring-black ring-opacity-5 focus:outline-none">
                          <div className="py-1">
                          <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-700">
                              <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">{user.firstName} {user.lastName}</p>
                              <p className="text-sm text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
                          </div>
                          <button onClick={() => { onOpenProfileModal(); setIsProfileMenuOpen(false); }} className="text-left w-full block px-4 py-2 text-sm text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700">View Profile</button>
                          {(user.role === 'Admin' || user.role === 'Manager') && (
                              <button onClick={() => { onNavigateToAdmin(); setIsProfileMenuOpen(false); }} className="text-left w-full block px-4 py-2 text-sm text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700">Admin</button>
                          )}
                          {pendingApprovalsCount > 0 && (
                            <>
                                <div className="border-t border-slate-200 dark:border-slate-700 my-1"></div>
                                <div className="px-4 py-2">
                                    <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">NOTIFICATIONS</p>
                                    <button onClick={() => { onNavigateToAdmin(); setIsProfileMenuOpen(false); }} className="text-left w-full block mt-1 text-sm text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md p-2">
                                        {pendingApprovalsCount} user(s) awaiting approval
                                    </button>
                                </div>
                            </>
                        )}
                          <button onClick={onLogout} className="text-left w-full block px-4 py-2 text-sm text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700 border-t border-slate-200 dark:border-slate-700">Log out</button>
                      </div>
                  </div>
              )}
          </div>
      </header>
      <main className="flex-grow flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-4xl text-center bg-white dark:bg-slate-800 p-12 rounded-2xl shadow-2xl">
          <h1 className="text-4xl font-bold text-slate-800 dark:text-slate-100 mb-2">Create New Minute</h1>
          <p className="text-slate-600 dark:text-slate-400 mb-8">Select a meeting type, upload your notes or an audio recording, and I'll format them for you.</p>

          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="school-select" className="block text-sm font-medium text-slate-700 dark:text-slate-300 text-left mb-1">
                    Select your School
                  </label>
                  <select
                    id="school-select"
                    value={selectedSchoolId}
                    onChange={e => setSelectedSchoolId(Number(e.target.value))}
                    disabled={isProcessing}
                    className="block w-full pl-3 pr-10 py-2 text-base border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 dark:text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                  >
                    <option value={0}>{TASC_SCHOOLS_CORPORATION}</option>
                    <option disabled>────────────────────</option>
                    {schools.map(school => <option key={school.id} value={school.id}>{school.name}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="template-select" className="block text-sm font-medium text-slate-700 dark:text-slate-300 text-left mb-1">
                    Choose a Meeting Type
                  </label>
                  <select
                    id="template-select"
                    value={selectedTemplateId}
                    onChange={e => setSelectedTemplateId(e.target.value)}
                    disabled={isProcessing}
                    className="block w-full pl-3 pr-10 py-2 text-base border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 dark:text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                  >
                    {availableMeetingTypes.length > 0 ? (
                        availableMeetingTypes.map(mt => <option key={mt.id} value={mt.id}>{mt.name}</option>)
                    ) : (
                        <option disabled>No meeting types available</option>
                    )}
                  </select>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label onDragOver={onDragOver} onDrop={onMinutesDrop} htmlFor="minutes-file-upload" className={`relative block w-full rounded-lg border-2 p-8 text-center transition-colors ${minutesFile ? 'border-solid border-blue-500 bg-blue-50 dark:bg-blue-900/20' : `border-dashed border-slate-300 dark:border-slate-600 ${isProcessing ? 'bg-slate-50 dark:bg-slate-700' : 'hover:border-blue-500 dark:hover:border-blue-400 cursor-pointer'}`}`}>
                  {minutesFile ? (
                       <div className="flex flex-col items-center justify-center">
                          <i className="fa-solid fa-file-lines text-4xl text-blue-600 dark:text-blue-400"></i>
                          <span className="mt-2 block text-sm font-semibold text-slate-800 dark:text-slate-200 break-all">{minutesFile.name}</span>
                          <button onClick={(e) => handleRemoveFile('minutes', e)} className="mt-2 text-xs text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 font-semibold" aria-label="Remove selected file">Remove File</button>
                       </div>
                  ) : (
                      <>
                          <div className="flex justify-center text-slate-400 dark:text-slate-500"><i className="fa-solid fa-file-alt text-5xl"></i></div>
                          <span className="mt-2 block text-sm font-medium text-slate-600 dark:text-slate-400">Drop Notes Here</span>
                          <span className="mt-1 block text-xs text-slate-500 dark:text-slate-500">.txt, .docx, .pdf</span>
                      </>
                  )}
                  <input id="minutes-file-upload" type="file" className="sr-only" onChange={(e) => handleMinutesFileSelect(e.target.files?.[0])} accept={notesFormats} disabled={isProcessing} />
                </label>
                
                 <label onDragOver={onDragOver} onDrop={onAudioDrop} htmlFor="audio-file-upload" className={`relative block w-full rounded-lg border-2 p-8 text-center transition-colors ${audioFile ? 'border-solid border-green-500 bg-green-50 dark:bg-green-900/20' : `border-dashed border-slate-300 dark:border-slate-600 ${isProcessing ? 'bg-slate-50 dark:bg-slate-700' : 'hover:border-green-500 dark:hover:border-green-400 cursor-pointer'}`}`}>
                  {audioFile ? (
                       <div className="flex flex-col items-center justify-center">
                          <i className="fa-solid fa-file-audio text-4xl text-green-600 dark:text-green-400"></i>
                          <span className="mt-2 block text-sm font-semibold text-slate-800 dark:text-slate-200 break-all">{audioFile.name}</span>
                          <button onClick={(e) => handleRemoveFile('audio', e)} className="mt-2 text-xs text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 font-semibold" aria-label="Remove selected file">Remove File</button>
                       </div>
                  ) : (
                      <>
                          <div className="flex justify-center text-slate-400 dark:text-slate-500"><i className="fa-solid fa-microphone-lines text-5xl"></i></div>
                          <span className="mt-2 block text-sm font-medium text-slate-600 dark:text-slate-400">Drop Audio Here</span>
                          <span className="mt-1 block text-xs text-slate-500 dark:text-slate-500">.mp3, .wav</span>
                      </>
                  )}
                  <input id="audio-file-upload" type="file" className="sr-only" onChange={(e) => handleAudioFileSelect(e.target.files?.[0])} accept={audioFormats} disabled={isProcessing} />
                </label>
            </div>
            
            <div className="my-6 flex items-center">
                <div className="flex-grow border-t border-slate-300 dark:border-slate-600"></div>
                <span className="flex-shrink mx-4 text-slate-400 dark:text-slate-500">OR</span>
                <div className="flex-grow border-t border-slate-300 dark:border-slate-600"></div>
            </div>

            <button
              onClick={() => setIsAudioRecorderOpen(true)}
              disabled={isProcessing || availableMeetingTypes.length === 0}
              className="w-full inline-flex justify-center items-center px-6 py-3 border border-slate-300 dark:border-slate-600 text-base font-medium rounded-md shadow-sm text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-700 hover:bg-slate-50 dark:hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-slate-100 dark:disabled:bg-slate-700/50 disabled:cursor-not-allowed"
            >
              <i className="fa-solid fa-microphone text-red-500 -ml-1 mr-3 h-5 w-5"></i>
              Record Meeting Audio
            </button>


            <button
              onClick={handleSubmit}
              disabled={(!minutesFile && !audioFile) || isProcessing || availableMeetingTypes.length === 0}
              className="w-full inline-flex justify-center items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-slate-400 dark:disabled:bg-slate-600 disabled:cursor-not-allowed mt-6"
            >
              {isProcessing && (minutesFile || audioFile) ? (
                <>
                  <i className="fa-solid fa-spinner fa-spin -ml-1 mr-3 h-5 w-5"></i>
                  Processing...
                </>
              ) : (
                'Submit Uploaded File(s)'
              )}
            </button>
          </div>
          {error && <p className="mt-4 text-sm text-red-600 dark:text-red-400">{error}</p>}
        </div>
      </main>
    </div>
     {isAudioRecorderOpen && (
        <AudioRecorderModal
          isOpen={isAudioRecorderOpen}
          onClose={() => setIsAudioRecorderOpen(false)}
          onRecordingComplete={handleRecordingComplete}
        />
      )}
    </>
  );
};

export default FileUpload;