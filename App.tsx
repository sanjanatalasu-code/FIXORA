
import React, { useState, useEffect } from 'react';
import WelcomePage from './components/WelcomePage';
import LoginScreen from './components/LoginScreen';
import Navbar from './components/Navbar';
import CitizenDashboard from './components/CitizenDashboard';
import AuthorityDashboard from './components/AuthorityDashboard';
import { UserRole, Language, Complaint } from './types';
import { storageService } from './services/storage';

const App: React.FC = () => {
  const [role, setRole] = useState<UserRole>(UserRole.GUEST);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [lang, setLang] = useState<Language>('EN');
  const [complaints, setComplaints] = useState<Complaint[]>([]);

  useEffect(() => {
    setComplaints(storageService.getComplaints());
  }, []);

  const refreshData = () => {
    setComplaints(storageService.getComplaints());
  };

  const handleLogout = () => {
    setRole(UserRole.GUEST);
    setIsLoggedIn(false);
  };

  // Welcome -> Role Selection
  if (role === UserRole.GUEST) {
    return <WelcomePage lang={lang} onSelectRole={setRole} />;
  }

  // Role Selected -> Show Login
  if (!isLoggedIn) {
    return (
      <LoginScreen 
        role={role} 
        lang={lang} 
        onBack={() => setRole(UserRole.GUEST)} 
        onSuccess={() => setIsLoggedIn(true)} 
      />
    );
  }

  // Logged In -> Show Dashboards
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-accentBlue selection:text-white">
      <Navbar 
        currentLang={lang} 
        onLangChange={setLang} 
        role={role} 
        onLogout={handleLogout} 
      />
      
      <main className="flex-1">
        {role === UserRole.CITIZEN ? (
          <CitizenDashboard 
            lang={lang} 
            complaints={complaints} 
            onRefresh={refreshData} 
          />
        ) : (
          <AuthorityDashboard 
            lang={lang} 
            complaints={complaints} 
            onRefresh={refreshData} 
          />
        )}
      </main>

      <footer className="py-12 text-center border-t border-slate-200 bg-white">
        <p className="text-slate-400 font-bold text-sm tracking-tight">&copy; 2024 <span className="text-civicBlue">FIXORA</span> Smart City Initiative. Empowering Urban Landscapes.</p>
        <div className="mt-2 flex items-center justify-center gap-6">
           <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">Privacy Protocol</span>
           <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">Open Data Policy</span>
           <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">AI Audit Log</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
