import React, { useState, useEffect, useRef } from 'react';
import { User, MinuteDocument, School } from '../types';
import MinutesList from './MinutesList';
import DashboardChat from './DashboardChat';
import UserAvatar from './UserAvatar';

interface DashboardProps {
    user: User;
    users: User[]; // Full list of users for name lookups
    schools: School[];
    minutes: MinuteDocument[]; // This is now the pre-filtered list
    onLogout: () => void;
    onNavigateToAdmin: () => void;
    onViewMinute: (minuteId: number) => void;
    onEditMinute: (minuteId: number) => void;
    onDeleteMinute: (minuteId: number) => void;
    onCreateNew: () => void;
    onOpenProfileModal: () => void;
    pendingApprovalsCount: number;
}

const Dashboard: React.FC<DashboardProps> = ({ user, users, schools, minutes, onLogout, onNavigateToAdmin, onViewMinute, onEditMinute, onDeleteMinute, onCreateNew, onOpenProfileModal, pendingApprovalsCount }) => {
    const [filteredMinutes, setFilteredMinutes] = useState<MinuteDocument[]>(minutes);
    const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
    const profileMenuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setFilteredMinutes(minutes);
    }, [minutes]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
                setIsProfileMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    if (!user.isApproved) {
        return (
            <div className="h-screen p-4 sm:p-6 flex flex-col items-center justify-center">
                 <div className="w-full max-w-2xl text-center bg-white dark:bg-slate-800 p-12 rounded-2xl shadow-2xl">
                    <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-yellow-100 dark:bg-yellow-900/20 mb-4">
                        <i className="fa-solid fa-hourglass-half h-6 w-6 text-yellow-600 dark:text-yellow-400"></i>
                    </div>
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Account Pending Approval</h1>
                    <p className="text-slate-600 dark:text-slate-400 mt-2">
                        Welcome, {user.firstName}! Your account has been created successfully but is currently awaiting approval from your school's manager or an administrator.
                    </p>
                    <p className="text-slate-600 dark:text-slate-400 mt-2">
                        You will have full access to the application once your account is activated.
                    </p>
                    <button
                        onClick={onLogout}
                        className="mt-8 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700"
                    >
                        Log Out
                    </button>
                </div>
            </div>
        );
    }

    return (
         <div className="h-screen p-4 sm:p-6 flex flex-col items-center">
            <div className="w-full max-w-screen-2xl h-full flex flex-col">
                {/* Header */}
                <header className="bg-white dark:bg-slate-800 rounded-t-2xl border-b border-slate-200 dark:border-slate-700 p-4 flex items-center justify-between z-10">
                    <h1 className="text-xl font-bold text-slate-700 dark:text-slate-200">Minutes Dashboard</h1>
                    <div className="relative" ref={profileMenuRef}>
                        <button onClick={() => setIsProfileMenuOpen(p => !p)}>
                            <UserAvatar user={user} notificationCount={pendingApprovalsCount} />
                        </button>
                        {isProfileMenuOpen && (
                            <div className="origin-top-right absolute right-0 mt-2 w-64 rounded-md shadow-lg bg-white dark:bg-slate-800 ring-1 ring-black ring-opacity-5 focus:outline-none z-20">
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
                {/* Main Content */}
                <main className="flex-grow grid grid-cols-1 lg:grid-cols-4 gap-px overflow-hidden bg-slate-200 dark:bg-slate-700 rounded-b-2xl shadow-2xl">
                    <div className="lg:col-span-3 bg-white dark:bg-slate-800 overflow-y-auto">
                        <MinutesList 
                            minutes={filteredMinutes}
                            users={users}
                            schools={schools}
                            onViewMinute={onViewMinute}
                            onEditMinute={onEditMinute}
                            onDeleteMinute={onDeleteMinute}
                            onCreateNew={onCreateNew}
                        />
                    </div>
                    <div className="lg:col-span-1 bg-white dark:bg-slate-800 flex flex-col">
                        <DashboardChat 
                            allMinutes={minutes}
                            users={users}
                            onFilterMinutes={(ids) => {
                                if (ids.length === 0) {
                                    setFilteredMinutes([]);
                                } else {
                                    setFilteredMinutes(minutes.filter(m => ids.includes(m.id)))
                                }
                            }}
                            onResetFilter={() => setFilteredMinutes(minutes)}
                        />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Dashboard;