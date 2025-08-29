

import React, { useState, useMemo, useEffect } from 'react';
import { User, School, SystemSettings, MeetingType, Department } from '../types';
import UserFormModal from './UserFormModal';
import SchoolFormModal from './SchoolFormModal';
import DepartmentFormModal from './DepartmentFormModal';
import AddMeetingTypeChoiceModal from './AddMeetingTypeChoiceModal';
import { validateApiKey } from '../services/geminiService';
import { validateSmtpConnection } from '../services/emailService';
import { TIMEZONES } from '../data/timezones';

interface AdminPanelProps {
    users: User[];
    allUsers: User[];
    schools: School[];
    allSchools: School[];
    departments: Department[];
    meetingTypes: MeetingType[];
    onExit: () => void;
    onCreateUser: (newUser: Omit<User, 'id' | 'role'>) => void;
    onUpdateUser: (updatedUser: Omit<User, 'role'>) => void;
    onDeleteUser: (userId: number) => void;
    onCreateSchool: (newSchool: Omit<School, 'id'>) => void;
    onUpdateSchool: (updatedSchool: School) => void;
    onDeleteSchool: (schoolId: number) => void;
    onCreateDepartment: (newDepartment: Omit<Department, 'id'>) => void;
    onUpdateDepartment: (updatedDepartment: Department) => void;
    onDeleteDepartment: (departmentId: number) => void;
    onEditMeetingType: (id: number) => void;
    onCreateNewMeetingType: (initialContent?: string) => void;
    onDeleteMeetingType: (meetingTypeId: number) => void;
    currentUser: User;
    systemSettings: SystemSettings;
    onUpdateSystemSettings: (newSettings: SystemSettings) => void;
    isEmailConfigured: boolean;
    onApproveUser: (userId: number) => void;
    onToggleUserSuspension: (userId: number) => void;
    onStartMasquerade: (userId: number) => void;
    manageableSchoolIds: number[];
    manageableDeptIds: number[];
    onCreateTestData: () => void;
    onRemoveTestData: () => void;
    hasTestData: boolean;
    isRemovingTestData: boolean;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ 
    users, 
    allUsers,
    schools,
    allSchools,
    departments,
    meetingTypes,
    onExit, 
    onCreateUser, 
    onUpdateUser, 
    onDeleteUser,
    onCreateSchool,
    onUpdateSchool,
    onDeleteSchool,
    onCreateDepartment,
    onUpdateDepartment,
    onDeleteDepartment,
    onEditMeetingType,
    onCreateNewMeetingType,
    onDeleteMeetingType,
    currentUser,
    systemSettings,
    onUpdateSystemSettings,
    isEmailConfigured,
    onApproveUser,
    onToggleUserSuspension,
    onStartMasquerade,
    manageableSchoolIds,
    manageableDeptIds,
    onCreateTestData,
    onRemoveTestData,
    hasTestData,
    isRemovingTestData,
}) => {
    const [isUserModalOpen, setIsUserModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [isSchoolModalOpen, setIsSchoolModalOpen] = useState(false);
    const [editingSchool, setEditingSchool] = useState<School | null>(null);
    const [isDepartmentModalOpen, setIsDepartmentModalOpen] = useState(false);
    const [editingDepartment, setEditingDepartment] = useState<Department | null>(null);
    const [isAddMeetingTypeModalOpen, setIsAddMeetingTypeModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState<'users' | 'schools' | 'departments' | 'meetingTypes' | 'systemSettings'>('users');

    const [settingsForm, setSettingsForm] = useState(systemSettings);
    const [apiKeyInput, setApiKeyInput] = useState(systemSettings.geminiApiKey || '');
    const [keyStatus, setKeyStatus] = useState<'idle' | 'validating' | 'valid' | 'invalid'>('idle');
    
    const [smtpUser, setSmtpUser] = useState(systemSettings.smtpUser || '');
    const [smtpPass, setSmtpPass] = useState(systemSettings.smtpPass || '');
    const [emailStatus, setEmailStatus] = useState<'idle' | 'testing' | 'valid' | 'invalid'>('idle');

    const [showNotification, setShowNotification] = useState(false);

    useEffect(() => {
        setSettingsForm(systemSettings);
        setApiKeyInput(systemSettings.geminiApiKey || '');
        setSmtpUser(systemSettings.smtpUser || '');
        setSmtpPass(systemSettings.smtpPass || '');
    }, [systemSettings]);
    
    const userMap = useMemo(() => new Map(allUsers.map(u => [u.id, u])), [allUsers]);
    const schoolMap = useMemo(() => new Map(allSchools.map(s => [s.id, s.name])), [allSchools]);
    const departmentMap = useMemo(() => new Map(departments.map(d => [d.id, d])), [departments]);

    const handleOpenAddUserModal = () => {
        setEditingUser(null);
        setIsUserModalOpen(true);
    };

    const handleOpenEditUserModal = (user: User) => {
        setEditingUser(user);
        setIsUserModalOpen(true);
    };

    const handleCloseUserModal = () => {
        setIsUserModalOpen(false);
        setEditingUser(null);
    };

    const handleSaveUser = (user: Omit<User, 'id' | 'role'> | User) => {
        if ('id' in user) {
            onUpdateUser(user);
        } else {
            onCreateUser(user);
        }
        handleCloseUserModal();
    };

    const handleOpenAddSchoolModal = () => {
        setEditingSchool(null);
        setIsSchoolModalOpen(true);
    };

    const handleOpenEditSchoolModal = (school: School) => {
        setEditingSchool(school);
        setIsSchoolModalOpen(true);
    };

    const handleCloseSchoolModal = () => {
        setIsSchoolModalOpen(false);
        setEditingSchool(null);
    };

    const handleSaveSchool = (schoolData: Omit<School, 'id'> | School) => {
        if ('id' in schoolData) {
            onUpdateSchool(schoolData);
        } else {
            onCreateSchool(schoolData);
        }
        handleCloseSchoolModal();
    };
    
    const handleOpenAddDepartmentModal = () => {
        setEditingDepartment(null);
        setIsDepartmentModalOpen(true);
    };

    const handleOpenEditDepartmentModal = (dept: Department) => {
        setEditingDepartment(dept);
        setIsDepartmentModalOpen(true);
    };

    const handleCloseDepartmentModal = () => {
        setIsDepartmentModalOpen(false);
        setEditingDepartment(null);
    };

    const handleSaveDepartment = (deptData: Omit<Department, 'id'> | Department) => {
        if ('id' in deptData) {
            onUpdateDepartment(deptData);
        } else {
            onCreateDepartment(deptData);
        }
        handleCloseDepartmentModal();
    };


    const handleSettingsChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        const isCheckbox = type === 'checkbox';
        setSettingsForm(prev => ({ ...prev, [name]: isCheckbox ? (e.target as HTMLInputElement).checked : value }));
    };
    
    const handleAdminSelectionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const values = Array.from(e.target.selectedOptions, option => parseInt(option.value, 10));
        setSettingsForm(prev => ({ ...prev, adminUserIds: values }));
    };

    const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setSettingsForm(prev => ({ ...prev, appLogoUrl: reader.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleApplyApiKey = async () => {
        setKeyStatus('validating');
        const isValid = await validateApiKey(apiKeyInput);
        setKeyStatus(isValid ? 'valid' : 'invalid');
        if(isValid) {
            setSettingsForm(prev => ({ ...prev, geminiApiKey: apiKeyInput }));
        }
    };
    
    const handleApplyEmailSettings = async () => {
        setEmailStatus('testing');
        const isValid = await validateSmtpConnection({ user: smtpUser, pass: smtpPass });
        setEmailStatus(isValid ? 'valid' : 'invalid');
        if (isValid) {
            setSettingsForm(prev => ({ ...prev, smtpUser, smtpPass }));
        }
    };

    const handleSaveSettings = () => {
        onUpdateSystemSettings(settingsForm);
        setShowNotification(true);
        setTimeout(() => setShowNotification(false), 3000);
    };

    const tabClass = (tabName: 'users' | 'schools' | 'departments' | 'meetingTypes' | 'systemSettings') => 
        `px-1 py-4 border-b-2 font-medium text-sm ${
            activeTab === tabName
                ? 'border-blue-500 text-blue-600 dark:text-blue-400 dark:border-blue-400'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 hover:border-slate-300 dark:hover:text-slate-200 dark:hover:border-slate-600'
        }`;
        
    const getMeetingTypeScopeDisplay = (mt: MeetingType) => {
        if (mt.scope === 'global') return 'Global';
        if (!mt.schoolIds || mt.schoolIds.length === 0) return 'No schools assigned';
        if (mt.schoolIds.length === 1) return schoolMap.get(mt.schoolIds[0]) || '1 School';
        return `${mt.schoolIds.length} Schools`;
    };

    const visibleDepartments = useMemo(() => {
        if (currentUser.role === 'Admin') {
            return departments;
        }
        const managedSchoolIds = new Set(schools.map(s => s.id));
        return departments.filter(d => managedSchoolIds.has(d.schoolId));
    }, [currentUser.role, departments, schools]);

    return (
        <div className="p-4 sm:p-8">
            <div className="w-full max-w-6xl mx-auto bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-2xl">
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100">Administration</h1>
                        <p className="text-slate-500 dark:text-slate-400 mt-1">Manage users, schools, and application settings.</p>
                    </div>
                    <button
                        onClick={onExit}
                        className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md hover:bg-slate-200 dark:hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500"
                    >
                         <i className="fa-solid fa-arrow-left"></i>
                        Back to App
                    </button>
                </div>

                <div className="border-b border-slate-200 dark:border-slate-700">
                    <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                        <button onClick={() => setActiveTab('users')} className={tabClass('users')}>
                            Users
                        </button>
                        <button onClick={() => setActiveTab('schools')} className={tabClass('schools')}>
                            Schools
                        </button>
                        <button onClick={() => setActiveTab('departments')} className={tabClass('departments')}>
                            Departments
                        </button>
                         <button onClick={() => setActiveTab('meetingTypes')} className={tabClass('meetingTypes')}>
                            Meeting Types
                        </button>
                        {currentUser.role === 'Admin' && (
                            <button onClick={() => setActiveTab('systemSettings')} className={tabClass('systemSettings')}>
                                System Settings
                            </button>
                        )}
                    </nav>
                </div>
                
                <div className="mt-6">
                    {activeTab === 'users' && (
                        <div>
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-200">Manage Users</h2>
                                <button
                                    onClick={handleOpenAddUserModal}
                                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700"
                                >
                                    <i className="fa-solid fa-plus"></i> Add User
                                </button>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
                                    <thead className="bg-slate-50 dark:bg-slate-700">
                                        <tr>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Name</th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">School</th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Departments</th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Role</th>
                                            <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white dark:bg-slate-800 divide-y divide-slate-200 dark:divide-slate-700">
                                        {users.map((user) => {
                                            const isSelf = user.id === currentUser.id;
                                            const isAdminUser = user.role === 'Admin';
                                            const isManagerEditingAdmin = currentUser.role === 'Manager' && isAdminUser;
                                            
                                            const disableDelete = isSelf || isManagerEditingAdmin || currentUser.role !== 'Admin';
                                            let deleteTitle = currentUser.role !== 'Admin' ? "Only Admins can delete users" : "Delete user";
                                            if (isSelf) deleteTitle = "You cannot delete yourself";
                                            else if (isManagerEditingAdmin) deleteTitle = "Managers cannot delete Admin users";

                                            const disableEdit = isManagerEditingAdmin;
                                            let editTitle = "Edit user";
                                            if (isManagerEditingAdmin) editTitle = "Managers cannot edit Admin users";
                                            
                                            const canApprove = (currentUser.role === 'Admin' || (currentUser.role === 'Manager' && user.permissions.some(p => manageableSchoolIds.includes(p.schoolId))));
                                            const canMasquerade = currentUser.role === 'Admin' && !isSelf;
                                            const canSuspend = currentUser.role === 'Admin' && !isSelf;
                                            
                                            const permissions = user.permissions.length > 0 ? user.permissions : [{ schoolId: 0, departmentIds: [] }];

                                            return (
                                                <React.Fragment key={user.id}>
                                                    {permissions.map((permission, index) => {
                                                        const schoolName = schoolMap.get(permission.schoolId) || <span className="italic text-slate-400 dark:text-slate-500">No School</span>;
                                                        const departmentNames = permission.departmentIds
                                                            .map(id => departmentMap.get(id)?.name)
                                                            .filter(Boolean)
                                                            .join(', ');

                                                        return (
                                                            <tr key={`${user.id}-${permission.schoolId}-${index}`} className={user.isSuspended ? 'bg-red-50 dark:bg-red-900/20' : ''}>
                                                                {index === 0 && (
                                                                    <td rowSpan={permissions.length} className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-slate-100 align-top border-b border-slate-200 dark:border-slate-700">
                                                                        {user.firstName} {user.lastName}
                                                                        {!user.isApproved && <span className="ml-2 px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-200">Pending</span>}
                                                                        {user.isSuspended && <span className="ml-2 px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-200">Suspended</span>}
                                                                    </td>
                                                                )}
                                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{schoolName}</td>
                                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{departmentNames || <span className="italic text-slate-400 dark:text-slate-500">No Department</span>}</td>
                                                                {index === 0 && (
                                                                    <td rowSpan={permissions.length} className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400 align-top border-b border-slate-200 dark:border-slate-700">{user.role}</td>
                                                                )}
                                                                {index === 0 && (
                                                                    <td rowSpan={permissions.length} className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2 align-top border-b border-slate-200 dark:border-slate-700">
                                                                        {!user.isApproved && canApprove && (
                                                                            <button onClick={() => onApproveUser(user.id)} className="inline-flex items-center gap-2 px-3 py-1 text-xs font-medium text-green-700 bg-green-100 dark:bg-green-900/30 dark:text-green-300 rounded-md hover:bg-green-200 dark:hover:bg-green-900/50" title="Approve user">
                                                                                <i className="fa-solid fa-check-circle"></i> Approve
                                                                            </button>
                                                                        )}
                                                                        <button onClick={() => onStartMasquerade(user.id)} disabled={!canMasquerade} className={`px-2 py-1 rounded-md ${!canMasquerade ? "text-slate-400 dark:text-slate-500 cursor-not-allowed" : "text-green-600 dark:text-green-400 hover:text-green-900 dark:hover:text-green-300 hover:bg-slate-100 dark:hover:bg-slate-700"}`} title={canMasquerade ? `Masquerade as ${user.firstName}` : "Cannot masquerade as yourself"}>
                                                                            <i className="fa-solid fa-user-secret"></i>
                                                                        </button>
                                                                        <button onClick={() => onToggleUserSuspension(user.id)} disabled={!canSuspend} className={`px-2 py-1 rounded-md ${!canSuspend ? "text-slate-400 dark:text-slate-500 cursor-not-allowed" : "text-yellow-600 dark:text-yellow-500 hover:text-yellow-900 dark:hover:text-yellow-300 hover:bg-slate-100 dark:hover:bg-slate-700"}`} title={canSuspend ? (user.isSuspended ? 'Resume User Access' : 'Suspend User') : 'Only Admins can suspend users'}>
                                                                            <i className={`fa-solid ${user.isSuspended ? 'fa-play-circle' : 'fa-pause-circle'}`}></i>
                                                                        </button>
                                                                        <button onClick={() => handleOpenEditUserModal(user)} disabled={disableEdit} className={`px-2 py-1 rounded-md ${disableEdit ? "text-slate-400 dark:text-slate-500 cursor-not-allowed" : "text-blue-600 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300 hover:bg-slate-100 dark:hover:bg-slate-700"}`} title={editTitle}>
                                                                            <i className="fa-solid fa-pencil"></i>
                                                                        </button>
                                                                        <button onClick={() => onDeleteUser(user.id)} disabled={disableDelete} className={`px-2 py-1 rounded-md ${disableDelete ? "text-slate-400 dark:text-slate-500 cursor-not-allowed" : "text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300 hover:bg-slate-100 dark:hover:bg-slate-700"}`} title={deleteTitle}>
                                                                            <i className="fa-solid fa-trash-can"></i>
                                                                        </button>
                                                                    </td>
                                                                )}
                                                            </tr>
                                                        );
                                                    })}
                                                </React.Fragment>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {activeTab === 'schools' && (
                        <div>
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-200">Manage Schools</h2>
                                {currentUser.role === 'Admin' && (
                                    <button onClick={handleOpenAddSchoolModal} className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700">
                                        <i className="fa-solid fa-plus"></i> Add School
                                    </button>
                                )}
                            </div>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
                                    <thead className="bg-slate-50 dark:bg-slate-700">
                                        <tr>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Crest</th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">School Name</th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Assigned Manager</th>
                                            <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white dark:bg-slate-800 divide-y divide-slate-200 dark:divide-slate-700">
                                        {schools.map((school) => {
                                            const manager = school.managerId ? userMap.get(school.managerId) : null;
                                            const canEditSchool = currentUser.role === 'Admin' || manageableSchoolIds.includes(school.id);
                                            return (
                                                <tr key={school.id}>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="flex items-center">
                                                            {school.crestUrl ? (
                                                                <img className="h-10 w-10 object-contain" src={school.crestUrl} alt={`${school.name} crest`} />
                                                            ) : (
                                                                <div className="h-10 w-10 bg-slate-100 dark:bg-slate-700 rounded-md flex items-center justify-center">
                                                                    <i className="fa-solid fa-school text-slate-400 dark:text-slate-500"></i>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-slate-100">{school.name}</td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                                                        {manager ? `${manager.firstName} ${manager.lastName}` : <span className="text-xs italic text-slate-400 dark:text-slate-500">Unassigned</span>}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-4">
                                                        <button onClick={() => handleOpenEditSchoolModal(school)} disabled={!canEditSchool} className={!canEditSchool ? "text-slate-400 dark:text-slate-600 cursor-not-allowed" : "text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"} title={canEditSchool ? "Edit school" : "Only the assigned manager or an Admin can edit this school"}><i className="fa-solid fa-pencil"></i></button>
                                                        {currentUser.role === 'Admin' && <button onClick={() => onDeleteSchool(school.id)} className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300" title="Delete school"><i className="fa-solid fa-trash-can"></i></button>}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                    
                    {activeTab === 'departments' && (
                         <div>
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-200">Manage Departments</h2>
                                {currentUser.role === 'Admin' && (
                                    <button onClick={handleOpenAddDepartmentModal} className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700">
                                        <i className="fa-solid fa-plus"></i> Add Department
                                    </button>
                                )}
                            </div>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
                                    <thead className="bg-slate-50 dark:bg-slate-700">
                                        <tr>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Department Name</th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">School</th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Assigned Manager</th>
                                            <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white dark:bg-slate-800 divide-y divide-slate-200 dark:divide-slate-700">
                                        {visibleDepartments.map((dept) => {
                                            const manager = dept.managerId ? userMap.get(dept.managerId) : null;
                                            const school = schoolMap.get(dept.schoolId);
                                            const canEditDept = currentUser.role === 'Admin' || manageableDeptIds.includes(dept.id);
                                            return (
                                                <tr key={dept.id}>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-slate-100">{dept.name}</td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{school || 'Unknown School'}</td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                                                        {manager ? `${manager.firstName} ${manager.lastName}` : <span className="text-xs italic text-slate-400 dark:text-slate-500">Unassigned</span>}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-4">
                                                        <button onClick={() => handleOpenEditDepartmentModal(dept)} disabled={!canEditDept} className={!canEditDept ? "text-slate-400 dark:text-slate-600 cursor-not-allowed" : "text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"} title={canEditDept ? "Edit department" : "Only the assigned manager or an Admin can edit this department"}><i className="fa-solid fa-pencil"></i></button>
                                                        {currentUser.role === 'Admin' && <button onClick={() => onDeleteDepartment(dept.id)} className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300" title="Delete department"><i className="fa-solid fa-trash-can"></i></button>}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                    
                    {activeTab === 'meetingTypes' && (
                         <div>
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-200">Manage Meeting Types</h2>
                                <button onClick={() => setIsAddMeetingTypeModalOpen(true)} className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700">
                                    <i className="fa-solid fa-plus"></i> Add Meeting Type
                                </button>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
                                    <thead className="bg-slate-50 dark:bg-slate-700">
                                        <tr>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Name</th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Scope</th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Created By</th>
                                            <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white dark:bg-slate-800 divide-y divide-slate-200 dark:divide-slate-700">
                                        {meetingTypes.map((mt) => {
                                            const creator = userMap.get(mt.creatorId);
                                            const canEditOrDelete = currentUser.role === 'Admin' || (currentUser.role === 'Manager' && mt.creatorId === currentUser.id);
                                            return (
                                                <tr key={mt.id}>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-slate-100">{mt.name}</td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{getMeetingTypeScopeDisplay(mt)}</td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                                                        {creator ? `${creator.firstName} ${creator.lastName}` : 'Unknown'}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-4">
                                                        <button onClick={() => onEditMeetingType(mt.id)} disabled={!canEditOrDelete} className={!canEditOrDelete ? "text-slate-400 dark:text-slate-600 cursor-not-allowed" : "text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"} title={canEditOrDelete ? "Edit meeting type" : "You can only edit meeting types you created"}>
                                                            <i className="fa-solid fa-pencil"></i>
                                                        </button>
                                                        <button onClick={() => onDeleteMeetingType(mt.id)} disabled={!canEditOrDelete} className={!canEditOrDelete ? "text-slate-400 dark:text-slate-600 cursor-not-allowed" : "text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"} title={canEditOrDelete ? "Delete meeting type" : "You can only delete meeting types you created"}>
                                                            <i className="fa-solid fa-trash-can"></i>
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {activeTab === 'systemSettings' && currentUser.role === 'Admin' && (
                         <div className="space-y-8 max-w-2xl divide-y divide-slate-200 dark:divide-slate-700">
                            <div className="pt-8 first:pt-0">
                                <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-200">Branding</h2>
                                <div className="mt-4 space-y-4">
                                    <div>
                                        <label htmlFor="appName" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Application Name</label>
                                        <input type="text" name="appName" id="appName" value={settingsForm.appName} onChange={handleSettingsChange} className="mt-1 block w-full border border-slate-300 dark:border-slate-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white dark:bg-slate-700"/>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Application Logo</label>
                                        <div className="mt-1 flex items-center gap-4">
                                            <div className="h-16 w-16 bg-slate-100 dark:bg-slate-700 rounded-md flex items-center justify-center overflow-hidden">
                                                {settingsForm.appLogoUrl ? <img src={settingsForm.appLogoUrl} alt="Logo preview" className="h-full w-full object-contain" /> : <i className="fa-solid fa-image text-2xl text-slate-400 dark:text-slate-500"></i>}
                                            </div>
                                            <input id="logo-upload" type="file" accept="image/*" onChange={handleLogoChange} className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 dark:file:bg-blue-900/40 dark:file:text-blue-300 dark:hover:file:bg-blue-900/60"/>
                                        </div>
                                    </div>
                                </div>
                            </div>
                             <div className="pt-8">
                                <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-200">User Management</h2>
                                <div className="mt-4">
                                    <label htmlFor="adminUserIds" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Administrators</label>
                                    <select
                                        id="adminUserIds"
                                        multiple
                                        value={settingsForm.adminUserIds.map(String)}
                                        onChange={handleAdminSelectionChange}
                                        className="mt-1 block w-full border border-slate-300 dark:border-slate-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm h-32 bg-white dark:bg-slate-700"
                                    >
                                        {allUsers.map(u => <option key={u.id} value={u.id}>{u.firstName} {u.lastName} ({u.email})</option>)}
                                    </select>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Hold Ctrl/Cmd to select multiple administrators. These users will have full system access.</p>
                                </div>
                                <div className="mt-4 flex items-center">
                                    <input id="allowSelfSignup" name="allowSelfSignup" type="checkbox" checked={settingsForm.allowSelfSignup} onChange={handleSettingsChange} className="h-4 w-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500" />
                                    <label htmlFor="allowSelfSignup" className="ml-2 block text-sm text-slate-900 dark:text-slate-200">Enable user self sign-up</label>
                                </div>
                                <div className="mt-4">
                                    <div className="flex items-center">
                                        <input id="enableGoogleLogin" name="enableGoogleLogin" type="checkbox" checked={settingsForm.enableGoogleLogin || false} onChange={handleSettingsChange} className="h-4 w-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500" />
                                        <label htmlFor="enableGoogleLogin" className="ml-2 block text-sm text-slate-900 dark:text-slate-200">Enable Login with Google</label>
                                    </div>
                                    {settingsForm.enableGoogleLogin && (
                                        <div className="mt-4 pl-6">
                                            <label htmlFor="googleClientId" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Google Client ID</label>
                                            <input
                                                type="text"
                                                name="googleClientId"
                                                id="googleClientId"
                                                value={settingsForm.googleClientId || ''}
                                                onChange={handleSettingsChange}
                                                placeholder="Enter your Google Client ID"
                                                className="mt-1 block w-full border border-slate-300 dark:border-slate-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white dark:bg-slate-700"
                                            />
                                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                                You can get a Client ID from the{' '}
                                                <a href="https://console.developers.google.com/" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline">
                                                    Google Developer Console
                                                </a>.
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                            
                            <div className="pt-8">
                                <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-200">Global Settings</h2>
                                <div className="mt-4">
                                    <label htmlFor="timezone" className="block text-sm font-medium text-slate-700 dark:text-slate-300">System Timezone</label>
                                    <select id="timezone" name="timezone" value={settingsForm.timezone} onChange={handleSettingsChange} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md">
                                        {TIMEZONES.map(tz => <option key={tz.value} value={tz.value}>{tz.label}</option>)}
                                    </select>
                                </div>
                            </div>
                            
                            <div className="pt-8">
                                <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-200">API &amp; Service Connections</h2>
                                <div className="mt-4 space-y-6">
                                    <div>
                                        <label htmlFor="geminiApiKey" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Gemini API Key</label>
                                        <div className="flex items-center gap-2 mt-1">
                                            <input
                                                type="text"
                                                id="geminiApiKey"
                                                value={apiKeyInput}
                                                onChange={(e) => { setApiKeyInput(e.target.value); setKeyStatus('idle'); }}
                                                placeholder="Enter your API key"
                                                className="flex-grow font-mono block w-full border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                            />
                                            <button
                                                onClick={handleApplyApiKey}
                                                disabled={keyStatus === 'validating'}
                                                className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 border border-slate-300 dark:border-slate-600 dark:bg-slate-600 dark:text-slate-200 rounded-md hover:bg-slate-200 dark:hover:bg-slate-500 disabled:bg-slate-200 disabled:cursor-wait"
                                            >
                                                {keyStatus === 'validating' ? <i className="fa-solid fa-spinner fa-spin"></i> : 'Apply'}
                                            </button>
                                            {keyStatus === 'valid' && <div className="w-5 h-5 rounded-full bg-green-500" title="API Key is valid."></div>}
                                            {keyStatus === 'invalid' && <div className="w-5 h-5 rounded-full bg-red-500" title="API Key is invalid."></div>}
                                        </div>
                                        {settingsForm.geminiApiKey && keyStatus !== 'validating' && (
                                            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-1">Current key: ****...{settingsForm.geminiApiKey.slice(-4)}</p>
                                        )}
                                        {keyStatus === 'invalid' && <p className="text-xs text-red-600 mt-1">The provided API key could not be validated.</p>}
                                    </div>
                                    <div className="space-y-4">
                                        <h3 className="text-base font-medium text-slate-800 dark:text-slate-200">Email Configuration (Gmail)</h3>
                                        <div className="p-4 border border-blue-100 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-500/30 rounded-md">
                                            <p className="text-sm text-blue-700 dark:text-blue-300">
                                                To enable email sending (e.g., for password resets), connect a Gmail account using an 
                                                <a href="https://support.google.com/accounts/answer/185833" target="_blank" rel="noopener noreferrer" className="font-semibold underline"> App Password</a>.
                                            </p>
                                        </div>
                                        <div>
                                            <label htmlFor="smtpUser" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Gmail Address</label>
                                            <input
                                                type="email"
                                                id="smtpUser"
                                                value={smtpUser}
                                                onChange={(e) => { setSmtpUser(e.target.value); setEmailStatus('idle'); }}
                                                placeholder="your.email@gmail.com"
                                                className="mt-1 block w-full border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label htmlFor="smtpPass" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Gmail App Password</label>
                                            <div className="flex items-center gap-2 mt-1">
                                                <input
                                                    type="password"
                                                    id="smtpPass"
                                                    value={smtpPass}
                                                    onChange={(e) => { setSmtpPass(e.target.value); setEmailStatus('idle'); }}
                                                    placeholder="16-digit app password (no spaces)"
                                                    className="flex-grow font-mono block w-full border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 rounded-md shadow-sm py-2 px-3"
                                                />
                                                <button
                                                    onClick={handleApplyEmailSettings}
                                                    disabled={emailStatus === 'testing'}
                                                    className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 border border-slate-300 dark:border-slate-600 dark:bg-slate-600 dark:text-slate-200 rounded-md hover:bg-slate-200 dark:hover:bg-slate-500 disabled:bg-slate-200"
                                                >
                                                    {emailStatus === 'testing' ? <i className="fa-solid fa-spinner fa-spin"></i> : 'Apply & Test'}
                                                </button>
                                                {emailStatus === 'valid' && <div className="w-5 h-5 rounded-full bg-green-500" title="Connection successful."></div>}
                                                {emailStatus === 'invalid' && <div className="w-5 h-5 rounded-full bg-red-500" title="Connection failed."></div>}
                                            </div>
                                            {emailStatus === 'invalid' && <p className="mt-1 text-xs text-red-600">Connection failed. Please check the email and 16-digit app password.</p>}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-8">
                                <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-200">Testing Content</h2>
                                <div className="mt-4 p-4 border border-amber-200 bg-amber-50 dark:bg-amber-900/20 dark:border-amber-500/30 rounded-md">
                                    <div className="flex">
                                        <div className="flex-shrink-0">
                                            <i className="fa-solid fa-flask-vial h-5 w-5 text-amber-500 dark:text-amber-400"></i>
                                        </div>
                                        <div className="ml-3">
                                            <h3 className="text-sm font-medium text-amber-800 dark:text-amber-200">Demonstration Data</h3>
                                            <div className="mt-2 text-sm text-amber-700 dark:text-amber-300">
                                                <p>
                                                    This will generate a full set of schools, departments, users, and documents for testing or demonstration purposes. 
                                                    This data can be safely removed at any time without affecting real content.
                                                </p>
                                            </div>
                                            <div className="mt-4">
                                                <div className="-mx-2 -my-1.5 flex">
                                                    {isRemovingTestData ? (
                                                        <div className="flex items-center gap-2 rounded-md bg-red-100 px-2 py-1.5 text-sm font-medium text-red-800 dark:bg-red-900/30 dark:text-red-200">
                                                            <i className="fa-solid fa-spinner fa-spin"></i>
                                                            <span>Removing sample content...</span>
                                                        </div>
                                                    ) : hasTestData ? (
                                                        <button
                                                            type="button"
                                                            onClick={onRemoveTestData}
                                                            className="rounded-md bg-red-100 px-2 py-1.5 text-sm font-medium text-red-800 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-red-600 focus:ring-offset-2 focus:ring-offset-red-50 dark:bg-red-900/30 dark:text-red-200 dark:hover:bg-red-900/50"
                                                        >
                                                            Remove Testing Content
                                                        </button>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            onClick={onCreateTestData}
                                                            className="rounded-md bg-green-100 px-2 py-1.5 text-sm font-medium text-green-800 hover:bg-green-200 focus:outline-none focus:ring-2 focus:ring-green-600 focus:ring-offset-2 focus:ring-offset-green-50 dark:bg-green-900/30 dark:text-green-200 dark:hover:bg-green-900/50"
                                                        >
                                                            Create Testing Content
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="pt-8 flex justify-end">
                                <button
                                    onClick={handleSaveSettings}
                                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700"
                                >
                                    Save System Settings
                                </button>
                            </div>
                         </div>
                    )}
                </div>
            </div>
            
            {showNotification && (
                <div className="fixed bottom-6 right-6 bg-slate-800 text-white dark:text-slate-800 dark:bg-slate-200 text-sm font-medium px-4 py-2 rounded-lg shadow-lg z-50">
                    System settings updated successfully!
                </div>
            )}

            {isUserModalOpen && (
                <UserFormModal
                    isOpen={isUserModalOpen}
                    onClose={handleCloseUserModal}
                    onSave={handleSaveUser}
                    userToEdit={editingUser}
                    allUsers={allUsers}
                    allSchools={allSchools}
                    allDepartments={departments}
                    currentUser={currentUser}
                    isEmailConfigured={isEmailConfigured}
                    onStartMasquerade={onStartMasquerade}
                    manageableSchoolIds={manageableSchoolIds}
                    manageableDeptIds={manageableDeptIds}
                />
            )}
            {isSchoolModalOpen && (
                <SchoolFormModal
                    isOpen={isSchoolModalOpen}
                    onClose={handleCloseSchoolModal}
                    onSave={handleSaveSchool}
                    schoolToEdit={editingSchool}
                    allUsers={allUsers}
                    currentUser={currentUser}
                />
            )}
            {isDepartmentModalOpen && (
                <DepartmentFormModal
                    isOpen={isDepartmentModalOpen}
                    onClose={handleCloseDepartmentModal}
                    onSave={handleSaveDepartment}
                    departmentToEdit={editingDepartment}
                    allUsers={allUsers}
                    schools={schools}
                />
            )}
            {isAddMeetingTypeModalOpen && (
                <AddMeetingTypeChoiceModal 
                    isOpen={isAddMeetingTypeModalOpen}
                    onClose={() => setIsAddMeetingTypeModalOpen(false)}
                    onNavigateToEditor={onCreateNewMeetingType}
                />
            )}
        </div>
    );
};

export default AdminPanel;