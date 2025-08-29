import React, { useState, useRef, useEffect } from 'react';
import { Revision, EditorViewMode, User } from '../types';
import UserAvatar from './UserAvatar';

interface HeaderProps {
  onDownloadPdf: () => void;
  onDownloadDocx: () => void;
  onDownloadTxt: () => void;
  revisions: Revision[];
  currentRevisionId: number;
  onRevisionChange: (id: number) => void;
  onAttemptExit: () => void;
  onSave: () => void;
  onGetReviewLink: () => void;
  onShareViaEmail: () => void;
  viewMode: EditorViewMode;
  onViewModeChange: (mode: EditorViewMode) => void;
  user: User;
  onLogout: () => void;
  onNavigateToAdmin: () => void;
  isReadOnly: boolean;
  onToggleEdit: () => void;
  onOpenProfileModal: () => void;
  pendingApprovalsCount: number;
}

const Header: React.FC<HeaderProps> = ({ 
  onDownloadPdf,
  onDownloadDocx,
  onDownloadTxt,
  revisions, 
  currentRevisionId, 
  onRevisionChange, 
  onAttemptExit,
  onSave,
  onGetReviewLink,
  onShareViaEmail,
  viewMode,
  onViewModeChange,
  user,
  onLogout,
  onNavigateToAdmin,
  isReadOnly,
  onToggleEdit,
  onOpenProfileModal,
  pendingApprovalsCount,
}) => {
  const [isShareMenuOpen, setShareMenuOpen] = useState(false);
  const [isDownloadMenuOpen, setDownloadMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const shareMenuRef = useRef<HTMLDivElement>(null);
  const downloadMenuRef = useRef<HTMLDivElement>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
        const target = event.target as Node;
        if (shareMenuRef.current && !shareMenuRef.current.contains(target)) {
            setShareMenuOpen(false);
        }
        if (downloadMenuRef.current && !downloadMenuRef.current.contains(target)) {
            setDownloadMenuOpen(false);
        }
        if (profileMenuRef.current && !profileMenuRef.current.contains(target)) {
            setIsProfileMenuOpen(false);
        }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
        document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 p-4 flex items-center justify-between z-10 flex-wrap gap-y-2">
      <div className="flex items-center gap-4">
         <button
            onClick={onAttemptExit}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 rounded-md hover:bg-slate-200 dark:hover:bg-slate-600"
            title="Back to Dashboard"
          >
            <i className="fa-solid fa-house"></i>
        </button>
        <div className="w-px h-6 bg-slate-300 dark:bg-slate-600"></div>
        <h1 className="text-xl font-bold text-slate-700 dark:text-slate-200 hidden sm:block">Minutes Editor</h1>
        
        <div className="flex items-center rounded-md bg-slate-100 dark:bg-slate-700 p-1">
            <button
                onClick={() => onViewModeChange('editor')}
                className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${viewMode === 'editor' ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 shadow-sm' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'}`}
            >
                Editor
            </button>
            <button
                onClick={() => onViewModeChange('original')}
                className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${viewMode === 'original' ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 shadow-sm' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'}`}
            >
                Original Notes
            </button>
        </div>
      </div>
      <div className="flex items-center gap-2 sm:gap-4">
        <div className="flex items-center gap-2">
          <label htmlFor="revisions" className="text-sm font-medium text-slate-600 dark:text-slate-300 hidden lg:block">Revisions:</label>
          <select
            id="revisions"
            value={currentRevisionId}
            onChange={(e) => onRevisionChange(parseInt(e.target.value, 10))}
            disabled={isReadOnly}
            className="block w-full pl-3 pr-10 py-2 text-base border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md disabled:bg-slate-100 dark:disabled:bg-slate-600 disabled:cursor-not-allowed"
          >
            {revisions.map(rev => (
              <option key={rev.id} value={rev.id}>
                Version {rev.id}
              </option>
            ))}
          </select>
        </div>

        {isReadOnly ? (
             <button
                onClick={onToggleEdit}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
             >
                 <i className="fa-solid fa-pencil w-5 h-5"></i>
                 <span className="hidden md:inline">Edit</span>
             </button>
        ) : (
            <button
                onClick={onSave}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 rounded-md hover:bg-slate-200 dark:hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 transition-colors"
            >
                <i className="fa-solid fa-floppy-disk w-5 h-5"></i>
                <span className="hidden md:inline">Save</span>
            </button>
        )}

        <div className="relative" ref={shareMenuRef}>
            <button
                onClick={() => setShareMenuOpen(!isShareMenuOpen)}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 rounded-md hover:bg-slate-200 dark:hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 transition-colors"
            >
                <i className="fa-solid fa-share-nodes w-5 h-5"></i>
                <span className="hidden md:inline">Share</span>
            </button>
            {isShareMenuOpen && (
                <div className="origin-top-right absolute right-0 mt-2 w-56 rounded-md shadow-lg bg-white dark:bg-slate-800 ring-1 ring-black ring-opacity-5 focus:outline-none">
                    <div className="py-1">
                        <button onClick={() => { onGetReviewLink(); setShareMenuOpen(false); }} className="text-left w-full block px-4 py-2 text-sm text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700">Get Review Link</button>
                        <button onClick={() => { onShareViaEmail(); setShareMenuOpen(false); }} className="text-left w-full block px-4 py-2 text-sm text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700">Share via Email</button>
                    </div>
                </div>
            )}
        </div>
        
        <div className="relative" ref={downloadMenuRef}>
            <button
                onClick={() => setDownloadMenuOpen(!isDownloadMenuOpen)}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
            >
                <i className="fa-solid fa-download w-5 h-5"></i>
                <span className="hidden md:inline">Download</span>
            </button>
            {isDownloadMenuOpen && (
                <div className="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white dark:bg-slate-800 ring-1 ring-black ring-opacity-5 focus:outline-none">
                    <div className="py-1">
                        <button onClick={() => { onDownloadPdf(); setDownloadMenuOpen(false); }} className="text-left w-full block px-4 py-2 text-sm text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700">PDF</button>
                        <button onClick={() => { onDownloadDocx(); setDownloadMenuOpen(false); }} className="text-left w-full block px-4 py-2 text-sm text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700">Word (.docx)</button>
                        <button onClick={() => { onDownloadTxt(); setDownloadMenuOpen(false); }} className="text-left w-full block px-4 py-2 text-sm text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700">Plain Text (.txt)</button>
                    </div>
                </div>
            )}
        </div>
        <div className="w-px h-6 bg-slate-300 dark:bg-slate-600"></div>
        <div className="relative" ref={profileMenuRef}>
             <button onClick={() => setIsProfileMenuOpen(prev => !prev)}>
                <UserAvatar user={user} notificationCount={pendingApprovalsCount} />
             </button>
            {isProfileMenuOpen && (
                 <div className="origin-top-right absolute right-0 mt-2 w-64 rounded-md shadow-lg bg-white dark:bg-slate-800 ring-1 ring-black dark:ring-white/10 ring-opacity-5 focus:outline-none">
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
                        <button onClick={() => { onLogout(); setIsProfileMenuOpen(false); }} className="text-left w-full block px-4 py-2 text-sm text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700 border-t border-slate-200 dark:border-slate-700">Log out</button>
                    </div>
                </div>
            )}
        </div>
      </div>
    </header>
  );
};

export default Header;