import React, { useState, useEffect, useMemo } from 'react';
import { User, School, Department, SchoolPermission } from '../types';
import SchoolPermissionModal from './SchoolAssignmentModal';

interface UserFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (user: Omit<User, 'id' | 'role'> | User) => void;
    userToEdit: User | null;
    allUsers: User[];
    allSchools: School[];
    allDepartments: Department[];
    currentUser: User;
    isEmailConfigured: boolean;
    onStartMasquerade: (userId: number) => void;
    manageableSchoolIds: number[];
    manageableDeptIds: number[];
}

const UserFormModal: React.FC<UserFormModalProps> = ({ 
    isOpen, 
    onClose, 
    onSave, 
    userToEdit, 
    allUsers, 
    allSchools,
    allDepartments,
    currentUser, 
    isEmailConfigured,
    onStartMasquerade,
    manageableSchoolIds,
    manageableDeptIds,
}) => {
    const [formData, setFormData] = useState<Omit<User, 'id' | 'avatarColor' | 'isApproved' | 'password' | 'role' | 'isSuspended' | 'accessibilitySettings'>>({
        firstName: '',
        lastName: '',
        email: '',
        permissions: [],
    });
    const [isPermissionModalOpen, setIsPermissionModalOpen] = useState(false);
    const [editingPermission, setEditingPermission] = useState<SchoolPermission | null>(null);
    const [editingPermissionIndex, setEditingPermissionIndex] = useState<number | null>(null);

    const schoolMap = useMemo(() => new Map(allSchools.map(s => [s.id, s.name])), [allSchools]);
    const departmentMap = useMemo(() => new Map(allDepartments.map(d => [d.id, d.name])), [allDepartments]);

    const managedSchools = useMemo(() => {
        if (!userToEdit) return [];
        return allSchools.filter(s => s.managerId === userToEdit.id).map(s => s.name);
    }, [userToEdit, allSchools]);

    const managedDepartments = useMemo(() => {
        if (!userToEdit) return [];
        return allDepartments.filter(d => d.managerId === userToEdit.id).map(d => `${d.name} (${schoolMap.get(d.schoolId)})`);
    }, [userToEdit, allDepartments, schoolMap]);


    useEffect(() => {
        if (userToEdit) {
            setFormData({
                firstName: userToEdit.firstName,
                lastName: userToEdit.lastName,
                email: userToEdit.email,
                permissions: userToEdit.permissions || [],
            });
        } else {
             setFormData({
                firstName: '',
                lastName: '',
                email: '',
                permissions: [],
            });
        }
    }, [userToEdit, isOpen]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleOpenAddPermission = () => {
        setEditingPermission(null);
        setEditingPermissionIndex(null);
        setIsPermissionModalOpen(true);
    };

    const handleOpenEditPermission = (permission: SchoolPermission, index: number) => {
        setEditingPermission(permission);
        setEditingPermissionIndex(index);
        setIsPermissionModalOpen(true);
    };
    
    const handleSavePermission = (newPermission: SchoolPermission) => {
        setFormData(prev => {
            const newPermissions = [...prev.permissions];
            if (editingPermissionIndex !== null) {
                newPermissions[editingPermissionIndex] = newPermission;
            } else {
                // Prevent adding a school that already has permissions
                if (!newPermissions.some(p => p.schoolId === newPermission.schoolId)) {
                    newPermissions.push(newPermission);
                }
            }
            return { ...prev, permissions: newPermissions };
        });
        setIsPermissionModalOpen(false);
    };
    
    const handleDeletePermission = (index: number) => {
        if (window.confirm('Are you sure you want to remove this school permission?')) {
            setFormData(prev => ({
                ...prev,
                permissions: prev.permissions.filter((_, i) => i !== index),
            }));
        }
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const payload = userToEdit ? { ...userToEdit, ...formData } : { ...formData };
        onSave(payload);
    };
    
    const handleApprove = () => {
        if (userToEdit) {
            onSave({ ...userToEdit, ...formData, isApproved: true });
        }
    };

    const handleSendResetEmail = () => {
        if (!userToEdit) return;
        if (isEmailConfigured) {
            alert(`A password reset link has been sent to ${userToEdit.email}.`);
        } else {
            alert('The email service has not been configured in System Settings. This feature is disabled.');
        }
    };
    
    if (!isOpen) return null;

    const canMasquerade = currentUser.role === 'Admin' && userToEdit && userToEdit.id !== currentUser.id;

    return (
        <>
            <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center p-4">
                <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl p-8 w-full max-w-2xl relative max-h-[90vh] overflow-y-auto">
                    <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                        <i className="fa-solid fa-times text-xl"></i>
                    </button>
                    <h2 className="text-2xl font-bold mb-6 text-slate-800 dark:text-slate-100">{userToEdit ? 'Edit User' : 'Add New User'}</h2>
                    
                    {userToEdit && !userToEdit.isApproved && (
                        <div className="mb-4 p-4 border border-yellow-300 bg-yellow-50 dark:bg-yellow-900/20 dark:border-yellow-500/30 rounded-md flex items-center gap-4">
                            <i className="fa-solid fa-hourglass-half text-yellow-600 dark:text-yellow-400"></i>
                            <div>
                                <h4 className="font-semibold text-yellow-800 dark:text-yellow-200">Approval Pending</h4>
                                <p className="text-sm text-yellow-700 dark:text-yellow-300">This user's account is not yet active. Approve them to grant full access.</p>
                            </div>
                        </div>
                    )}
                    
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="firstName" className="block text-sm font-medium text-slate-700 dark:text-slate-300">First Name</label>
                                <input type="text" name="firstName" id="firstName" value={formData.firstName} onChange={handleChange} required className="mt-1 block w-full border border-slate-300 dark:border-slate-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white dark:bg-slate-700"/>
                            </div>
                            <div>
                                <label htmlFor="lastName" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Last Name</label>
                                <input type="text" name="lastName" id="lastName" value={formData.lastName} onChange={handleChange} required className="mt-1 block w-full border border-slate-300 dark:border-slate-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white dark:bg-slate-700"/>
                            </div>
                        </div>
                         <div>
                            <label htmlFor="email" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Email Address</label>
                            <input type="email" name="email" id="email" value={formData.email} onChange={handleChange} required className="mt-1 block w-full border border-slate-300 dark:border-slate-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white dark:bg-slate-700"/>
                        </div>
                         
                        <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                            <h3 className="text-lg font-medium text-slate-800 dark:text-slate-200 mb-2">School & Department Permissions</h3>
                            <div className="space-y-2">
                                {formData.permissions.map((permission, index) => (
                                    <div key={index} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-md">
                                        <div>
                                            <p className="font-semibold text-slate-800 dark:text-slate-200">{schoolMap.get(permission.schoolId) || 'Unknown School'}</p>
                                            <p className="text-sm text-slate-600 dark:text-slate-400">
                                                {permission.departmentIds.map(id => departmentMap.get(id)).filter(Boolean).join(', ') || <span className="italic">No specific departments</span>}
                                            </p>
                                        </div>
                                        <div className="space-x-2">
                                            <button type="button" onClick={() => handleOpenEditPermission(permission, index)} className="px-2 py-1 rounded-md text-blue-600 hover:bg-slate-200 dark:hover:bg-slate-600"><i className="fa-solid fa-pencil"></i></button>
                                            <button type="button" onClick={() => handleDeletePermission(index)} className="px-2 py-1 rounded-md text-red-600 hover:bg-slate-200 dark:hover:bg-slate-600"><i className="fa-solid fa-trash-can"></i></button>
                                        </div>
                                    </div>
                                ))}
                                {formData.permissions.length === 0 && <p className="text-sm text-slate-500 dark:text-slate-400 italic text-center py-2">No school permissions yet.</p>}
                            </div>
                            <button type="button" onClick={handleOpenAddPermission} className="mt-3 w-full justify-center inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-blue-700 bg-blue-100 dark:bg-blue-900/40 dark:text-blue-300 border border-transparent rounded-md hover:bg-blue-200 dark:hover:bg-blue-900/60">
                                <i className="fa-solid fa-plus-circle"></i> Add School Permission
                            </button>
                        </div>
                        
                        {userToEdit && (
                            <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                                <h3 className="text-lg font-medium text-slate-800 dark:text-slate-200 mb-2">Permissions Summary</h3>
                                <div className="p-4 bg-slate-100 dark:bg-slate-700 rounded-md space-y-3">
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Effective Role</label>
                                        <p className="font-semibold text-slate-800 dark:text-slate-200">{userToEdit.role}</p>
                                    </div>
                                    {userToEdit.role === 'Manager' && (
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Managerial Responsibilities</label>
                                            {managedSchools.length > 0 && <p className="text-sm text-slate-700 dark:text-slate-300">Manages Schools: {managedSchools.join(', ')}</p>}
                                            {managedDepartments.length > 0 && <p className="text-sm text-slate-700 dark:text-slate-300">Manages Departments: {managedDepartments.join(', ')}</p>}
                                        </div>
                                    )}
                                    <div className="pt-2 border-t border-slate-200 dark:border-slate-600 text-xs text-slate-600 dark:text-slate-400 italic">
                                        <p>A user's role is determined by their responsibilities. To make a user a Manager, assign them as a manager of a school or department. To make them an Administrator, add them in System Settings.</p>
                                    </div>
                                </div>
                            </div>
                        )}
                        
                        {userToEdit && !userToEdit.isApproved && (
                           <div className="mt-6">
                                <button
                                    type="button"
                                    onClick={handleApprove}
                                    className="w-full justify-center inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-green-600 border border-transparent rounded-md shadow-sm hover:bg-green-700"
                                >
                                    <i className="fa-solid fa-check-circle"></i> Approve User and Grant Full Access
                                </button>
                            </div>
                        )}

                        {userToEdit && (
                            <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-700">
                                <h3 className="text-lg font-medium text-slate-800 dark:text-slate-200 mb-2">Account Actions</h3>
                                <button type="button" onClick={handleSendResetEmail} className="w-full justify-center inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700">
                                    <i className="fa-solid fa-paper-plane"></i> Send Password Reset Email
                                </button>
                            </div>
                        )}
                        <div className="flex justify-between items-center gap-4 pt-4">
                            <div>
                                {canMasquerade && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (userToEdit) {
                                                onStartMasquerade(userToEdit.id);
                                                onClose(); // Close the modal after starting
                                            }
                                        }}
                                        className="px-4 py-2 text-sm font-medium text-green-700 bg-green-100 border border-green-300 rounded-md hover:bg-green-200 dark:bg-green-900/40 dark:text-green-300 dark:border-green-700 dark:hover:bg-green-900/60"
                                        title={`Masquerade as ${userToEdit?.firstName}`}
                                    >
                                        <i className="fa-solid fa-user-secret mr-2"></i>
                                        Masquerade
                                    </button>
                                )}
                            </div>
                            <div className="flex gap-4">
                                <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 border border-slate-300 rounded-md hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:border-slate-600 dark:hover:bg-slate-600">Cancel</button>
                                <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">{userToEdit ? 'Save Changes' : 'Create User'}</button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
            {isPermissionModalOpen && (
                <SchoolPermissionModal
                    isOpen={isPermissionModalOpen}
                    onClose={() => setIsPermissionModalOpen(false)}
                    onSave={handleSavePermission}
                    permissionToEdit={editingPermission}
                    allSchools={allSchools}
                    allDepartments={allDepartments}
                    existingSchoolIds={formData.permissions.map(p => p.schoolId)}
                    currentUser={currentUser}
                    manageableSchoolIds={manageableSchoolIds}
                    manageableDeptIds={manageableDeptIds}
                />
            )}
        </>
    );
};

export default UserFormModal;