import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { MeetingType, User, School } from '../types';
import FormattingToolbar from './FormattingToolbar';
import TemplateHelper from './TemplateHelper';
import SuggestionConfirmationModal from './SuggestionConfirmationModal';
import { generateTemplateFromTitle, updateTemplateFromTitle, processFileToTemplate } from '../services/geminiService';
import { extractTextFromFile } from '../utils/fileProcessor';

interface MeetingTypeEditorViewProps {
    meetingTypeToEdit: MeetingType;
    onSave: (data: MeetingType) => void;
    onCancel: () => void;
    currentUser: User;
    allSchools: School[];
}

const MeetingTypeEditorView: React.FC<MeetingTypeEditorViewProps> = ({
    meetingTypeToEdit,
    onSave,
    onCancel,
    currentUser,
    allSchools
}) => {
    const [name, setName] = useState('');
    const [content, setContent] = useState('');
    const [scope, setScope] = useState<'global' | 'school'>('global');
    const [selectedSchoolIds, setSelectedSchoolIds] = useState<number[]>([]);
    const [isSuggesting, setIsSuggesting] = useState(false);
    const [isSuggestionModalOpen, setIsSuggestionModalOpen] = useState(false);
    
    const editorRef = React.useRef<HTMLDivElement>(null);
    const fileInputRef = React.useRef<HTMLInputElement>(null);


    useEffect(() => {
        setName(meetingTypeToEdit.name);
        setContent(meetingTypeToEdit.content);
        setScope(meetingTypeToEdit.scope);
        setSelectedSchoolIds(meetingTypeToEdit.schoolIds || []);
        if (editorRef.current) {
            editorRef.current.innerHTML = meetingTypeToEdit.content;
        }
    }, [meetingTypeToEdit]);
    
    const managerSchools = useMemo(() => {
        if (currentUser.role !== 'Manager') return [];
        return allSchools.filter(s => s.managerId === currentUser.id);
    }, [currentUser, allSchools]);

    const handleSchoolSelectionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const values = Array.from(e.target.selectedOptions, option => parseInt(option.value, 10));
        setSelectedSchoolIds(values);
    };

    const handleSave = () => {
        let finalSchoolIds: number[] | null = null;
        if (currentUser.role === 'Admin' && scope === 'school') {
            finalSchoolIds = selectedSchoolIds;
        } else if (currentUser.role === 'Manager') {
            finalSchoolIds = managerSchools.map(s => s.id);
        }

        const finalData: MeetingType = {
            ...meetingTypeToEdit,
            name,
            content: editorRef.current?.innerHTML || content,
            scope: currentUser.role === 'Manager' ? 'school' : scope,
            schoolIds: finalSchoolIds,
        };
        onSave(finalData);
    };
    
    const handleInsertPlaceholder = useCallback((placeholder: string) => {
        if (editorRef.current) {
            editorRef.current.focus();
            document.execCommand('insertText', false, placeholder);
        }
    }, []);

    const handleSuggestTemplate = async () => {
        if (!name.trim()) {
            alert('Please enter a Template Name before using suggestions.');
            return;
        }

        const currentContent = editorRef.current?.innerHTML || '';
        const isEditorEmpty = !currentContent || currentContent === '<p><br></p>' || currentContent.trim().length === 0;

        if (isEditorEmpty) {
            handleGenerateNew();
        } else {
            setIsSuggestionModalOpen(true);
        }
    };

    const handleGenerateNew = async () => {
        setIsSuggestionModalOpen(false);
        setIsSuggesting(true);
        try {
            const newContent = await generateTemplateFromTitle(name);
            if (editorRef.current) {
                editorRef.current.innerHTML = newContent;
                setContent(newContent);
            }
        } catch (e) {
            console.error(e);
            alert('Failed to generate a new template.');
        }
        setIsSuggesting(false);
    };

    const handleUpdateExisting = async () => {
        setIsSuggestionModalOpen(false);
        setIsSuggesting(true);
        try {
            const currentContent = editorRef.current?.innerHTML || '';
            const updatedContent = await updateTemplateFromTitle(name, currentContent);
            if (editorRef.current) {
                editorRef.current.innerHTML = updatedContent;
                setContent(updatedContent);
            }
        } catch (e) {
            console.error(e);
            alert('Failed to update the template.');
        }
        setIsSuggesting(false);
    };

    const handleCreateFromFileClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileSelected = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const currentContent = editorRef.current?.innerHTML || '';
        const isEditorEmpty = !currentContent || currentContent === '<p><br></p>' || currentContent.trim().length === 0;

        if (!isEditorEmpty) {
            if (!window.confirm('Creating a template from a file will replace the current content in the editor. Are you sure?')) {
                if (event.target) event.target.value = ''; // Reset input
                return;
            }
        }

        setIsSuggesting(true); // Reuse loading state
        try {
            const rawText = await extractTextFromFile(file);
            const templateContent = await processFileToTemplate(rawText);
            if (editorRef.current) {
                editorRef.current.innerHTML = templateContent;
                setContent(templateContent);
            }
        } catch (err: any) {
            console.error("Error processing file for template:", err);
            alert(err.message || 'An unknown error occurred while processing the file.');
        } finally {
            setIsSuggesting(false);
            if (event.target) event.target.value = ''; // Reset input
        }
    };


    return (
        <div className="h-screen p-4 sm:p-6">
            <div className="w-full h-full max-w-screen-2xl mx-auto bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden">
                {/* Header */}
                <header className="bg-white border-b border-slate-200 p-4 flex items-center justify-between z-10 flex-wrap gap-y-2">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={onCancel}
                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 rounded-md hover:bg-slate-200"
                            title="Back to Admin Panel"
                        >
                            <i className="fa-solid fa-arrow-left"></i>
                        </button>
                        <div className="w-px h-6 bg-slate-300"></div>
                        <h1 className="text-xl font-bold text-slate-700">Meeting Template Editor</h1>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={handleSave}
                            disabled={isSuggesting}
                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-slate-400"
                        >
                            <i className="fa-solid fa-save"></i>
                            <span>Save Template</span>
                        </button>
                    </div>
                </header>

                {/* Main Content */}
                <main className="flex-grow grid grid-cols-1 md:grid-cols-3 gap-px overflow-hidden bg-slate-200">
                    {/* Left & Middle: Editor */}
                    <div className="md:col-span-2 flex flex-col bg-white overflow-hidden">
                        <div className="p-4 border-b border-slate-200 space-y-4">
                            <div>
                                <label htmlFor="name" className="block text-sm font-medium text-slate-700">Template Name</label>
                                <input
                                    type="text"
                                    id="name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                    className="mt-1 block w-full border border-slate-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                    placeholder="e.g., Quarterly Board Review"
                                />
                            </div>
                            {currentUser.role === 'Admin' && (
                                <div>
                                     <label className="block text-sm font-medium text-slate-700">Scope</label>
                                     <div className="mt-2 flex gap-4">
                                        <label className="inline-flex items-center">
                                            <input type="radio" name="scope" value="global" checked={scope === 'global'} onChange={() => setScope('global')} className="form-radio h-4 w-4 text-blue-600"/>
                                            <span className="ml-2 text-sm text-slate-800">Global (Available to all users)</span>
                                        </label>
                                        <label className="inline-flex items-center">
                                            <input type="radio" name="scope" value="school" checked={scope === 'school'} onChange={() => setScope('school')} className="form-radio h-4 w-4 text-blue-600"/>
                                            <span className="ml-2 text-sm text-slate-800">Assign to Specific Schools</span>
                                        </label>
                                     </div>
                                     {scope === 'school' && (
                                        <div className="mt-2">
                                             <select 
                                                id="schools"
                                                multiple 
                                                value={selectedSchoolIds.map(String)}
                                                onChange={handleSchoolSelectionChange}
                                                className="mt-1 block w-full border border-slate-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm h-24"
                                             >
                                                {allSchools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                             </select>
                                             <p className="text-xs text-slate-500 mt-1">Hold Ctrl/Cmd to select multiple schools.</p>
                                        </div>
                                     )}
                                </div>
                            )}
                            {currentUser.role === 'Manager' && (
                                <div>
                                    <label className="block text-sm font-medium text-slate-700">Availability</label>
                                    <div className="mt-1 p-3 bg-slate-100 rounded-md text-sm text-slate-600">
                                        This template will be available to all users in the school(s) you manage: 
                                        <span className="font-semibold"> {managerSchools.map(s => s.name).join(', ') || 'None'}</span>.
                                    </div>
                                </div>
                            )}
                        </div>
                        <FormattingToolbar />
                        <div className="flex-grow overflow-y-auto">
                            <div
                              ref={editorRef}
                              contentEditable={true}
                              className="p-8 prose max-w-none h-full focus:outline-none"
                              onInput={(e) => setContent((e.currentTarget as HTMLDivElement).innerHTML)}
                              suppressContentEditableWarning={true}
                            />
                        </div>
                    </div>

                    {/* Right: Helper */}
                    <div className="md:col-span-1 flex flex-col bg-white overflow-y-auto">
                        <TemplateHelper
                            onInsert={handleInsertPlaceholder}
                            onSuggestTemplate={handleSuggestTemplate}
                            onCreateFromFile={handleCreateFromFileClick}
                            isSuggesting={isSuggesting}
                        />
                    </div>
                </main>
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileSelected}
                    className="hidden"
                    accept=".docx,.pdf,.txt"
                />
                <SuggestionConfirmationModal
                    isOpen={isSuggestionModalOpen}
                    onClose={() => setIsSuggestionModalOpen(false)}
                    onReplace={handleGenerateNew}
                    onUpdate={handleUpdateExisting}
                />
            </div>
        </div>
    );
};

export default MeetingTypeEditorView;