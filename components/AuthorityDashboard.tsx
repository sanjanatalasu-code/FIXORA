
import React, { useState } from 'react';
// Added Category to the imports from ../types
import { Complaint, Language, ComplaintStatus, Urgency, Category } from '../types';
import { TRANSLATIONS } from '../constants';
import { LayoutDashboard, BarChart3, AlertCircle, CheckCircle, Search, Filter, Camera, ExternalLink, Activity, Clock, Crosshair } from 'lucide-react';
import { storageService } from '../services/storage';
import { aiService } from '../services/aiService';

interface AuthorityDashboardProps {
  lang: Language;
  complaints: Complaint[];
  onRefresh: () => void;
}

const AuthorityDashboard: React.FC<AuthorityDashboardProps> = ({ lang, complaints, onRefresh }) => {
  const [activeTab, setActiveTab] = useState<'list' | 'analytics'>('list');
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [resolvedFile, setResolvedFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const t = TRANSLATIONS[lang];

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const handleResolve = async (id: string) => {
    if (!resolvedFile) return;
    const complaint = complaints.find(c => c.id === id);
    if (!complaint) return;

    setIsSubmitting(true);
    try {
      const aiCheck = aiService.verifyImage(complaint.category, "Resolution evidence.", resolvedFile.name);
      
      if (!aiCheck.isValid) {
        alert("⚠️ AI VALIDATION ALERT: The resolution proof doesn't match the category or is detected as non-authentic. Please upload original site proof.");
        setIsSubmitting(false);
        return;
      }

      const base64Resolved = await fileToBase64(resolvedFile);
      complaint.status = ComplaintStatus.RESOLVED;
      complaint.resolvedImage = base64Resolved;
      complaint.updatedAt = Date.now();

      storageService.saveComplaint(complaint);
      onRefresh();
      setResolvingId(null);
      setResolvedFile(null);
      alert("Resolution verified and staged for citizen approval.");
    } catch (error) {
      console.error("Error saving resolution image:", error);
      alert("Failed to process resolution proof.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const calculateAnalytics = () => {
    const total = complaints.length;
    if (total === 0) return { urgency: [], distribution: [] };

    const urgencyCount: any = { [Urgency.NORMAL]: 0, [Urgency.MEDIUM]: 0, [Urgency.EMERGENCY]: 0 };
    const categoryCount: any = {};

    complaints.forEach(c => {
      urgencyCount[c.urgency] = (urgencyCount[c.urgency] || 0) + 1;
      categoryCount[c.category] = (categoryCount[c.category] || 0) + 1;
    });

    return {
      urgency: Object.entries(urgencyCount).map(([k, v]) => ({ label: k, count: v as number, percentage: ((v as number) / total) * 100 })),
      distribution: Object.entries(categoryCount).map(([k, v]) => ({ label: k as Category, count: v as number, percentage: ((v as number) / total) * 100 }))
    };
  };

  const analytics = calculateAnalytics();

  const formatDateTime = (timestamp: number) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(timestamp));
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-10 animate-fade-in">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-civicBlue tracking-tight">{t.dashboard}</h1>
          <p className="text-slate-500 font-medium">Urban management portal &bull; Area Command Center</p>
        </div>
        
        <div className="flex bg-slate-100 p-1.5 rounded-2xl shadow-inner">
          <button 
            onClick={() => setActiveTab('list')}
            className={`flex items-center gap-2 px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${activeTab === 'list' ? 'bg-white text-civicBlue shadow-md' : 'text-slate-500 hover:text-civicBlue'}`}
          >
            <LayoutDashboard size={18} /> Reports
          </button>
          <button 
            onClick={() => setActiveTab('analytics')}
            className={`flex items-center gap-2 px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${activeTab === 'analytics' ? 'bg-white text-civicBlue shadow-md' : 'text-slate-500 hover:text-civicBlue'}`}
          >
            <BarChart3 size={18} /> City Insights
          </button>
        </div>
      </header>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm flex items-center gap-6">
           <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center"><Activity size={32}/></div>
           <div>
              <p className="text-3xl font-black text-slate-800">{complaints.length}</p>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Reports Logged</p>
           </div>
        </div>
        <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm flex items-center gap-6">
           <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center"><CheckCircle size={32}/></div>
           <div>
              <p className="text-3xl font-black text-slate-800">{complaints.filter(c => c.status === ComplaintStatus.CLOSED).length}</p>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Closed Cases</p>
           </div>
        </div>
        <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm flex items-center gap-6">
           <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center"><Clock size={32}/></div>
           <div>
              <p className="text-3xl font-black text-slate-800">4.2h</p>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Avg Response</p>
           </div>
        </div>
      </div>

      {activeTab === 'list' ? (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
              <input 
                type="text" 
                placeholder="Search by area ID or description..." 
                className="w-full pl-14 pr-4 py-4 bg-white border-2 border-slate-100 rounded-2xl focus:ring-4 focus:ring-civicBlue/5 focus:border-civicBlue outline-none font-medium"
              />
            </div>
          </div>

          <div className="bg-white rounded-[2.5rem] border border-slate-200 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50/50 border-b border-slate-100">
                  <tr>
                    <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">Profile & Time</th>
                    <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">Urgency</th>
                    <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">Status</th>
                    <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {complaints.length === 0 ? (
                    <tr><td colSpan={4} className="px-8 py-24 text-center text-slate-300 font-bold italic text-lg">No active city data.</td></tr>
                  ) : (
                    complaints.map(c => (
                      <tr key={c.id} className="hover:bg-slate-50/30 transition-colors group">
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-5">
                            <div className="w-16 h-16 rounded-2xl overflow-hidden border border-slate-100 bg-slate-50">
                               <img src={c.image} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                            </div>
                            <div>
                              <p className="font-black text-slate-800 leading-tight mb-1">{c.description}</p>
                              <div className="flex items-center gap-2">
                                <span className="text-[9px] font-black text-accentBlue uppercase bg-accentBlue/5 px-2 py-0.5 rounded leading-none">{t.categories[c.category]}</span>
                                <span className="text-[9px] font-mono text-slate-400 bg-slate-50 px-2 rounded flex items-center gap-1 border border-slate-100 leading-none">
                                  <Crosshair size={8} /> {c.location.lat.toFixed(4)}, {c.location.lng.toFixed(4)}
                                </span>
                                <span className="text-[9px] font-black text-slate-400 uppercase flex items-center gap-1 leading-none">
                                  <Clock size={8} /> {formatDateTime(c.createdAt)}
                                </span>
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <UrgencyBadge level={c.urgency} />
                        </td>
                        <td className="px-8 py-6">
                          <StatusChip status={c.status} />
                        </td>
                        <td className="px-8 py-6 text-right">
                          {c.status === ComplaintStatus.PENDING || c.status === ComplaintStatus.REOPENED ? (
                            <button 
                              onClick={() => setResolvingId(c.id)}
                              className="bg-accentBlue text-white px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest shadow-xl shadow-accentBlue/20 hover:scale-105 active:scale-95 transition-all"
                            >
                              Resolve
                            </button>
                          ) : (
                            <button className="text-slate-300 hover:text-civicBlue transition-colors"><ExternalLink size={22} /></button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-slide-up">
          <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm space-y-8">
            <h3 className="text-2xl font-black text-slate-800 flex items-center gap-3"><AlertCircle className="text-red-500" /> Urgency Distribution</h3>
            <div className="space-y-8">
              {analytics.urgency.map((item: any) => (
                <div key={item.label} className="space-y-3">
                  <div className="flex justify-between items-end">
                    <span className="font-black text-slate-700 text-lg">{item.label}</span>
                    <span className="text-slate-800 font-black text-2xl">{Math.round(item.percentage)}%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-4 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full transition-all duration-[1.5s] ${getUrgencyColor(item.label)}`} style={{ width: `${item.percentage}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm space-y-8">
            <h3 className="text-2xl font-black text-slate-800 flex items-center gap-3"><LayoutDashboard className="text-civicBlue" /> Category Density</h3>
            <div className="space-y-6">
              {analytics.distribution.map((item: any) => (
                <div key={item.label} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-black text-slate-600">{t.categories[item.label]}</span>
                    <span className="text-slate-400 font-bold">{item.count} Reports</span>
                  </div>
                  <div className="w-full bg-slate-50 h-3 rounded-full overflow-hidden">
                    <div className="h-full bg-civicBlue rounded-full transition-all duration-[1.5s]" style={{ width: `${item.percentage}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {resolvingId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-heroDepth/90 backdrop-blur-xl">
          <div className="bg-white w-full max-w-md rounded-[3rem] shadow-[0_0_100px_rgba(30,144,255,0.2)] overflow-hidden animate-slide-up p-10 space-y-8">
            <h2 className="text-3xl font-black text-civicBlue tracking-tight">{t.resolveIssue}</h2>
            <div className="space-y-6">
              <label className="block w-full border-4 border-dashed border-slate-100 rounded-[2.5rem] p-12 text-center cursor-pointer hover:bg-slate-50 transition-all group">
                <input type="file" className="hidden" accept="image/*" onChange={(e) => setResolvedFile(e.target.files?.[0] || null)} />
                <div className="bg-slate-50 w-20 h-20 rounded-3xl mx-auto flex items-center justify-center mb-6 group-hover:bg-accentBlue group-hover:text-white transition-all shadow-inner">
                   <Camera size={40} />
                </div>
                <p className="font-black text-slate-700">{resolvedFile ? resolvedFile.name : 'Upload Resolved Image'}</p>
                <p className="text-[10px] text-slate-400 mt-2 font-bold uppercase tracking-widest">AI Verification will apply</p>
              </label>
              <div className="flex gap-4">
                <button onClick={() => setResolvingId(null)} className="flex-1 py-4 font-black text-slate-400">Cancel</button>
                <button 
                  onClick={() => handleResolve(resolvingId)} 
                  disabled={!resolvedFile || isSubmitting}
                  className="flex-1 py-5 bg-accentBlue text-white rounded-[2rem] font-black shadow-2xl disabled:opacity-30 transition-all active:scale-95"
                >
                  {isSubmitting ? "Checking..." : "Verify & Resolve"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const UrgencyBadge = ({ level }: { level: Urgency }) => {
  const colors = {
    [Urgency.NORMAL]: 'bg-slate-100 text-slate-600',
    [Urgency.MEDIUM]: 'bg-amber-100 text-amber-700',
    [Urgency.EMERGENCY]: 'bg-red-100 text-red-600',
  };
  return <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.1em] ${colors[level]}`}>{level}</span>;
};

const StatusChip = ({ status }: { status: ComplaintStatus }) => {
  const colors = {
    [ComplaintStatus.PENDING]: 'text-amber-500',
    [ComplaintStatus.IN_PROGRESS]: 'text-blue-500',
    [ComplaintStatus.RESOLVED]: 'text-emerald-500',
    [ComplaintStatus.CLOSED]: 'text-slate-400',
    [ComplaintStatus.REOPENED]: 'text-red-500',
  };
  return (
    <div className="flex items-center gap-2 font-black text-[10px] uppercase tracking-widest">
      <div className={`w-2 h-2 rounded-full animate-pulse bg-current ${colors[status]}`}></div>
      <span className={colors[status]}>{status.replace('_', ' ')}</span>
    </div>
  );
};

const getUrgencyColor = (level: string) => {
  if (level === Urgency.EMERGENCY) return 'bg-red-500';
  if (level === Urgency.MEDIUM) return 'bg-amber-500';
  return 'bg-blue-500';
};

export default AuthorityDashboard;
