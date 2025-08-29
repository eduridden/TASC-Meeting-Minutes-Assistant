import React, { useState, useEffect, useMemo } from 'react';
import { User, School, Department, ColorMode, UITextSize, AccessibilitySettings } from '../types';
import UserAvatar from './UserAvatar';

interface ProfileModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (updatedUser: Omit<User, 'role'>) => void;
    user: User;
    allSchools: School[];
    allDepartments: Department[];
    onPreviewSettingsChange: (settings: AccessibilitySettings) => void;
}

const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose, onSave, user, allSchools, allDepartments, onPreviewSettingsChange }) => {
    const [formData, setFormData] = useState({
        firstName: user.firstName,
        lastName: user.lastName,
        avatarUrl: user.avatarUrl || null,
        accessibilitySettings: user.accessibilitySettings || { colorMode: 'system', useDyslexicFont: false, uiTextSize: 'regular' },
    });
    const [isDirty, setIsDirty] = useState(false);
    
    useEffect(() => {
        setFormData({
            firstName: user.firstName,
            lastName: user.lastName,
            avatarUrl: user.avatarUrl || null,
            accessibilitySettings: user.accessibilitySettings || { colorMode: 'system', useDyslexicFont: false, uiTextSize: 'regular' },
        });
        setIsDirty(false);
    }, [user, isOpen]);

    // Effect for live preview of accessibility settings
    useEffect(() => {
        if (isOpen) {
            onPreviewSettingsChange(formData.accessibilitySettings);
        }
    }, [formData.accessibilitySettings, isOpen, onPreviewSettingsChange]);

    const schoolMap = useMemo(() => new Map(allSchools.map(s => [s.id, s.name])), [allSchools]);
    const departmentMap = useMemo(() => new Map(allDepartments.map(d => [d.id, d.name])), [allDepartments]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        setIsDirty(true);
    };

    const handleAccessibilityChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        const isCheckbox = type === 'checkbox';
        const checked = isCheckbox ? (e.target as HTMLInputElement).checked : false;

        setFormData(prev => ({ 
            ...prev, 
            accessibilitySettings: {
                ...prev.accessibilitySettings,
                [name]: isCheckbox ? checked : value,
            }
        }));
        setIsDirty(true);
    };

    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({ ...prev, avatarUrl: reader.result as string }));
                setIsDirty(true);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const { role, ...restOfUser } = user; // Exclude derived role from payload
        const updatedUser: Omit<User, 'role'> = {
            ...restOfUser,
            ...formData,
        };
        onSave(updatedUser);
    };
    
    if (!isOpen) return null;

    const previewUser: User = { ...user, ...formData };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-3xl relative">
                <div className="p-8">
                     <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                        <i className="fa-solid fa-times text-xl"></i>
                    </button>
                    <h2 className="text-2xl font-bold mb-6 text-slate-800 dark:text-slate-100">My Profile</h2>
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {/* Left Column: Avatar */}
                        <div className="md:col-span-1 flex flex-col items-center gap-4">
                            <UserAvatar user={previewUser} large />
                            <label htmlFor="avatar-upload" className="w-full text-center cursor-pointer px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">
                                Upload New Picture
                            </label>
                            <input id="avatar-upload" type="file" accept="image/*" className="sr-only" onChange={handleAvatarChange} />
                        </div>

                        {/* Right Column: Details */}
                        <div className="md:col-span-2 space-y-4">
                             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="firstName" className="block text-sm font-medium text-slate-700 dark:text-slate-300">First Name</label>
                                    <input type="text" name="firstName" id="firstName" value={formData.firstName} onChange={handleChange} required className="mt-1 block w-full border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"/>
                                </div>
                                <div>
                                    <label htmlFor="lastName" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Last Name</label>
                                    <input type="text" name="lastName" id="lastName" value={formData.lastName} onChange={handleChange} required className="mt-1 block w-full border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"/>
                                </div>
                            </div>

                            {/* Read-only details */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Email Address</label>
                                <p className="mt-1 block w-full bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm py-2 px-3 sm:text-sm text-slate-500 dark:text-slate-400">{user.email}</p>
                            </div>
                           
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Role</label>
                                <p className="mt-1 block w-full bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm py-2 px-3 sm:text-sm text-slate-500 dark:text-slate-400">{user.role}</p>
                            </div>

                             <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                                <h3 className="text-base font-medium text-slate-700 dark:text-slate-300 mb-2">My School Permissions</h3>
                                <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                                    {user.permissions.length > 0 ? user.permissions.map((permission, index) => (
                                        <div key={index} className="p-3 bg-slate-100 dark:bg-slate-700/50 rounded-md">
                                            <p className="font-semibold text-slate-800 dark:text-slate-200">{schoolMap.get(permission.schoolId) || 'Unknown School'}</p>
                                            <p className="text-sm text-slate-600 dark:text-slate-400">
                                                Departments: {permission.departmentIds.map(id => departmentMap.get(id)).filter(Boolean).join(', ') || <span className="italic">None</span>}
                                            </p>
                                        </div>
                                    )) : <p className="text-sm text-slate-500 dark:text-slate-400 italic">No school permissions.</p>}
                                </div>
                            </div>

                             <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                                <h3 className="text-base font-medium text-slate-700 dark:text-slate-300 mb-2">Accessibility</h3>
                                <div className="space-y-4">
                                    <div>
                                        <label htmlFor="colorMode" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Color Mode</label>
                                        <select id="colorMode" name="colorMode" value={formData.accessibilitySettings.colorMode} onChange={handleAccessibilityChange} className="mt-1 block w-full border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm">
                                            <option value="system">System Setting</option>
                                            <option value="light">Light Mode</option>
                                            <option value="dark">Dark Mode</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label htmlFor="uiTextSize" className="block text-sm font-medium text-slate-700 dark:text-slate-300">UI Text Size</label>
                                        <select id="uiTextSize" name="uiTextSize" value={formData.accessibilitySettings.uiTextSize} onChange={handleAccessibilityChange} className="mt-1 block w-full border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm">
                                            <option value="small">Small</option>
                                            <option value="regular">Regular</option>
                                            <option value="large">Large</option>
                                        </select>
                                    </div>
                                    <div className="flex items-center">
                                        <input id="useDyslexicFont" name="useDyslexicFont" type="checkbox" checked={formData.accessibilitySettings.useDyslexicFont} onChange={handleAccessibilityChange} className="h-4 w-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"/>
                                        <label htmlFor="useDyslexicFont" className="ml-2 block text-sm text-slate-900 dark:text-slate-200">Use dyslexic-friendly font for UI</label>
                                    </div>
                                </div>
                            </div>

                        </div>
                    </form>
                </div>
                {/* Footer */}
                <div className="bg-slate-50 dark:bg-slate-900/50 px-8 py-4 flex justify-end gap-4 rounded-b-lg">
                    <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 dark:bg-slate-700 dark:text-slate-200 dark:border-slate-600 dark:hover:bg-slate-600">Cancel</button>
                    <button type="submit" onClick={handleSubmit} disabled={!isDirty} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-slate-400 disabled:cursor-not-allowed">Save Changes</button>
                </div>
            </div>
        </div>
    );
};

export default ProfileModal;