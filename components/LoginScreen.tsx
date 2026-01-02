
import React from 'react';
import { UserRole, Language } from '../types';
import { TRANSLATIONS } from '../constants';
import { UserCircle2, ShieldCheck, ArrowLeft, Lock } from 'lucide-react';

interface LoginScreenProps {
  role: UserRole;
  lang: Language;
  onBack: () => void;
  onSuccess: () => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ role, lang, onBack, onSuccess }) => {
  const t = TRANSLATIONS[lang];

  return (
    <div className="min-h-screen bg-heroDepth flex flex-col items-center justify-center p-6 animate-fade-in">
      <div className="w-full max-w-md bg-white rounded-[3rem] shadow-2xl overflow-hidden animate-slide-up">
        <div className="bg-civicBlue p-10 text-white relative">
          <button onClick={onBack} className="absolute top-8 left-8 text-white/50 hover:text-white transition-colors">
            <ArrowLeft size={24} />
          </button>
          
          <div className="flex justify-center mb-4">
             <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center">
                {role === UserRole.CITIZEN ? <UserCircle2 size={32} /> : <ShieldCheck size={32} />}
             </div>
          </div>
          
          <h2 className="text-3xl font-black text-center mb-2 tracking-tight">{t.loginTitle}</h2>
          <p className="text-white/60 text-center font-medium uppercase text-[10px] tracking-[0.2em]">{role} Access Mode</p>
        </div>

        <div className="p-10 space-y-6">
          <div className="space-y-4">
            <div className="relative">
              <input 
                type="text" 
                placeholder={t.emailPlaceholder}
                className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:ring-4 focus:ring-civicBlue/5 focus:border-civicBlue outline-none transition-all font-medium"
              />
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                <UserCircle2 size={20} />
              </div>
            </div>

            <div className="relative">
              <input 
                type="password" 
                placeholder={t.passwordPlaceholder}
                className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:ring-4 focus:ring-civicBlue/5 focus:border-civicBlue outline-none transition-all font-medium"
              />
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                <Lock size={20} />
              </div>
            </div>
          </div>

          <button 
            onClick={onSuccess}
            className="w-full py-5 bg-civicBlue text-white rounded-[2rem] font-black text-xl shadow-2xl shadow-civicBlue/20 hover:scale-[1.02] transition-transform active:scale-95"
          >
            {t.loginAction}
          </button>

          <div className="text-center pt-2">
            <a href="#" className="text-slate-400 text-sm font-bold hover:text-civicBlue transition-colors">Forgot your password?</a>
          </div>
        </div>
      </div>
      
      <p className="mt-8 text-white/30 text-xs font-bold uppercase tracking-widest">
        Secure Urban OS Connection &bull; AES-256 Encrypted
      </p>
    </div>
  );
};

export default LoginScreen;
