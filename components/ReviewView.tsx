
import React from 'react';

interface ReviewViewProps {
  content: string;
  onReset: () => void;
}

const ReviewView: React.FC<ReviewViewProps> = ({ content, onReset }) => {
  return (
    <div className="min-h-screen p-4 sm:p-8 flex flex-col items-center">
       <div className="w-full max-w-4xl mb-4 flex justify-between items-center">
         <h1 className="text-2xl font-bold text-white">Meeting Minutes - Review Copy</h1>
         <button
            onClick={onReset}
            className="px-4 py-2 text-sm font-medium text-slate-800 bg-white rounded-md hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 transition-colors"
          >
            Create New
        </button>
       </div>
      <div 
        className="w-full max-w-4xl bg-white rounded-lg shadow-lg p-8 sm:p-12 prose max-w-none"
        dangerouslySetInnerHTML={{ __html: content }}
      >
      </div>
    </div>
  );
};

export default ReviewView;