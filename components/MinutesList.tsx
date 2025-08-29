import React, { useState, useMemo } from 'react';
import { MinuteDocument, User, School } from '../types';

interface MinutesListProps {
    minutes: MinuteDocument[];
    users: User[];
    schools: School[];
    onViewMinute: (minuteId: number) => void;
    onEditMinute: (minuteId: number) => void;
    onDeleteMinute: (minuteId: number) => void;
    onCreateNew: () => void;
}

type SortKey = 'name' | 'meetingType' | 'createdAt' | 'creatorName' | 'schoolName';
type SortDirection = 'asc' | 'desc';

const MinutesList: React.FC<MinutesListProps> = ({ minutes, users, schools, onViewMinute, onEditMinute, onDeleteMinute, onCreateNew }) => {
    const [sortKey, setSortKey] = useState<SortKey>('createdAt');
    const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

    const userMap = useMemo(() => new Map(users.map(u => [u.id, u])), [users]);
    const schoolMap = useMemo(() => new Map(schools.map(s => [s.id, s.name])), [schools]);

    const sortedMinutes = useMemo(() => {
        return [...minutes].sort((a, b) => {
            let valA: string | number;
            let valB: string | number;

            switch(sortKey) {
                case 'creatorName':
                    valA = userMap.get(a.creatorId)?.firstName || '';
                    valB = userMap.get(b.creatorId)?.firstName || '';
                    break;
                case 'schoolName':
                    valA = schoolMap.get(a.schoolId) || '';
                    valB = schoolMap.get(b.schoolId) || '';
                    break;
                case 'createdAt':
                     valA = new Date(a.createdAt).getTime();
                     valB = new Date(b.createdAt).getTime();
                     break;
                default:
                    valA = a[sortKey];
                    valB = b[sortKey];
            }

            if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
            if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
            return 0;
        });
    }, [minutes, sortKey, sortDirection, userMap, schoolMap]);

    const handleSort = (key: SortKey) => {
        if (sortKey === key) {
            setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
        } else {
            setSortKey(key);
            setSortDirection('asc');
        }
    };
    
    const SortableHeader: React.FC<{ sortKeyName: SortKey, children: React.ReactNode }> = ({ sortKeyName, children }) => (
        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider cursor-pointer" onClick={() => handleSort(sortKeyName)}>
            <div className="flex items-center">
                <span>{children}</span>
                {sortKey === sortKeyName && (
                    <span className="ml-2">
                        {sortDirection === 'asc' ? <i className="fa-solid fa-caret-up"></i> : <i className="fa-solid fa-caret-down"></i>}
                    </span>
                )}
            </div>
        </th>
    );

    return (
        <div className="p-6 h-full flex flex-col">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">My Minutes</h2>
                <button
                    onClick={onCreateNew}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                    <i className="fa-solid fa-plus"></i>
                    Create New Minute
                </button>
            </div>
            <div className="flex-grow overflow-y-auto border border-slate-200 dark:border-slate-700 rounded-lg">
                <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
                    <thead className="bg-slate-50 dark:bg-slate-700 sticky top-0">
                        <tr>
                            <SortableHeader sortKeyName="name">Name</SortableHeader>
                            <SortableHeader sortKeyName="meetingType">Meeting Type</SortableHeader>
                            <SortableHeader sortKeyName="createdAt">Date Created</SortableHeader>
                            <SortableHeader sortKeyName="creatorName">Created By</SortableHeader>
                            <SortableHeader sortKeyName="schoolName">School</SortableHeader>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-slate-800 divide-y divide-slate-200 dark:divide-slate-700">
                        {sortedMinutes.length > 0 ? (
                            sortedMinutes.map((minute) => {
                                const creator = userMap.get(minute.creatorId);
                                const schoolName = schoolMap.get(minute.schoolId);
                                return (
                                <tr key={minute.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-slate-100">{minute.name}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{minute.meetingType}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{minute.createdAt}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{creator ? `${creator.firstName} ${creator.lastName}`: 'Unknown'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{schoolName || 'N/A'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-4">
                                        <button onClick={() => onViewMinute(minute.id)} className="text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400" title="View Minutes">
                                           <i className="fa-solid fa-eye"></i>
                                        </button>
                                        <button onClick={() => alert("Transcript view coming soon!")} className="text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400" title="View Original Transcript">
                                           <i className="fa-solid fa-file-waveform"></i>
                                        </button>
                                        <button onClick={() => onEditMinute(minute.id)} className="text-slate-500 dark:text-slate-400 hover:text-green-600 dark:hover:text-green-400" title="Edit">
                                           <i className="fa-solid fa-pencil"></i>
                                        </button>
                                        <button onClick={() => onDeleteMinute(minute.id)} className="text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400" title="Delete">
                                           <i className="fa-solid fa-trash-can"></i>
                                        </button>
                                    </td>
                                </tr>
                            )})
                        ) : (
                            <tr>
                                <td colSpan={6} className="text-center py-12 text-slate-500 dark:text-slate-400">
                                    No minutes found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default MinutesList;