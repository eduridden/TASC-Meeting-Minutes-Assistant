import React, { useState } from 'react';
import { extractTextFromFile } from '../utils/fileProcessor';
import { processFileToTemplate } from '../services/geminiService';

interface AddMeetingTypeChoiceModalProps {
    isOpen: boolean;
    onClose: () => void;
    onNavigateToEditor: (initialContent?: string) => void;
}

const AddMeetingTypeChoiceModal: React.FC<AddMeetingTypeChoiceModalProps> = ({ isOpen, onClose, onNavigateToEditor }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setIsLoading(true);
        setError(null);

        try {
            const rawText = await extractTextFromFile(file);
            const templateContent = await processFileToTemplate(rawText);
            onNavigateToEditor(templateContent);
            onClose(); // Close this modal after successful processing
        } catch (err: any) {
            console.error("Error processing file for template:", err);
            setError(err.message || 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleCreateFromScratch = () => {
        onNavigateToEditor();
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center p-4">
            <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-2xl relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600">
                    <i className="fa-solid fa-times text-xl"></i>
                </button>
                <div className="text-center">
                    <h2 className="text-2xl font-bold mb-2">Create a New Meeting Template</h2>
                    <p className="text-slate-500 mb-8">How would you like to start?</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Option 1: From Scratch */}
                    <button
                        onClick={handleCreateFromScratch}
                        disabled={isLoading}
                        className="flex flex-col items-center justify-center p-8 border-2 border-slate-300 rounded-lg text-center hover:border-blue-500 hover:bg-blue-50 transition-all disabled:opacity-50"
                    >
                        <i className="fa-solid fa-file-lines text-4xl text-slate-500 mb-4"></i>
                        <h3 className="font-semibold text-lg text-slate-800">Create from Scratch</h3>
                        <p className="text-sm text-slate-600 mt-1">Start with a blank canvas and build your own template.</p>
                    </button>
                    
                    {/* Option 2: From File */}
                    <div className="flex flex-col items-center justify-center p-8 border-2 border-slate-300 rounded-lg">
                        {isLoading ? (
                            <div className="flex flex-col items-center justify-center text-center">
                                <i className="fa-solid fa-spinner fa-spin text-4xl text-blue-500 mb-4"></i>
                                <h3 className="font-semibold text-lg text-slate-800">Processing File...</h3>
                                <p className="text-sm text-slate-600 mt-1">The AI is creating your template.</p>
                            </div>
                        ) : (
                             <label htmlFor="template-file-upload" className="flex flex-col items-center justify-center text-center cursor-pointer hover:text-blue-600 transition-colors w-full h-full">
                                <i className="fa-solid fa-cloud-arrow-up text-4xl text-slate-500 mb-4"></i>
                                <h3 className="font-semibold text-lg text-slate-800">Create from File</h3>
                                <p className="text-sm text-slate-600 mt-1">Upload a DOCX, PDF, or TXT file to convert it into a template.</p>
                                <input id="template-file-upload" type="file" className="sr-only" onChange={handleFileChange} accept=".docx,.pdf,.txt" />
                            </label>
                        )}
                    </div>
                </div>

                {error && <p className="text-center text-red-600 mt-4 text-sm">{error}</p>}
            </div>
        </div>
    );
};

export default AddMeetingTypeChoiceModal;
