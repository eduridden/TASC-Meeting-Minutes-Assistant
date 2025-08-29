import React, { useState, useEffect, useMemo } from 'react';
import { SchoolPermission, School, Department, User } from '../types';

interface SchoolPermissionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (permission: SchoolPermission) => void;
    permissionToEdit: SchoolPermission | null;
    allSchools: School[];
    allDepartments: Department[];
    existingSchoolIds: number[]; // IDs of schools the user is already assigned to
    currentUser: User;
    manageableSchoolIds: number[];
    manageableDeptIds: number[];
}

const SchoolPermissionModal: React.FC<SchoolPermissionModalProps> = ({
    isOpen,
    onClose,
    onSave,
    permissionToEdit,
    allSchools,
    allDepartments,
    existingSchoolIds,
    currentUser,
    manageableSchoolIds,
    manageableDeptIds,
}) => {
    const [selectedSchoolId, setSelectedSchoolId] = useState<number | ''>('');
    const [selectedDepartmentIds, setSelectedDepartmentIds] = useState<number[]>([]);
    
    const isManagerEditing = currentUser.role === 'Manager';
    
    const availableSchools = useMemo(() => {
        const schoolsForManager = isManagerEditing ? allSchools.filter(s => manageableSchoolIds.includes(s.id)) : allSchools;

        if (permissionToEdit) { // If editing, only show the current school
            return allSchools.filter(s => s.id === permissionToEdit.schoolId);
        }
        // If adding, show schools the manager can manage that aren't already assigned
        return schoolsForManager.filter(s => !existingSchoolIds.includes(s.id));
    }, [allSchools, existingSchoolIds, permissionToEdit, isManagerEditing, manageableSchoolIds]);


    useEffect(() => {
        if (permissionToEdit) {
            setSelectedSchoolId(permissionToEdit.schoolId);
            setSelectedDepartmentIds(permissionToEdit.departmentIds);
        } else {
            setSelectedSchoolId(availableSchools[0]?.id || '');
            setSelectedDepartmentIds([]);
        }
    }, [permissionToEdit, isOpen, availableSchools]);


    const departmentsForSelectedSchool = useMemo(() => {
        if (!selectedSchoolId) return [];
        return allDepartments.filter(d => d.schoolId === selectedSchoolId);
    }, [selectedSchoolId, allDepartments]);
    
    const selectableDepartments = useMemo(() => {
        if (!isManagerEditing) {
            return departmentsForSelectedSchool;
        }
        // A dept manager can only add users to their own dept
        if (manageableDeptIds.length > 0) {
            const manageableSet = new Set(manageableDeptIds);
            return departmentsForSelectedSchool.filter(d => manageableSet.has(d.id));
        }
        // A school manager can add to any dept in their school
        return departmentsForSelectedSchool;
    }, [isManagerEditing, departmentsForSelectedSchool, manageableDeptIds]);


    useEffect(() => {
        if (!permissionToEdit) {
             setSelectedDepartmentIds([]);
        }
    }, [selectedSchoolId, permissionToEdit]);


    const handleDepartmentSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const values = Array.from(e.target.selectedOptions, option => parseInt(option.value, 10));
        setSelectedDepartmentIds(values);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedSchoolId) {
            alert('Please select a school.');
            return;
        }
        onSave({
            schoolId: selectedSchoolId,
            departmentIds: selectedDepartmentIds,
        });
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4">
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl p-8 w-full max-w-lg relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                    <i className="fa-solid fa-times text-xl"></i>
                </button>
                <h2 className="text-2xl font-bold mb-6 text-slate-800 dark:text-slate-100">{permissionToEdit ? 'Edit Permission' : 'Add School Permission'}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="school" className="block text-sm font-medium text-slate-700 dark:text-slate-300">School</label>
                        <select
                            id="school"
                            value={selectedSchoolId}
                            onChange={(e) => setSelectedSchoolId(Number(e.target.value))}
                            required
                            disabled={!!permissionToEdit}
                            className="mt-1 block w-full border border-slate-300 dark:border-slate-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm disabled:bg-slate-100 dark:disabled:bg-slate-700 bg-white dark:bg-slate-900"
                        >
                            <option value="" disabled>Select a school...</option>
                            {availableSchools.length > 0 ? availableSchools.map(s => (
                                <option key={s.id} value={s.id}>{s.name}</option>
                            )) : <option disabled>No more schools to assign</option>}
                        </select>
                         {!!permissionToEdit && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">School cannot be changed when editing a permission.</p>}
                    </div>

                    <div>
                        <label htmlFor="departments" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Departments</label>
                        <select
                            id="departments"
                            multiple
                            value={selectedDepartmentIds.map(String)}
                            onChange={handleDepartmentSelect}
                            disabled={!selectedSchoolId || selectableDepartments.length === 0}
                            className="mt-1 block w-full border border-slate-300 dark:border-slate-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm h-40 disabled:bg-slate-50 dark:disabled:bg-slate-700 bg-white dark:bg-slate-900"
                        >
                            {selectableDepartments.length > 0 ? (
                                selectableDepartments.map(d => (
                                    <option key={d.id} value={d.id}>{d.name}</option>
                                ))
                            ) : (
                                <option disabled>No departments available for this school</option>
                            )}
                        </select>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Hold Ctrl/Cmd to select multiple departments. Select none to grant access to the school without specific departments.</p>
                         {isManagerEditing && manageableDeptIds.length > 0 && <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">As a Department Manager, you can only manage users within your assigned department(s).</p>}
                    </div>

                    <div className="flex justify-end gap-4 pt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 border border-slate-300 rounded-md hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:border-slate-600 dark:hover:bg-slate-600">Cancel</button>
                        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">{permissionToEdit ? 'Save Changes' : 'Add Permission'}</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default SchoolPermissionModal;