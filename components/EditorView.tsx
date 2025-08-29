import React, { useState, useEffect, useCallback } from 'react';
import Header from './Header';
import DocumentViewer from './DocumentViewer';
import ChatBox from './ChatBox';
import FormattingToolbar from './FormattingToolbar';
import { ChatMessage, Revision, EditorViewMode, PendingChange, User, MinuteDocument, School } from '../types';
import { formatInitialMinutes, processChatInteraction, generateExecutiveSummary, extractActionItems, suggestMinuteName, generateAudioSummary } from '../services/geminiService';
import UnsavedChangesModal from './UnsavedChangesModal';

declare var jspdf: any;
declare var html2canvas: any;
declare var saveAs: any;
declare var htmlDocx: any;

type NewMinuteData = {
  originalContent: string;
  templateContent: string;
  meetingType: string;
  schoolId: number;
}

interface EditorViewProps {
  user: User;
  users: User[];
  schools: School[];
  onLogout: () => void;
  onNavigateToAdmin: () => void;
  onBackToDashboard: () => void;
  onSave: (minuteData: { name: string; originalContent: string; editedContent: string; id?: number; meetingType: string; schoolId: number; }) => void;
  existingMinute: MinuteDocument | null;
  newMinuteData: NewMinuteData | null;
  startInEditMode: boolean;
  onOpenProfileModal: () => void;
  pendingApprovalsCount: number;
}

const EditorView: React.FC<EditorViewProps> = ({ 
    user, 
    users,
    schools,
    onLogout, 
    onNavigateToAdmin,
    onBackToDashboard,
    onSave,
    existingMinute,
    newMinuteData,
    startInEditMode,
    onOpenProfileModal,
    pendingApprovalsCount,
}) => {
  const [documentContent, setDocumentContent] = useState<string>('');
  const [rawContent, setRawContent] = useState<string>('');
  const [meetingType, setMeetingType] = useState<string>('');
  const [schoolId, setSchoolId] = useState<number | null>(null);
  const [revisions, setRevisions] = useState<Revision[]>([]);
  const [currentRevisionId, setCurrentRevisionId] = useState<number>(0);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isInitializing, setIsInitializing] = useState<boolean>(true);
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);
  const [notification, setNotification] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<EditorViewMode>('editor');
  const [pendingChange, setPendingChange] = useState<PendingChange | null>(null);
  const [isReadOnly, setIsReadOnly] = useState(true);
  const [isDirty, setIsDirty] = useState(false);
  const [isUnsavedModalOpen, setIsUnsavedModalOpen] = useState(false);
  const [styleOverrides, setStyleOverrides] = useState<string>('');

  useEffect(() => {
    // Determine the school associated with the document
    const documentSchoolId = newMinuteData?.schoolId ?? existingMinute?.schoolId;
    const school = schools.find(s => s.id === documentSchoolId);
    const colorScheme = school?.colorScheme;

    if (colorScheme) {
        const styles = `
            #document-viewer h1 { color: ${colorScheme.h1} !important; }
            #document-viewer h2 { color: ${colorScheme.h2} !important; }
            #document-viewer h3 { color: ${colorScheme.h3} !important; }
            #document-viewer p, #document-viewer div, #document-viewer li { color: ${colorScheme.p} !important; }
        `;
        setStyleOverrides(styles);
    } else {
        setStyleOverrides(''); // Reset if no scheme
    }

    const processInitialFile = async (data: NewMinuteData) => {
        setIsInitializing(true);
        const result = await formatInitialMinutes(data.originalContent, data.templateContent); 
        const htmlContent = result.formattedDocument;
        const initialRevision: Revision = { id: 1, content: htmlContent };

        setRawContent(data.originalContent);
        setMeetingType(data.meetingType);
        setSchoolId(data.schoolId);
        setDocumentContent(htmlContent);
        setRevisions([initialRevision]);
        setCurrentRevisionId(1);
        setChatHistory([{ id: Date.now(), role: 'model', content: result.modelResponse }]);
        setIsInitializing(false);
        setIsDirty(true); // A new, unsaved document is always dirty
    };
    
    if (existingMinute) {
        setRawContent(existingMinute.originalContent);
        setMeetingType(existingMinute.meetingType);
        setSchoolId(existingMinute.schoolId);
        setDocumentContent(existingMinute.editedContent);
        const initialRevision: Revision = { id: 1, content: existingMinute.editedContent };
        setRevisions([initialRevision]);
        setCurrentRevisionId(1);
        setChatHistory([{id: Date.now(), role: 'model', content: "This document is loaded and ready for review. Click 'Edit' to make changes."}]);
        setIsReadOnly(!startInEditMode);
        setIsInitializing(false);
        setIsDirty(false);
    } else if(newMinuteData) {
        setIsReadOnly(false);
        processInitialFile(newMinuteData);
    }
  }, [existingMinute, newMinuteData, startInEditMode, schools, users]);
  
  // Effect to inject dynamic styles into the document head
  useEffect(() => {
    const styleElement = document.createElement('style');
    styleElement.id = 'document-style-overrides';
    styleElement.innerHTML = styleOverrides;
    document.head.appendChild(styleElement);

    return () => {
        const existingStyleElement = document.getElementById('document-style-overrides');
        if (existingStyleElement) {
            document.head.removeChild(existingStyleElement);
        }
    };
  }, [styleOverrides]);

  const showNotification = (message: string) => {
    setNotification(message);
    setTimeout(() => {
        setNotification(null);
    }, 3000);
  }

  const handleSendMessage = async (message: string) => {
    if (!message.trim()) return;

    const userMessage: ChatMessage = { id: Date.now(), role: 'user', content: message };
    setChatHistory(prev => [...prev, userMessage]);
    setIsChatLoading(true);

    if (pendingChange) {
        const userConfirmation = /^(yes|ok|proceed|do it|yep|sure|confirm)/i.test(message);

        if (userConfirmation) {
            const newContent = pendingChange.proposedDocument;
            const newRevisionId = revisions.length + 1;
            const newRevision: Revision = { id: newRevisionId, content: newContent };

            setDocumentContent(newContent);
            setRevisions([...revisions, newRevision]);
            setCurrentRevisionId(newRevisionId);
            setIsDirty(true);
            setChatHistory(prev => [...prev, { id: Date.now() + 1, role: 'model', content: "Done. I've applied the changes." }]);
        } else {
            setChatHistory(prev => [...prev, { id: Date.now() + 1, role: 'model', content: "OK, I've cancelled that change." }]);
        }
        setPendingChange(null);
    } else {
        const result = await processChatInteraction(documentContent, message);
        
        if (isReadOnly && result.intent === 'edit') {
             setChatHistory(prev => [...prev, { id: Date.now() + 1, role: 'model', content: "This document is in read-only mode. Please click the 'Edit' button above before requesting changes." }]);
        } else {
            setChatHistory(prev => [...prev, { id: Date.now() + 1, role: 'model', content: result.modelResponse }]);

            if (result.intent === 'edit' && result.proposedDocument) {
                setPendingChange({ proposedDocument: result.proposedDocument });
            }
        }
    }
    setIsChatLoading(false);
  };
  
  const handleGenerateSummary = async () => {
    setIsChatLoading(true);
    setChatHistory(prev => [...prev, { id: Date.now(), role: 'user', content: "Please generate an executive summary."}]);
    
    const summary = await generateExecutiveSummary(documentContent);
    
    setChatHistory(prev => [...prev, { id: Date.now() + 1, role: 'model', content: summary, type: 'summary' }]);
    setIsChatLoading(false);
  };
  
  const handleExtractActionItems = async () => {
    setIsChatLoading(true);
    setChatHistory(prev => [...prev, { id: Date.now(), role: 'user', content: "Please extract the action items and key decisions."}]);
    
    const actionItems = await extractActionItems(documentContent);
    
    setChatHistory(prev => [...prev, { id: Date.now() + 1, role: 'model', content: actionItems, type: 'action_items' }]);
    setIsChatLoading(false);
  };

  const handleCreateAudioSummary = async () => {
    setIsChatLoading(true);
    setChatHistory(prev => [...prev, { id: Date.now(), role: 'user', content: "Please create an audio summary."}]);
    
    try {
        const { audioDataUrl } = await generateAudioSummary(documentContent);
        setChatHistory(prev => [...prev, { id: Date.now() + 1, role: 'model', content: audioDataUrl, type: 'audio_summary' }]);
    } catch (error) {
        console.error(error);
        setChatHistory(prev => [...prev, { id: Date.now() + 1, role: 'model', content: "Sorry, I couldn't generate the audio summary at this time." }]);
    }
    
    setIsChatLoading(false);
  };

  const handleRevisionChange = (revisionId: number) => {
    const selectedRevision = revisions.find(r => r.id === revisionId);
    if (selectedRevision) {
      setCurrentRevisionId(selectedRevision.id);
      setDocumentContent(selectedRevision.content);
      setIsDirty(true);
    }
  };
  
  const handleDocumentChange = (newContent: string) => {
    setDocumentContent(newContent);
    setRevisions(prevRevisions => 
        prevRevisions.map(rev => 
            rev.id === currentRevisionId ? { ...rev, content: newContent } : rev
        )
    );
    setIsDirty(true);
  };

  const handleSave = async () => {
    if (schoolId === null) {
        alert("Cannot save: document is not associated with a school.");
        return;
    }
    let docName = existingMinute?.name;
    if (!existingMinute) {
        const suggestedName = await suggestMinuteName(documentContent);
        docName = window.prompt("Please enter a name for this minute document:", suggestedName);
        if (!docName) {
            return;
        }
    } else if (!docName) { // Failsafe for existing but nameless doc
        docName = "Untitled Minute";
    }

    onSave({
        id: existingMinute?.id,
        name: docName,
        originalContent: rawContent,
        editedContent: documentContent,
        meetingType: meetingType,
        schoolId: schoolId,
    });
    setIsDirty(false);
    showNotification(`Minute "${docName}" saved!`);
  };

  const handleAttemptExit = () => {
      if (isDirty) {
          setIsUnsavedModalOpen(true);
      } else {
          onBackToDashboard();
      }
  };

  const handleSaveAndExit = async () => {
    setIsUnsavedModalOpen(false); // Close modal immediately
    await handleSave();
    onBackToDashboard();
  };

  const handleDiscardAndExit = () => {
    setIsUnsavedModalOpen(false);
    onBackToDashboard();
  };

  const getStyledContent = useCallback((content: string) => {
    // Prepend the CSS styles to the HTML content for consistent branding
    return `<style>${styleOverrides}</style>${content}`;
  }, [styleOverrides]);

  const generateReviewLink = () => {
    const styledContent = getStyledContent(documentContent);
    const base64Content = btoa(styledContent);
    const urlSafeContent = base64Content.replace(/\+/g, '-').replace(/\//g, '_');
    return `${window.location.origin}${window.location.pathname}#review=${urlSafeContent}`;
  };
  
  const handleGetReviewLink = () => {
    const link = generateReviewLink();
    navigator.clipboard.writeText(link).then(() => {
       showNotification("Link copied to clipboard!");
    }, (err) => {
       console.error('Could not copy text: ', err);
       showNotification("Failed to copy link.");
    });
  };
  
  const handleShareViaEmail = () => {
     const link = generateReviewLink();
     const subject = encodeURIComponent("Meeting Minutes for Review");
     const body = encodeURIComponent(
        `Hello team,\n\nPlease find the minutes from our recent meeting available for your review at the link below:\n\n${link}\n\nBest regards,`
     );
     window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  const handleDownloadPdf = () => {
    const docElement = document.getElementById('document-viewer');
    if (docElement && typeof html2canvas !== 'undefined' && typeof jspdf !== 'undefined') {
        html2canvas(docElement, { scale: 2 }).then((canvas) => {
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jspdf.jsPDF({
                orientation: 'portrait',
                unit: 'pt',
                format: 'a4'
            });
            const imgProps = pdf.getImageProperties(imgData);
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save(`${existingMinute?.name || 'meeting-minutes'}.pdf`);
        });
    }
  };

  const handleDownloadDocx = useCallback(() => {
    if (typeof saveAs === 'undefined' || typeof htmlDocx === 'undefined') {
      showNotification("Could not load required libraries for DOCX export.");
      return;
    }
    const content = document.getElementById('document-viewer')?.innerHTML;
    if (content) {
      const systemStyles = `
        body { font-family: Verdana, sans-serif; font-size: 10pt; color: #000000; }
        h1 { font-size: 12pt; font-weight: bold; color: #2a4879; }
        h2 { font-size: 12pt; font-weight: bold; color: #5a80b8; }
        h3 { font-size: 11pt; font-weight: bold; color: #000000; }
      `;
      const source = `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>${systemStyles} ${styleOverrides}</style></head><body>${content}</body></html>`;
      const fileBuffer = htmlDocx.asBlob(source);
      saveAs(fileBuffer, `${existingMinute?.name || 'meeting-minutes'}.docx`);
    }
  }, [existingMinute, styleOverrides]);

  const handleDownloadTxt = useCallback(() => {
    if (typeof saveAs === 'undefined') {
      showNotification("Could not load required libraries for TXT export.");
      return;
    }
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = documentContent;
    const textContent = tempDiv.textContent || tempDiv.innerText || "";
    const cleanedText = textContent.replace(/\n\s*\n/g, '\n\n');
    const blob = new Blob([cleanedText], { type: 'text/plain;charset=utf-8' });
    saveAs(blob, `${existingMinute?.name || 'meeting-minutes'}.txt`);
  }, [documentContent, existingMinute]);

  return (
    <div className="h-screen p-4 sm:p-6">
      <div className="w-full h-full max-w-7xl mx-auto bg-white dark:bg-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden relative">
        {isInitializing && (
          <div className="absolute inset-0 bg-white dark:bg-slate-800 bg-opacity-90 dark:bg-opacity-90 backdrop-blur-sm flex flex-col items-center justify-center z-50">
            <i className="fa-solid fa-spinner fa-spin text-4xl text-blue-600 dark:text-blue-400"></i>
            <p className="text-lg font-semibold text-slate-700 dark:text-slate-200 mt-4 animate-pulse">Processing notes...</p>
          </div>
        )}
        <Header 
          revisions={revisions}
          currentRevisionId={currentRevisionId}
          onRevisionChange={handleRevisionChange}
          onDownloadPdf={handleDownloadPdf}
          onDownloadDocx={handleDownloadDocx}
          onDownloadTxt={handleDownloadTxt}
          onAttemptExit={handleAttemptExit}
          onSave={handleSave}
          onGetReviewLink={handleGetReviewLink}
          onShareViaEmail={handleShareViaEmail}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          user={user}
          onLogout={onLogout}
          onNavigateToAdmin={onNavigateToAdmin}
          isReadOnly={isReadOnly}
          onToggleEdit={() => setIsReadOnly(false)}
          onOpenProfileModal={onOpenProfileModal}
          pendingApprovalsCount={pendingApprovalsCount}
        />
        <main className="flex-grow grid grid-cols-1 md:grid-cols-3 gap-px overflow-hidden bg-slate-200 dark:bg-slate-700">
          <div className="md:col-span-2 flex flex-col bg-white dark:bg-slate-800 overflow-hidden">
             {viewMode === 'editor' ? (
                <>
                    {!isReadOnly && <FormattingToolbar />}
                    <div className="flex-grow overflow-y-auto">
                      <DocumentViewer 
                        content={documentContent} 
                        onContentChange={handleDocumentChange}
                        isReadOnly={isReadOnly}
                      />
                    </div>
                </>
             ) : (
                <div className="flex-grow overflow-y-auto p-8">
                    <pre className="whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-300 font-sans">{rawContent}</pre>
                </div>
             )}
          </div>
          <div className="md:col-span-1 flex flex-col bg-white dark:bg-slate-800 overflow-y-auto">
             <ChatBox 
                messages={chatHistory} 
                onSendMessage={handleSendMessage} 
                isLoading={isChatLoading} 
                onGenerateSummary={handleGenerateSummary}
                onExtractActionItems={handleExtractActionItems}
                onCreateAudioSummary={handleCreateAudioSummary}
             />
          </div>
        </main>

        {notification && (
            <div className="absolute bottom-6 right-6 bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-800 text-sm font-medium px-4 py-2 rounded-lg shadow-lg">
                {notification}
            </div>
        )}
        <UnsavedChangesModal 
            isOpen={isUnsavedModalOpen}
            onClose={() => setIsUnsavedModalOpen(false)}
            onSave={handleSaveAndExit}
            onDiscard={handleDiscardAndExit}
        />
      </div>
    </div>
  );
};

export default EditorView;