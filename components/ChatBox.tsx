import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage } from '../types';

interface ChatBoxProps {
  messages: ChatMessage[];
  onSendMessage: (message: string) => void;
  isLoading: boolean;
  onGenerateSummary: () => void;
  onExtractActionItems: () => void;
  onCreateAudioSummary: () => void;
}

const ChatBox: React.FC<ChatBoxProps> = ({ messages, onSendMessage, isLoading, onGenerateSummary, onExtractActionItems, onCreateAudioSummary }) => {
  const [input, setInput] = useState('');
  const [copiedMessageId, setCopiedMessageId] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages, isLoading]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input);
      setInput('');
    }
  };

  const handleCopy = (content: string, messageId: number) => {
    // The content from the service can be HTML, so we convert it to plain text for the clipboard.
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = content;
    const plainText = tempDiv.textContent || tempDiv.innerText || "";

    navigator.clipboard.writeText(plainText).then(() => {
        setCopiedMessageId(messageId);
        setTimeout(() => setCopiedMessageId(null), 2000); // Reset icon after 2 seconds
    });
  };

  const renderMessageContent = (msg: ChatMessage) => {
    if (msg.type === 'audio_summary') {
        return (
            <div className="p-2 space-y-3">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200">Here is your audio summary:</p>
                <audio controls src={msg.content} className="w-full">
                    Your browser does not support the audio element.
                </audio>
                <a 
                    href={msg.content} 
                    download={`meeting-summary-${new Date().toISOString()}.mp3`}
                    className="inline-flex items-center gap-2 w-full justify-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700"
                >
                    <i className="fa-solid fa-download"></i>
                    Download MP3
                </a>
            </div>
        );
    }
    // Add dark mode styles to prose
    return <div className="text-sm prose-sm max-w-none prose-p:my-1 prose-ul:my-1 dark:prose-invert" dangerouslySetInnerHTML={{ __html: msg.content }} />
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center gap-2">
        <i className="fa-solid fa-sparkles text-blue-500"></i>
        <h2 className="text-lg font-semibold dark:text-slate-200">Chat Assistant</h2>
      </div>
      <div className="flex-grow p-4 overflow-y-auto space-y-4">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex group items-start gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${msg.role === 'user' ? 'bg-blue-500 text-white' : 'bg-slate-200 text-slate-800 dark:bg-slate-600 dark:text-slate-200'}`}>
               {renderMessageContent(msg)}
            </div>
             {(msg.type === 'summary' || msg.type === 'action_items') && (
                <button
                  onClick={() => handleCopy(msg.content, msg.id)}
                  className="p-1.5 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-full text-slate-500 dark:text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100 self-center"
                  title="Copy to clipboard"
                >
                  {copiedMessageId === msg.id ? (
                     <i className="fa-solid fa-check h-4 w-4 text-green-500"></i>
                  ) : (
                     <i className="fa-solid fa-copy h-4 w-4"></i>
                  )}
                </button>
              )}
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="max-w-xs lg:max-w-md px-4 py-2 rounded-lg bg-slate-200 dark:bg-slate-600 text-slate-800">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-slate-400 dark:bg-slate-400 rounded-full animate-pulse"></div>
                <div className="w-2 h-2 bg-slate-400 dark:bg-slate-400 rounded-full animate-pulse [animation-delay:0.2s]"></div>
                <div className="w-2 h-2 bg-slate-400 dark:bg-slate-400 rounded-full animate-pulse [animation-delay:0.4s]"></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="p-4 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
        <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Suggested Actions:</span>
            <button onClick={onGenerateSummary} disabled={isLoading} className="text-xs px-3 py-1 bg-slate-100 text-slate-600 font-medium rounded-md hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600 disabled:bg-slate-50 dark:disabled:bg-slate-700/50 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors">
                Generate Summary
            </button>
            <button onClick={onExtractActionItems} disabled={isLoading} className="text-xs px-3 py-1 bg-slate-100 text-slate-600 font-medium rounded-md hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600 disabled:bg-slate-50 dark:disabled:bg-slate-700/50 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors">
                Extract Action Items
            </button>
            <button onClick={onCreateAudioSummary} disabled={isLoading} className="text-xs px-3 py-1 bg-slate-100 text-slate-600 font-medium rounded-md hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600 disabled:bg-slate-50 dark:disabled:bg-slate-700/50 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors">
                Create audio
            </button>
        </div>
        <form onSubmit={handleSend} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question or request a change..."
            disabled={isLoading}
            className="flex-grow px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100 dark:disabled:bg-slate-700/50 bg-white dark:bg-slate-700"
          />
          <button
            type="submit"
            disabled={isLoading}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-300 dark:disabled:bg-blue-800"
          >
            <i className="fa-solid fa-comment-dots h-5 w-5"></i>
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatBox;