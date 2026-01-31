
import React from 'react';
import { AppView } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  currentView: AppView;
  onNavigate: (view: AppView) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, currentView, onNavigate }) => {
  const handleNav = (e: React.MouseEvent, view: AppView) => {
    e.preventDefault();
    e.stopPropagation();
    onNavigate(view);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="bg-emerald-700 text-white shadow-lg sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <button 
            type="button"
            onClick={(e) => handleNav(e, 'home')}
            className="flex items-center space-x-2 hover:opacity-80 transition-opacity"
          >
            <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="#d9f99d" />
              <path d="M12 2C12 2 15 7 15 12C15 17 12 22 12 22" stroke="currentColor" strokeWidth="2" />
              <path d="M12 2C12 2 9 7 9 12C9 17 12 22 12 22" stroke="currentColor" strokeWidth="2" />
              <path d="M2 12H22" stroke="currentColor" strokeWidth="2" />
            </svg>
            <h1 className="text-2xl font-bold tracking-tight">AceAnalysis</h1>
          </button>
          <nav className="hidden md:flex space-x-2 text-sm font-medium">
            <button 
              type="button"
              onClick={(e) => handleNav(e, 'home')}
              className={`px-4 py-2 rounded-lg transition-colors ${currentView === 'home' ? 'bg-emerald-800 shadow-inner' : 'hover:bg-emerald-600'}`}
            >
              Dashboard
            </button>
            <button 
              type="button"
              onClick={(e) => handleNav(e, 'sessions')}
              className={`px-4 py-2 rounded-lg transition-colors ${currentView === 'sessions' ? 'bg-emerald-800 shadow-inner' : 'hover:bg-emerald-600'}`}
            >
              My Sessions
            </button>
            <button 
              type="button"
              onClick={(e) => handleNav(e, 'drills')}
              className={`px-4 py-2 rounded-lg transition-colors ${currentView === 'drills' ? 'bg-emerald-800 shadow-inner' : 'hover:bg-emerald-600'}`}
            >
              Pro Drills
            </button>
          </nav>
        </div>
      </header>
      <main className="flex-grow container mx-auto px-4 py-8">
        {children}
      </main>
      <footer className="bg-slate-900 text-slate-400 py-6 text-center text-sm">
        <p>&copy; 2024 AceAnalysis AI. Precision Coaching for Every Player.</p>
      </footer>
    </div>
  );
};
