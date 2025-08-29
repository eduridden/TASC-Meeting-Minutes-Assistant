import React from 'react';

interface TemplateHelperProps {
    onInsert: (placeholder: string) => void;
    onSuggestTemplate: () => void;
    onCreateFromFile: () => void;
    isSuggesting: boolean;
}

const placeholders = [
    { name: 'School Name', value: '{{School Name}}' },
    { name: 'School Crest', value: '{{School Crest}}' },
    { name: 'Date', value: '{{Date}}' },
    { name: 'Time', value: '{{Time}}' },
    { name: 'Location', value: '{{Location}}' },
    { name: 'Attendees', value: '{{Attendees}}' },
    { name: 'Apologies', value: '{{Apologies}}' },
    { name: 'Department Name', value: '{{Department Name}}' },
    { name: 'Employee Name', value: '{{Employee Name}}' },
    { name: 'Manager Name', value: '{{Manager Name}}' },
    { name: 'Student Name', value: '{{Student Name}}' },
    { name: 'Parent Name', value: '{{Parent Name}}' },
    { name: 'School Rep', value: '{{School Representative}}' },
];

const TemplateHelper: React.FC<TemplateHelperProps> = ({ onInsert, onSuggestTemplate, onCreateFromFile, isSuggesting }) => {
    return (
        <div className="flex flex-col h-full">
            <div className="p-4 border-b border-slate-200">
                <div className="flex items-center gap-2 mb-3">
                    <i className="fa-solid fa-wand-magic-sparkles text-blue-500"></i>
                    <h2 className="text-lg font-semibold">Template Creator</h2>
                </div>
                <div className="space-y-2">
                    <button
                        onClick={onSuggestTemplate}
                        disabled={isSuggesting}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-md hover:bg-slate-200 disabled:opacity-50 disabled:cursor-wait"
                    >
                        <i className={`fa-solid ${isSuggesting ? 'fa-spinner fa-spin' : 'fa-lightbulb'}`}></i>
                        Suggest from Title
                    </button>
                    <button
                         onClick={onCreateFromFile}
                         disabled={isSuggesting}
                         className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-md hover:bg-slate-200 disabled:opacity-50 disabled:cursor-wait"
                    >
                       <i className="fa-solid fa-upload"></i>
                        Create from File
                    </button>
                </div>
            </div>

            <div className="flex-grow p-4 overflow-y-auto">
                <div className="flex items-center gap-2 mb-3">
                     <i className="fa-solid fa-puzzle-piece text-slate-500"></i>
                    <h3 className="text-base font-semibold">Template Helper</h3>
                </div>
                <p className="text-sm text-slate-600 mb-3">
                    Click to insert dynamic placeholders into your template. These will be filled in later when a new minute is created.
                </p>
                <div className="flex flex-wrap gap-2">
                    {placeholders.map(p => (
                        <button
                            key={p.value}
                            onClick={() => onInsert(p.value)}
                            disabled={isSuggesting}
                            className="text-xs px-3 py-1 bg-slate-100 text-slate-700 font-mono rounded-md hover:bg-blue-100 hover:text-blue-800 transition-colors disabled:opacity-50"
                        >
                            {p.name}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default TemplateHelper;