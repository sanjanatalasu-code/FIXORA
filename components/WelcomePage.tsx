
import React, { useEffect, useState } from 'react';
import { UserRole, Language } from '../types';
import { TRANSLATIONS } from '../constants';
import { ShieldCheck, UserCircle2, CheckCircle2 } from 'lucide-react';

interface WelcomePageProps {
  onSelectRole: (role: UserRole) => void;
  lang: Language;
}

const WelcomePage: React.FC<WelcomePageProps> = ({ onSelectRole, lang }) => {
  const [splashVisible, setSplashVisible] = useState(true);
  const [contentVisible, setContentVisible] = useState(false);
  const t = TRANSLATIONS[lang];
  const logoText = "FIXORA";

  useEffect(() => {
    // Initial Splash duration
    const splashTimer = setTimeout(() => {
      setSplashVisible(false);
      // Slight delay to trigger content fade-in after splash starts fading out
      setTimeout(() => setContentVisible(true), 300);
    }, 2500);

    return () => clearTimeout(splashTimer);
  }, []);

  return (
    <div className="min-h-screen bg-heroDepth relative overflow-hidden flex flex-col items-center justify-center">
      
      {/* --- SPLASH SCREEN LAYER --- */}
      {splashVisible && (
        <div className={`absolute inset-0 z-50 flex flex-col items-center justify-center transition-all duration-1000 ${splashVisible ? 'opacity-100' : 'opacity-0 scale-110 pointer-events-none'}`}>
          <div className="relative mb-8 animate-bounce-slow">
            {/* Simple Fixora Logo: Shield + Checkmark */}
            <div className="w-24 h-24 md:w-32 md:h-32 bg-accentBlue rounded-3xl rotate-12 flex items-center justify-center shadow-[0_0_50px_rgba(30,144,255,0.4)] transition-all">
              <div className="bg-heroDepth w-[90%] h-[90%] rounded-2xl -rotate-12 flex items-center justify-center">
                <CheckCircle2 className="text-accentBlue w-12 h-12 md:w-16 md:h-16 animate-pulse" />
              </div>
            </div>
          </div>
          
          <h1 className="text-6xl md:text-8xl font-black text-white tracking-tighter animate-glow select-none">
            {logoText.split('').map((letter, idx) => (
              <span 
                key={idx} 
                className="stagger-letter inline-block"
                style={{ animationDelay: `${idx * 150}ms` }}
              >
                {letter}
              </span>
            ))}
          </h1>
          <div className="mt-4 h-1 w-24 bg-accentBlue/30 rounded-full overflow-hidden">
            <div className="h-full bg-accentBlue animate-progress-loading"></div>
          </div>
        </div>
      )}

      {/* --- MAIN CONTENT LAYER (Revealed after Splash) --- */}
      <div className={`flex flex-col items-center justify-center w-full transition-all duration-1000 px-4 ${contentVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-10 scale-95 pointer-events-none'}`}>
        
        {/* Branding Header */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-4 mb-4">
             <div className="w-12 h-12 bg-accentBlue rounded-xl flex items-center justify-center shadow-lg">
                <CheckCircle2 className="text-white w-7 h-7" />
             </div>
             <h1 className="text-5xl font-black text-white tracking-tighter uppercase">{logoText}</h1>
          </div>
          <p className="text-xl md:text-2xl text-accentBlue/80 font-light tracking-wide max-w-lg mx-auto leading-relaxed">
            {t.tagline}
          </p>
        </div>

        {/* Entry Selection Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl w-full">
          {/* Citizen Portal Entry */}
          <button 
            onClick={() => onSelectRole(UserRole.CITIZEN)}
            className="group relative flex flex-col items-center p-12 bg-white/5 backdrop-blur-xl border border-white/10 rounded-[3rem] shadow-2xl hover:bg-white/[0.08] hover:border-accentBlue/30 hover:scale-[1.03] transition-all duration-500 text-white text-center"
          >
            <div className="w-20 h-20 bg-accentBlue/20 rounded-3xl flex items-center justify-center mb-8 group-hover:bg-accentBlue group-hover:text-white transition-all duration-500 shadow-inner">
              <UserCircle2 size={40} />
            </div>
            <h2 className="text-3xl font-black mb-3">{t.citizenEntry}</h2>
            <p className="text-slate-400 text-lg leading-relaxed">Contribute to city welfare by reporting issues and validating work.</p>
            <div className="mt-10 text-accentBlue font-black text-sm uppercase tracking-widest flex items-center gap-2 group-hover:gap-4 transition-all">
              Launch Portal <span>&rarr;</span>
            </div>
            {/* Visual Decoration */}
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
               <UserCircle2 size={120} />
            </div>
          </button>

          {/* Authority Portal Entry */}
          <button 
            onClick={() => onSelectRole(UserRole.AUTHORITY)}
            className="group relative flex flex-col items-center p-12 bg-white/5 backdrop-blur-xl border border-white/10 rounded-[3rem] shadow-2xl hover:bg-white/[0.08] hover:border-civicBlue/30 hover:scale-[1.03] transition-all duration-500 text-white text-center"
          >
            <div className="w-20 h-20 bg-civicBlue/40 rounded-3xl flex items-center justify-center mb-8 group-hover:bg-civicBlue group-hover:text-white transition-all duration-500 shadow-inner">
              <ShieldCheck size={40} />
            </div>
            <h2 className="text-3xl font-black mb-3">{t.authorityEntry}</h2>
            <p className="text-slate-400 text-lg leading-relaxed">Manage department tasks, verify with AI, and track performance.</p>
            <div className="mt-10 text-white font-black text-sm uppercase tracking-widest flex items-center gap-2 group-hover:gap-4 transition-all">
              Admin Gateway <span>&rarr;</span>
            </div>
            {/* Visual Decoration */}
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
               <ShieldCheck size={120} />
            </div>
          </button>
        </div>

        {/* Sub-Footer */}
        <div className="mt-16 text-slate-500 font-bold text-[10px] uppercase tracking-[0.3em] opacity-40">
           Smart City Infrastructure &bull; Secure AI Resolution
        </div>
      </div>
    </div>
  );
};

export default WelcomePage;
