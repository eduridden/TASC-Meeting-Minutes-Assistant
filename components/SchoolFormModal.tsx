import React, { useState, useEffect } from 'react';
import { School, User, ColorScheme } from '../types';
import ColorSchemeModal from './ColorSchemeModal';

interface SchoolFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (school: Omit<School, 'id'> | School) => void;
    schoolToEdit: School | null;
    allUsers: User[];
    currentUser: User;
}

const SchoolFormModal: React.FC<SchoolFormModalProps> = ({ isOpen, onClose, onSave, schoolToEdit, allUsers, currentUser }) => {
    const [formData, setFormData] = useState<Omit<School, 'id'>>({
        name: '',
        crestUrl: null,
        managerId: null,
        colorScheme: null,
    });
    const [isColorSchemeModalOpen, setIsColorSchemeModalOpen] = useState(false);

    useEffect(() => {
        if (schoolToEdit) {
            setFormData({
                name: schoolToEdit.name,
                crestUrl: schoolToEdit.crestUrl || null,
                managerId: schoolToEdit.managerId || null,
                colorScheme: schoolToEdit.colorScheme || null,
            });
        } else {
             setFormData({
                name: '',
                crestUrl: null,
                managerId: null,
                colorScheme: null,
            });
        }
    }, [schoolToEdit, isOpen]);
    
    const isManagerEditing = currentUser.role === 'Manager';

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        if (name === 'managerId') {
            const managerId = value ? parseInt(value, 10) : null;
            setFormData(prev => ({ ...prev, managerId }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };
    
    const handleCrestChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({ ...prev, crestUrl: reader.result as string }));
            };
            reader.readAsDataURL(file);
        } else {
            setFormData(prev => ({ ...prev, crestUrl: schoolToEdit?.crestUrl || null }));
        }
    };

    const handleSaveColorScheme = (scheme: ColorScheme) => {
        setFormData(prev => ({ ...prev, colorScheme: scheme }));
        setIsColorSchemeModalOpen(false);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (formData.name.trim()) {
            const payload = schoolToEdit ? { ...schoolToEdit, ...formData } : formData;
            onSave(payload);
        }
    };

    if (!isOpen) return null;

    return (
        <>
            <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center">
                <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl p-8 w-full max-w-lg relative">
                    <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                        <i className="fa-solid fa-times text-xl"></i>
                    </button>
                    <h2 className="text-2xl font-bold mb-6 text-slate-800 dark:text-slate-100">{schoolToEdit ? 'Edit School' : 'Add New School'}</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label htmlFor="name" className="block text-sm font-medium text-slate-700 dark:text-slate-300">School Name</label>
                            <input
                                type="text"
                                name="name"
                                id="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                autoFocus
                                disabled={isManagerEditing}
                                className="mt-1 block w-full border border-slate-300 dark:border-slate-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white dark:bg-slate-700 disabled:bg-slate-100 dark:disabled:bg-slate-600"
                            />
                             {isManagerEditing && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Only Admins can change a school's name.</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">School Crest</label>
                            <div className="mt-1 flex items-center gap-4">
                                <div className="h-16 w-16 bg-slate-100 dark:bg-slate-700 rounded-md flex items-center justify-center overflow-hidden">
                                    {formData.crestUrl ? (
                                        <img src={formData.crestUrl} alt="Crest preview" className="h-full w-full object-contain" />
                                    ) : (
                                        <i className="fa-solid fa-school text-2xl text-slate-400 dark:text-slate-500"></i>
                                    )}
                                </div>
                                <input
                                    id="crest-upload"
                                    name="crest-upload"
                                    type="file"
                                    accept="image/*"
                                    onChange={handleCrestChange}
                                    className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 dark:file:bg-blue-900/40 dark:file:text-blue-300 dark:hover:file:bg-blue-900/60"
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="managerId" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Assign Manager</label>
                            <select
                                name="managerId"
                                id="managerId"
                                value={formData.managerId || ''}
                                onChange={handleChange}
                                disabled={isManagerEditing}
                                className="mt-1 block w-full border border-slate-300 dark:border-slate-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white dark:bg-slate-700 disabled:bg-slate-100 dark:disabled:bg-slate-600"
                            >
                                <option value="">No Manager Assigned</option>
                                {allUsers.map(user => (
                                    <option key={user.id} value={user.id}>{user.firstName} {user.lastName}</option>
                                ))}
                            </select>
                             {isManagerEditing && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Only Admins can assign or change school managers.</p>}
                        </div>
                        
                        <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                             <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Document Branding</label>
                             <button
                                type="button"
                                onClick={() => setIsColorSchemeModalOpen(true)}
                                className="mt-1 w-full justify-center inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md hover:bg-slate-200 dark:hover:bg-slate-600"
                             >
                                <i className="fa-solid fa-palette"></i>
                                Set Document Color Scheme
                             </button>
                        </div>

                        <div className="flex justify-end gap-4 pt-4">
                            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 border border-slate-300 rounded-md hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:border-slate-600 dark:hover:bg-slate-600">Cancel</button>
                            <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">{schoolToEdit ? 'Save Changes' : 'Create School'}</button>
                        </div>
                    </form>
                </div>
            </div>
            {isColorSchemeModalOpen && (
                <ColorSchemeModal
                    isOpen={isColorSchemeModalOpen}
                    onClose={() => setIsColorSchemeModalOpen(false)}
                    onSave={handleSaveColorScheme}
                    school={formData}
                    currentScheme={formData.colorScheme}
                />
            )}
        </>
    );
};

export default SchoolFormModal;