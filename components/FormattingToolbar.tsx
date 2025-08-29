import React from 'react';

// A reusable button component for the toolbar
const ToolbarButton: React.FC<{ onAction: () => void; children: React.ReactNode; title: string }> = ({ onAction, children, title }) => (
  <button
    type="button"
    title={title}
    onMouseDown={(e) => {
      e.preventDefault(); // Prevent editor from losing focus
      onAction();
    }}
    className="p-2 rounded-md hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-300 w-9 h-9 flex items-center justify-center"
  >
    {children}
  </button>
);

const FormattingToolbar: React.FC = () => {
  const applyFormat = (command: string, value: string | null = null) => {
    document.execCommand(command, false, value);
  };

  return (
    <div className="flex items-center gap-1 p-2 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 sticky top-0 z-10 flex-wrap">
      <select
        onChange={(e) => applyFormat('formatBlock', e.target.value)}
        onMouseDown={(e) => e.preventDefault()}
        className="block pl-3 pr-8 py-2 text-base border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
        defaultValue="<div>"
      >
        <option value="<h1>">Heading 1</option>
        <option value="<h2>">Heading 2</option>
        <option value="<h3>">Heading 3</option>
        <option value="<h4>">Heading 4</option>
        <option value="<div>">Paragraph</option>
      </select>

      <div className="w-px h-6 bg-slate-300 dark:bg-slate-600 mx-2"></div>

      <ToolbarButton onAction={() => applyFormat('bold')} title="Bold">
        <i className="fa-solid fa-bold"></i>
      </ToolbarButton>
      <ToolbarButton onAction={() => applyFormat('italic')} title="Italic">
        <i className="fa-solid fa-italic"></i>
      </ToolbarButton>
      <ToolbarButton onAction={() => applyFormat('underline')} title="Underline">
        <i className="fa-solid fa-underline"></i>
      </ToolbarButton>
      <ToolbarButton onAction={() => applyFormat('strikeThrough')} title="Strikethrough">
        <i className="fa-solid fa-strikethrough"></i>
      </ToolbarButton>

      <div className="w-px h-6 bg-slate-300 dark:bg-slate-600 mx-2"></div>

      <ToolbarButton onAction={() => applyFormat('insertUnorderedList')} title="Bulleted List">
        <i className="fa-solid fa-list-ul"></i>
      </ToolbarButton>
      <ToolbarButton onAction={() => applyFormat('insertOrderedList')} title="Numbered List">
        <i className="fa-solid fa-list-ol"></i>
      </ToolbarButton>
      
      <div className="w-px h-6 bg-slate-300 dark:bg-slate-600 mx-2"></div>

      <ToolbarButton onAction={() => applyFormat('outdent')} title="Decrease Indent">
         <i className="fa-solid fa-outdent"></i>
      </ToolbarButton>
      <ToolbarButton onAction={() => applyFormat('indent')} title="Increase Indent">
        <i className="fa-solid fa-indent"></i>
      </ToolbarButton>
    </div>
  );
};

export default FormattingToolbar;