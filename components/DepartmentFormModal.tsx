import React, { useState, useEffect } from 'react';
import { Department, School, User } from '../types';

interface DepartmentFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (department: Omit<Department, 'id'> | Department) => void;
    departmentToEdit: Department | null;
    schools: School[];
    allUsers: User[];
}

const DepartmentFormModal: React.FC<DepartmentFormModalProps> = ({ isOpen, onClose, onSave, departmentToEdit, schools, allUsers }) => {
    const [formData, setFormData] = useState<Omit<Department, 'id'>>({
        name: '',
        schoolId: schools[0]?.id || 0,
        managerId: null,
    });

    useEffect(() => {
        if (departmentToEdit) {
            setFormData({
                name: departmentToEdit.name,
                schoolId: departmentToEdit.schoolId,
                managerId: departmentToEdit.managerId,
            });
        } else {
             setFormData({
                name: '',
                schoolId: schools[0]?.id || 0,
                managerId: null,
            });
        }
    }, [departmentToEdit, isOpen, schools]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        
        let finalValue: string | number | null = value;
        if (name === 'schoolId' || name === 'managerId') {
            finalValue = value ? parseInt(value, 10) : null;
        }

        setFormData(prev => ({ ...prev, [name]: finalValue as any }));
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (formData.name.trim() && formData.schoolId) {
            const payload = departmentToEdit ? { ...departmentToEdit, ...formData } : formData;
            onSave(payload);
        } else {
            alert('Please provide a name and select a school.');
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center">
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl p-8 w-full max-w-lg relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                    <i className="fa-solid fa-times text-xl"></i>
                </button>
                <h2 className="text-2xl font-bold mb-6 text-slate-800 dark:text-slate-100">{departmentToEdit ? 'Edit Department' : 'Add New Department'}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Department Name</label>
                        <input
                            type="text"
                            name="name"
                            id="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            autoFocus
                            className="mt-1 block w-full border border-slate-300 dark:border-slate-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white dark:bg-slate-700"
                        />
                    </div>

                    <div>
                        <label htmlFor="schoolId" className="block text-sm font-medium text-slate-700 dark:text-slate-300">School</label>
                        <select
                            name="schoolId"
                            id="schoolId"
                            value={formData.schoolId || ''}
                            onChange={handleChange}
                            required
                            className="mt-1 block w-full border border-slate-300 dark:border-slate-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white dark:bg-slate-700"
                        >
                            {schools.length > 0 ? (
                                schools.map(school => (
                                    <option key={school.id} value={school.id}>{school.name}</option>
                                ))
                            ) : (
                                <option disabled>No schools available</option>
                            )}
                        </select>
                    </div>

                    <div>
                        <label htmlFor="managerId" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Assign Manager</label>
                        <select
                            name="managerId"
                            id="managerId"
                            value={formData.managerId || ''}
                            onChange={handleChange}
                            className="mt-1 block w-full border border-slate-300 dark:border-slate-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white dark:bg-slate-700"
                        >
                            <option value="">No Manager Assigned</option>
                            {allUsers.map(user => (
                                <option key={user.id} value={user.id}>{user.firstName} {user.lastName}</option>
                            ))}
                        </select>
                    </div>

                    <div className="flex justify-end gap-4 pt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 border border-slate-300 rounded-md hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:border-slate-600 dark:hover:bg-slate-600">Cancel</button>
                        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">{departmentToEdit ? 'Save Changes' : 'Create Department'}</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default DepartmentFormModal;