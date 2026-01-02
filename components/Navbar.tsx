
import React from 'react';
import { Language, UserRole } from '../types';
import { Globe, LogOut, LayoutDashboard } from 'lucide-react';

interface NavbarProps {
  currentLang: Language;
  onLangChange: (lang: Language) => void;
  role: UserRole;
  onLogout: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ currentLang, onLangChange, role, onLogout }) => {
  const languages: Language[] = ['EN', 'HI', 'TE'];

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
      <div className="flex items-center gap-3">
        <div className="bg-civicBlue text-white p-2 rounded-lg font-bold">FX</div>
        <span className="text-xl font-bold text-civicBlue tracking-tight hidden sm:inline">FIXORA</span>
        <span className="bg-slate-100 text-[10px] px-2 py-0.5 rounded-full text-slate-600 font-bold uppercase ml-2">
          {role}
        </span>
      </div>

      <div className="flex items-center gap-4">
        {/* Language Switcher */}
        <div className="flex items-center bg-gray-50 border border-gray-200 rounded-full p-1">
          {languages.map(l => (
            <button
              key={l}
              onClick={() => onLangChange(l)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${currentLang === l ? 'bg-civicBlue text-white shadow-md' : 'text-gray-500 hover:text-civicBlue'}`}
            >
              {l}
            </button>
          ))}
        </div>

        <button 
          onClick={onLogout}
          className="p-2 text-gray-500 hover:text-red-600 transition-colors"
          title="Logout"
        >
          <LogOut size={20} />
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
