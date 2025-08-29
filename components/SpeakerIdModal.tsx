
import React, { useState, useEffect } from 'react';
import { SpeakerIdData } from '../types';

interface SpeakerIdModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (identifiedSpeakers: SpeakerIdData[]) => void;
    speakers: SpeakerIdData[];
}

const SpeakerIdModal: React.FC<SpeakerIdModalProps> = ({ isOpen, onClose, onSave, speakers }) => {
    const [speakerData, setSpeakerData] = useState<SpeakerIdData[]>([]);

    useEffect(() => {
        if (isOpen) {
            setSpeakerData(speakers);
        }
    }, [isOpen, speakers]);

    const handleInputChange = (index: number, field: 'name' | 'role', value: string) => {
        const updatedSpeakers = [...speakerData];
        updatedSpeakers[index] = { ...updatedSpeakers[index], [field]: value };
        setSpeakerData(updatedSpeakers);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(speakerData);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl relative">
                <form onSubmit={handleSubmit}>
                    <div className="p-8">
                        <button type="button" onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600">
                            <i className="fa-solid fa-times text-xl"></i>
                        </button>
                        <h2 className="text-2xl font-bold mb-1 text-slate-800">Identify Speakers</h2>
                        <p className="text-sm text-slate-500 mb-6">The AI has detected {speakers.length} different speakers. Please assign a name to each one to finalize the transcript.</p>
                        
                        <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                            {speakerData.map((speaker, index) => (
                                <div key={speaker.id} className="grid grid-cols-12 gap-4 items-center p-3 bg-slate-50 rounded-md">
                                    <div className="col-span-4 flex items-center gap-3">
                                        <audio
                                            controls
                                            src={speaker.audioSnippetBase64}
                                            className="w-12 h-8"
                                            title={`Play audio sample for ${speaker.id}`}
                                        ></audio>
                                        <span className="font-semibold text-slate-700">{speaker.id}</span>
                                    </div>
                                    <div className="col-span-4">
                                        <label htmlFor={`speaker-name-${index}`} className="sr-only">Speaker Name</label>
                                        <input
                                            type="text"
                                            id={`speaker-name-${index}`}
                                            value={speaker.name}
                                            onChange={(e) => handleInputChange(index, 'name', e.target.value)}
                                            placeholder="Enter Name"
                                            className="block w-full border border-slate-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                        />
                                    </div>
                                    <div className="col-span-4">
                                         <label htmlFor={`speaker-role-${index}`} className="sr-only">Speaker Role</label>
                                         <input
                                            type="text"
                                            id={`speaker-role-${index}`}
                                            value={speaker.role}
                                            onChange={(e) => handleInputChange(index, 'role', e.target.value)}
                                            placeholder="Role (Optional)"
                                            className="block w-full border border-slate-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="bg-slate-50 px-8 py-4 flex justify-end gap-4 rounded-b-lg">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50">Cancel</button>
                        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">Finalize Transcript</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default SpeakerIdModal;
