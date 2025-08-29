import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage, MinuteDocument, User } from '../types';
import { queryMinutes } from '../services/geminiService';

interface DashboardChatProps {
    allMinutes: MinuteDocument[]; // This is now the pre-filtered list of visible minutes
    users: User[];
    onFilterMinutes: (ids: number[]) => void;
    onResetFilter: () => void;
}

const DashboardChat: React.FC<DashboardChatProps> = ({ allMinutes, users, onFilterMinutes, onResetFilter }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 1, role: 'model', content: "Hello! Ask me anything about your visible minutes."}
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages, isLoading]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
        const userMessage: ChatMessage = { id: Date.now(), role: 'user', content: input };
        setMessages(prev => [...prev, userMessage]);
        setIsLoading(true);
        setInput('');

        // The AI query now only receives minutes the user is allowed to see
        const result = await queryMinutes(input, allMinutes, users);

        if (result.intent === 'filter' && result.documentIds) {
            onFilterMinutes(result.documentIds);
        } else {
            if (result.intent === 'filter' && result.documentIds?.length === 0) {
                 onFilterMinutes([]);
            }
        }

        const modelMessage: ChatMessage = { id: Date.now() + 1, role: 'model', content: result.modelResponse };
        setMessages(prev => [...prev, modelMessage]);
        setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center gap-2">
        <i className="fa-solid fa-robot text-blue-500"></i>
        <h2 className="text-lg font-semibold dark:text-slate-200">AI Minutes Assistant</h2>
      </div>
      <div className="flex-grow p-4 overflow-y-auto space-y-4">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex items-start gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${msg.role === 'user' ? 'bg-blue-500 text-white' : 'bg-slate-200 text-slate-800 dark:bg-slate-600 dark:text-slate-200'}`}>
               <p className="text-sm">{msg.content}</p>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="max-w-xs lg:max-w-md px-4 py-2 rounded-lg bg-slate-200 dark:bg-slate-600 text-slate-800 dark:text-slate-200">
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
        <div className="flex items-center gap-2 mb-2">
            <button onClick={onResetFilter} disabled={isLoading} className="text-xs px-3 py-1 bg-slate-100 text-slate-600 font-medium rounded-md hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600">
                <i className="fa-solid fa-filter-circle-xmark mr-1"></i>
                Reset Filter
            </button>
        </div>
        <form onSubmit={handleSend} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Search across visible minutes..."
            disabled={isLoading}
            className="flex-grow px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700"
          />
          <button
            type="submit"
            disabled={isLoading}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <i className="fa-solid fa-paper-plane h-5 w-5"></i>
          </button>
        </form>
      </div>
    </div>
  );
};

export default DashboardChat;