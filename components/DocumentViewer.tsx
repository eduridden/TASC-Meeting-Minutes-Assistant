
import React, { useRef, useEffect } from 'react';

interface DocumentViewerProps {
  content: string;
  onContentChange: (newContent: string) => void;
  isReadOnly: boolean;
}

const DocumentViewer: React.FC<DocumentViewerProps> = ({ content, onContentChange, isReadOnly }) => {
  const editorRef = useRef<HTMLDivElement>(null);

  // Effect to update the editor's content when the 'content' prop changes
  // from an external source (like changing revisions).
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== content) {
      editorRef.current.innerHTML = content;
    }
  }, [content]);

  // Handler for when the user types or pastes content into the editor.
  const handleInput = () => {
    if (editorRef.current && !isReadOnly) {
      onContentChange(editorRef.current.innerHTML);
    }
  };

  return (
    <div
      id="document-viewer"
      className={`p-8 prose max-w-none h-full focus:outline-none ${isReadOnly ? 'cursor-default' : 'cursor-text'}`}
      contentEditable={!isReadOnly}
      onInput={handleInput}
      ref={editorRef}
      suppressContentEditableWarning={true} // Required for contentEditable divs in React
    />
  );
};

export default DocumentViewer;