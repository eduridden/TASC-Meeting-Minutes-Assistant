import React from 'react';

interface SuggestionConfirmationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onReplace: () => void;
    onUpdate: () => void;
}

const SuggestionConfirmationModal: React.FC<SuggestionConfirmationModalProps> = ({ isOpen, onClose, onReplace, onUpdate }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
                <div className="text-center">
                    <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-blue-100">
                        <i className="fa-solid fa-wand-magic-sparkles h-6 w-6 text-blue-600"></i>
                    </div>
                    <h3 className="mt-4 text-lg leading-6 font-medium text-gray-900">
                        Replace or Update Content?
                    </h3>
                    <div className="mt-2 px-2 py-3">
                        <p className="text-sm text-gray-500">
                            You already have content in the editor. How would you like the AI to proceed?
                        </p>
                    </div>
                    <div className="mt-5 flex flex-col sm:flex-row-reverse gap-3">
                         <button
                            type="button"
                            className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 sm:w-auto sm:text-sm"
                            onClick={onReplace}
                        >
                            Replace
                        </button>
                        <button
                            type="button"
                            className="w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 sm:w-auto sm:text-sm"
                            onClick={onUpdate}
                        >
                            Update Existing
                        </button>
                    </div>
                     <div className="mt-4">
                         <button
                            type="button"
                            className="text-sm text-slate-500 hover:underline"
                            onClick={onClose}
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SuggestionConfirmationModal;
