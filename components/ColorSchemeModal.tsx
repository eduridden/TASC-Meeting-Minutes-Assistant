import React, { useState, useEffect } from 'react';
import { School, ColorScheme } from '../types';
import { detectColorSchemeFromImage } from '../services/geminiService';

interface ColorSchemeModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (scheme: ColorScheme) => void;
    school: Omit<School, 'id'>;
    currentScheme: ColorScheme | null;
}

const DEFAULTS = {
    h1: '#2a4879',
    h2: '#5a80b8',
    h3: '#000000',
    p: '#000000',
};

const ColorSchemeModal: React.FC<ColorSchemeModalProps> = ({ isOpen, onClose, onSave, school, currentScheme }) => {
    const [colors, setColors] = useState<ColorScheme>(currentScheme || DEFAULTS);
    const [isDetecting, setIsDetecting] = useState(false);

    useEffect(() => {
        setColors(currentScheme || DEFAULTS);
    }, [currentScheme, isOpen]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setColors(prev => ({ ...prev, [name]: value }));
    };

    const handleDetect = async () => {
        if (!school.crestUrl) return;
        setIsDetecting(true);
        try {
            const detectedScheme = await detectColorSchemeFromImage(school.crestUrl);
            if (detectedScheme) {
                setColors(detectedScheme);
            } else {
                alert('Could not automatically detect colors. You can set them manually.');
            }
        } catch (error) {
            console.error(error);
            alert('An error occurred while detecting colors.');
        } finally {
            setIsDetecting(false);
        }
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(colors);
    };

    if (!isOpen) return null;

    const ColorInput: React.FC<{ label: string; name: keyof ColorScheme; value: string; }> = ({ label, name, value }) => (
        <div className="flex items-center justify-between">
            <label htmlFor={name} className="text-sm font-medium text-slate-700 dark:text-slate-300">{label}</label>
            <div className="flex items-center gap-2 border border-slate-300 dark:border-slate-600 rounded-md px-2 bg-white dark:bg-slate-700">
                <input
                    type="color"
                    id={name}
                    name={name}
                    value={value}
                    onChange={handleChange}
                    className="w-6 h-6 border-none cursor-pointer bg-transparent"
                    style={{ backgroundColor: 'transparent' }}
                />
                <input 
                    type="text"
                    value={value.toUpperCase()}
                    onChange={handleChange}
                    name={name}
                    className="w-20 p-1 text-sm font-mono focus:outline-none bg-transparent"
                />
            </div>
        </div>
    );

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4">
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-md relative">
                <form onSubmit={handleSubmit}>
                    <div className="p-8">
                        <button type="button" onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                            <i className="fa-solid fa-times text-xl"></i>
                        </button>
                        <h2 className="text-2xl font-bold mb-1 text-slate-800 dark:text-slate-100">Document Color Scheme</h2>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Set brand colors for all documents from this school.</p>
                        
                        <div className="space-y-4">
                            <ColorInput label="Heading 1 (H1)" name="h1" value={colors.h1} />
                            <ColorInput label="Heading 2 (H2)" name="h2" value={colors.h2} />
                            <ColorInput label="Heading 3 (H3)" name="h3" value={colors.h3} />
                            <ColorInput label="Paragraph Text" name="p" value={colors.p} />
                        </div>
                        
                        {school.crestUrl && (
                            <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-700">
                                <button
                                    type="button"
                                    onClick={handleDetect}
                                    disabled={isDetecting}
                                    className="w-full justify-center inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md hover:bg-slate-200 dark:hover:bg-slate-600 disabled:opacity-50"
                                >
                                    {isDetecting ? (
                                        <><i className="fa-solid fa-spinner fa-spin"></i> Detecting...</>
                                    ) : (
                                        <><i className="fa-solid fa-wand-magic-sparkles"></i> Detect from Crest</>
                                    )}
                                </button>
                            </div>
                        )}
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-900/50 px-8 py-4 flex justify-end gap-4 rounded-b-lg">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 dark:bg-slate-700 dark:text-slate-200 dark:border-slate-600 dark:hover:bg-slate-600">Cancel</button>
                        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">Save Scheme</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ColorSchemeModal;