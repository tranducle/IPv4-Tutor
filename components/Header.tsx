import React from 'react';
import { LightBulbIcon } from './common/Icons';

interface HeaderProps {
    onHomeClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onHomeClick }) => {
  return (
    <header className="py-4 px-8 border-b border-slate-700">
      <div className="max-w-5xl mx-auto">
        <button onClick={onHomeClick} className="flex items-center space-x-2 text-2xl font-bold text-slate-100 hover:text-indigo-400 transition-colors">
          <LightBulbIcon className="w-8 h-8 text-indigo-400" />
          <span>IPv4 Virtual Networking Tutor</span>
        </button>
      </div>
    </header>
  );
};