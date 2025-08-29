
import React, { useState } from 'react';
import { School } from '../types';

interface GoogleUserSelectionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onComplete: (schoolId: number) => void;
    schools: School[];
}

const GoogleUserSelectionModal: React.FC<GoogleUserSelectionModalProps> = ({ isOpen, onClose, onComplete, schools }) => {
    const [selectedSchoolId, setSelectedSchoolId] = useState<string>(schools[0]?.id.toString() || '');

    if (!isOpen) return null;
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (selectedSchoolId) {
            onComplete(parseInt(selectedSchoolId, 10));
        } else {
            alert("Please select a school to continue.");
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md relative p-8">
                 <div className="text-center">
                    <h2 className="text-2xl font-bold mb-2 text-slate-800">Complete Your Account</h2>
                    <p className="text-slate-500 mb-6">Welcome! Please select your school to finish signing up.</p>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="google-school-select" className="block text-sm font-medium text-slate-700">
                                Select your School
                            </label>
                            <select
                                id="google-school-select"
                                value={selectedSchoolId}
                                onChange={e => setSelectedSchoolId(e.target.value)}
                                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-slate-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                            >
                                {schools.map(school => <option key={school.id} value={school.id}>{school.name}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="mt-8 flex justify-end gap-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 border border-slate-300 rounded-md hover:bg-slate-200">
                            Cancel
                        </button>
                        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">
                            Complete Sign-Up
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default GoogleUserSelectionModal;