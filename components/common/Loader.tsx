
import React from 'react';

export const Loader: React.FC<{ message?: string }> = ({ message = 'Generating new question...' }) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-400 mb-4"></div>
      <p className="text-lg text-slate-400">{message}</p>
    </div>
  );
};
