
import React, { useState } from 'react';
import { Complaint, Language, ComplaintStatus, Category, Urgency } from '../types';
import { TRANSLATIONS, CATEGORIES, MOCK_GPS, URGENCY_LEVELS } from '../constants';
import { Plus, MapPin, Camera, Clock, CheckCircle2, History, XCircle, ArrowRight, MessageSquare, Crosshair, AlertTriangle, Info, ShieldCheck } from 'lucide-react';
import { storageService } from '../services/storage';
import { aiService } from '../services/aiService';

interface CitizenDashboardProps {
  lang: Language;
  complaints: Complaint[];
  onRefresh: () => void;
}

const CitizenDashboard: React.FC<CitizenDashboardProps> = ({ lang, complaints, onRefresh }) => {
  const [isReporting, setIsReporting] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category>('Streetlight');
  const [selectedUrgency, setSelectedUrgency] = useState<Urgency>(Urgency.NORMAL);
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isDetectingGPS, setIsDetectingGPS] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [activeFeedbackId, setActiveFeedbackId] = useState<string | null>(null);
  const [isReopeningMode, setIsReopeningMode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);

  const t = TRANSLATIONS[lang];

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmissionError(null);

    if (!imageFile) {
        setSubmissionError("❌ ACTION REQUIRED: Please upload a photo as proof of the issue.");
        return;
    }

    setIsSubmitting(true);

    try {
      // AI Verification (Real vs Fake + Context)
      const aiCheck = aiService.verifyImage(selectedCategory, description, imageFile.name);
      
      if (!aiCheck.isValid) {
        setSubmissionError(aiCheck.message);
        setIsSubmitting(false);
        return;
      }

      const base64Image = await fileToBase64(imageFile);

      const newComplaint: Complaint = {
        id: Math.random().toString(36).substr(2, 9),
        category: selectedCategory,
        description: description.trim() || `Automated report for ${t.categories[selectedCategory]} issue.`,
        location: MOCK_GPS,
        image: base64Image, 
        status: ComplaintStatus.PENDING,
        urgency: selectedUrgency,
        citizenId: 'user_123',
        createdAt: Date.now(),
        updatedAt: Date.now()
      };

      storageService.saveComplaint(newComplaint);
      onRefresh();
      setIsReporting(false);
      resetForm();
      alert(t.verifySuccess);
    } catch (error) {
      console.error("Error saving report:", error);
      setSubmissionError("❌ SYSTEM ERROR: Failed to process your report. The image might be too large.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setDescription('');
    setImageFile(null);
    setSelectedCategory('Streetlight');
    setSelectedUrgency(Urgency.NORMAL);
    setSubmissionError(null);
  };

  const handleGPSDetect = () => {
    setIsDetectingGPS(true);
    setTimeout(() => {
      setIsDetectingGPS(false);
      alert(`Precision Lock: ${MOCK_GPS.lat.toFixed(4)}°, ${MOCK_GPS.lng.toFixed(4)}°`);
    }, 1500);
  };

  const handleResolutionAction = (id: string, approve: boolean) => {
    const complaint = complaints.find(c => c.id === id);
    if (!complaint) return;

    if (!approve && !feedback.trim()) {
      alert(t.feedbackHint);
      return;
    }

    complaint.status = approve ? ComplaintStatus.CLOSED : ComplaintStatus.REOPENED;
    complaint.feedback = feedback;
    complaint.updatedAt = Date.now();

    storageService.saveComplaint(complaint);
    onRefresh();
    setActiveFeedbackId(null);
    setFeedback('');
    setIsReopeningMode(false);
  };

  const formatDateTime = (timestamp: number) => {
    return new Intl.DateTimeFormat(lang === 'EN' ? 'en-US' : lang === 'HI' ? 'hi-IN' : 'te-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).format(new Date(timestamp));
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-8 animate-fade-in">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-civicBlue tracking-tight">{t.myComplaints}</h1>
          <p className="text-slate-500 font-medium tracking-tight">Managing urban improvements via FIXORA AI-Core.</p>
        </div>
        <button 
          onClick={() => setIsReporting(true)}
          className="flex items-center gap-2 bg-civicBlue text-white px-8 py-4 rounded-2xl font-bold shadow-xl shadow-civicBlue/20 hover:scale-105 transition-all"
        >
          <Plus size={20} />
          {t.reportIssue}
        </button>
      </header>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {[
          { label: 'Total', count: complaints.length, color: 'bg-blue-50 text-blue-600', icon: History },
          { label: 'Pending', count: complaints.filter(c => c.status === ComplaintStatus.PENDING).length, color: 'bg-amber-50 text-amber-600', icon: Clock },
          { label: 'Resolved', count: complaints.filter(c => c.status === ComplaintStatus.RESOLVED).length, color: 'bg-emerald-50 text-emerald-600', icon: CheckCircle2 },
          { label: 'Closed', count: complaints.filter(c => c.status === ComplaintStatus.CLOSED).length, color: 'bg-slate-100 text-slate-600', icon: ShieldCheck },
        ].map((stat, i) => (
          <div key={i} className={`${stat.color} p-6 rounded-3xl flex flex-col items-center justify-center text-center shadow-sm border border-black/5`}>
            <stat.icon size={28} className="mb-2" />
            <span className="text-3xl font-black mb-1">{stat.count}</span>
            <span className="text-xs font-bold uppercase tracking-widest">{stat.label}</span>
          </div>
        ))}
      </div>

      {/* Complaint List */}
      <div className="space-y-6">
        {complaints.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-[3rem] border-2 border-dashed border-slate-200">
            <div className="text-slate-300 flex justify-center mb-6"><History size={64} /></div>
            <p className="text-slate-400 text-xl font-medium">Your activity log is currently empty.</p>
          </div>
        ) : (
          complaints.map(complaint => (
            <div key={complaint.id} className="bg-white rounded-[2.5rem] border border-slate-200 overflow-hidden shadow-lg hover:shadow-xl transition-all">
              <div className="flex flex-col md:flex-row">
                <div className="md:w-64 h-56 md:h-auto overflow-hidden relative bg-slate-100">
                  <img src={complaint.image} alt="Issue Proof" className="w-full h-full object-cover" />
                  <div className="absolute top-4 left-4 flex flex-col gap-2">
                    <StatusBadge status={complaint.status} />
                    <UrgencyBadge level={complaint.urgency} />
                  </div>
                </div>

                <div className="flex-1 p-8 space-y-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="bg-accentBlue/10 text-accentBlue px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-3 inline-block">
                        {t.categories[complaint.category]}
                      </span>
                      <h3 className="text-2xl font-black text-slate-800 leading-tight">{complaint.description}</h3>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-4 text-sm text-slate-500 font-medium">
                    <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
                      <Crosshair size={16} className="text-accentBlue" /> 
                      <span className="font-mono text-xs">
                        {complaint.location.lat.toFixed(5)}, {complaint.location.lng.toFixed(5)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 border border-slate-100 rounded-xl">
                      <Clock size={16} className="text-amber-500" /> 
                      <div className="flex flex-col">
                        <span className="text-[9px] uppercase tracking-widest text-slate-400 font-black">Uploading Time</span>
                        <span className="text-xs font-bold leading-tight">{formatDateTime(complaint.createdAt)}</span>
                      </div>
                    </div>
                  </div>

                  {complaint.status === ComplaintStatus.RESOLVED && (
                    <div className="mt-6 p-6 md:p-8 bg-emerald-50/50 rounded-[2.5rem] border-2 border-emerald-100 space-y-8 animate-slide-up shadow-inner">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex-1">
                           <h4 className="text-2xl font-black text-emerald-800 flex items-center gap-3">
                             <CheckCircle2 size={28} className="text-emerald-500" /> {t.resolutionTitle}
                           </h4>
                           <p className="text-emerald-700/70 font-medium mt-1">{t.resolutionDescription}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div className="space-y-3">
                          <p className="text-xs font-black uppercase text-slate-400 tracking-widest px-1">Your Report</p>
                          <div className="aspect-video rounded-3xl overflow-hidden border-2 border-slate-200 shadow-inner bg-slate-200">
                            <img src={complaint.image} alt="Before" className="w-full h-full object-cover" />
                          </div>
                        </div>
                        <div className="space-y-3">
                          <p className="text-xs font-black uppercase text-emerald-600 tracking-widest px-1">Resolution Proof</p>
                          <div className="aspect-video rounded-3xl overflow-hidden border-4 border-emerald-400 shadow-2xl scale-[1.03] transform transition-transform bg-slate-200">
                            <img src={complaint.resolvedImage} alt="After" className="w-full h-full object-cover" />
                          </div>
                        </div>
                      </div>

                      <div className="pt-8 border-t border-emerald-100">
                        {activeFeedbackId === complaint.id ? (
                          <div className="space-y-4 animate-slide-up">
                            {isReopeningMode ? (
                              <div className="space-y-4">
                                <label className="block text-lg font-black text-red-700 flex items-center gap-2">
                                  <MessageSquare size={20} /> Details for Re-opening:
                                </label>
                                <textarea 
                                  autoFocus
                                  value={feedback}
                                  onChange={(e) => setFeedback(e.target.value)}
                                  placeholder={t.feedbackHint}
                                  className="w-full p-6 bg-white border-2 border-red-100 rounded-3xl text-lg focus:ring-4 focus:ring-red-100 outline-none h-32 shadow-inner"
                                />
                                <div className="flex gap-4">
                                  <button 
                                    onClick={() => handleResolutionAction(complaint.id, false)} 
                                    className="flex-1 bg-red-600 text-white px-8 py-4 rounded-2xl font-black text-lg shadow-xl shadow-red-200 hover:bg-red-700 transition-all"
                                  >
                                    Submit Feedback
                                  </button>
                                  <button 
                                    onClick={() => { setIsReopeningMode(false); setActiveFeedbackId(null); setFeedback(''); }} 
                                    className="px-8 py-4 text-slate-400 font-bold hover:text-slate-600"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            ) : (
                               <div className="flex flex-col sm:flex-row gap-4">
                                  <button 
                                    onClick={() => handleResolutionAction(complaint.id, true)} 
                                    className="flex-1 group flex items-center justify-center gap-3 bg-emerald-600 text-white px-8 py-5 rounded-2xl font-black text-xl shadow-2xl shadow-emerald-200 hover:bg-emerald-700 hover:scale-[1.02] transition-all"
                                  >
                                    <CheckCircle2 size={24} /> {t.resolved}
                                  </button>
                                  <button 
                                    onClick={() => setIsReopeningMode(true)} 
                                    className="flex-1 flex items-center justify-center gap-3 bg-white border-4 border-red-100 text-red-600 px-8 py-5 rounded-2xl font-black text-xl hover:bg-red-50 hover:border-red-200 transition-all"
                                  >
                                    <XCircle size={24} /> {t.notResolved}
                                  </button>
                               </div>
                            )}
                          </div>
                        ) : (
                          <button 
                            onClick={() => setActiveFeedbackId(complaint.id)}
                            className="w-full flex items-center justify-center gap-3 bg-civicBlue text-white px-8 py-5 rounded-[2rem] font-black text-xl shadow-2xl shadow-civicBlue/20 hover:scale-[1.02] transition-all group"
                          >
                            Verify & Approve Resolution <ArrowRight size={24} className="group-hover:translate-x-2 transition-transform" />
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {complaint.status === ComplaintStatus.CLOSED && (
                    <div className="flex items-center gap-4 text-emerald-700 bg-emerald-50 px-6 py-5 rounded-[2rem] border border-emerald-100 shadow-sm">
                       <div className="bg-emerald-500 p-2 rounded-xl text-white shadow-lg"><CheckCircle2 size={24} /></div>
                       <p className="font-bold text-lg">Report Successfully Archived & Closed.</p>
                    </div>
                  )}

                  {complaint.feedback && complaint.status === ComplaintStatus.REOPENED && (
                    <div className="bg-red-50 p-6 rounded-[2rem] border border-red-100 flex items-start gap-4">
                       <div className="bg-red-500 p-2 rounded-xl text-white"><XCircle size={24} /></div>
                       <div className="flex-1">
                          <p className="font-black text-red-800 text-lg uppercase tracking-tight">Case Re-opened</p>
                          <p className="text-red-700/70 font-medium italic mt-1">" {complaint.feedback} "</p>
                       </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Reporting Modal */}
      {isReporting && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-heroDepth/90 backdrop-blur-xl animate-fade-in overflow-y-auto">
          <div className="bg-white w-full max-w-2xl rounded-[3rem] shadow-[0_0_100px_rgba(30,144,255,0.2)] overflow-hidden animate-slide-up my-auto">
            <div className="bg-civicBlue p-10 text-white relative">
              <h2 className="text-4xl font-black mb-1 tracking-tight">{t.reportIssue}</h2>
              <p className="opacity-60 text-lg">Secure Citizen-to-Admin interface.</p>
              <button onClick={() => setIsReporting(false)} className="absolute top-10 right-10 text-white/50 hover:text-white transition-colors">
                <XCircle size={32} />
              </button>
            </div>
            
            <form onSubmit={handleReportSubmit} className="p-10 space-y-8">
              {/* Detailed Error Display */}
              {submissionError && (
                <div className="bg-red-50 border-2 border-red-200 p-6 rounded-[2.5rem] animate-slide-up flex flex-col gap-4 shadow-sm">
                  <div className="flex items-start gap-4">
                    <div className="bg-red-600 text-white p-2 rounded-xl shadow-lg shrink-0">
                      <AlertTriangle size={20} />
                    </div>
                    <div>
                      <p className="text-red-800 font-black text-xs uppercase tracking-[0.2em] mb-1">Integrity Check Failed</p>
                      <p className="text-red-700 font-bold text-lg leading-tight">{submissionError}</p>
                    </div>
                  </div>
                  <div className="bg-white/60 p-4 rounded-2xl border border-red-100 flex items-center gap-3">
                    <Info size={16} className="text-red-400" />
                    <p className="text-[11px] font-bold text-red-600 uppercase tracking-tight">
                      Advice: Ensure you are uploading a real, unfiltered photo taken via your mobile camera.
                    </p>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-lg font-black text-slate-700 mb-4">{t.category}</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => { setSelectedCategory(cat); setSubmissionError(null); }}
                      className={`py-3 px-4 rounded-2xl border-2 text-sm font-black transition-all ${selectedCategory === cat ? 'border-civicBlue bg-civicBlue text-white shadow-lg shadow-civicBlue/20' : 'border-slate-100 text-slate-400 hover:border-slate-200'}`}
                    >
                      {t.categories[cat]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-lg font-black text-slate-700 mb-4">Priority Urgency</label>
                <div className="grid grid-cols-3 gap-3">
                  {URGENCY_LEVELS.map(level => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setSelectedUrgency(level)}
                      className={`py-3 px-4 rounded-2xl border-2 text-xs font-black uppercase tracking-widest transition-all ${selectedUrgency === level ? 'border-accentBlue bg-accentBlue text-white shadow-lg shadow-accentBlue/20' : 'border-slate-100 text-slate-400 hover:border-slate-200'}`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-lg font-black text-slate-700">{t.description}</label>
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-1">
                    <Info size={10} /> Optional
                  </span>
                </div>
                <textarea 
                  value={description}
                  onChange={(e) => { setDescription(e.target.value); setSubmissionError(null); }}
                  placeholder="Tell us about the issue... (AI can auto-detect details from your photo)"
                  className="w-full p-6 bg-slate-50 border-2 border-slate-100 rounded-3xl focus:ring-4 focus:ring-civicBlue/10 focus:border-civicBlue outline-none h-32 transition-all font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="block text-lg font-black text-slate-700">{t.location}</label>
                  <button 
                    type="button" 
                    onClick={handleGPSDetect}
                    className="w-full flex flex-col items-center justify-center gap-1 py-4 bg-accentBlue/10 text-accentBlue rounded-2xl font-black hover:bg-accentBlue/20 transition-all shadow-inner border border-accentBlue/20"
                  >
                    {isDetectingGPS ? <div className="w-5 h-5 border-2 border-accentBlue border-t-transparent animate-spin rounded-full"></div> : <Crosshair size={22} />}
                    <span className="text-[10px] uppercase mt-1 tracking-[0.2em]">{isDetectingGPS ? "Pinpointing..." : "GPS Sync"}</span>
                  </button>
                </div>
                <div className="space-y-3">
                  <label className="block text-lg font-black text-slate-700">Original Photo</label>
                  <label className="w-full flex flex-col items-center justify-center gap-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black cursor-pointer hover:bg-slate-200 transition-all shadow-inner border border-slate-200">
                    <Camera size={22} />
                    <span className="text-[10px] uppercase mt-1 tracking-[0.2em] overflow-hidden text-ellipsis px-2 max-w-full">
                      {imageFile ? imageFile.name : 'Upload Proof'}
                    </span>
                    <input 
                      type="file" 
                      className="hidden" 
                      accept="image/*" 
                      onChange={(e) => { setImageFile(e.target.files?.[0] || null); setSubmissionError(null); }} 
                    />
                  </label>
                </div>
              </div>

              <div className="flex flex-col gap-4 pt-4">
                <div className="flex items-start gap-2 text-slate-400 text-[10px] font-bold uppercase tracking-wider bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <AlertTriangle size={14} className="shrink-0 text-amber-500" />
                  <span>The AI Authenticity Filter is active. Avoid Google-sourced or AI-generated images to ensure verification success.</span>
                </div>
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="w-full py-5 bg-civicBlue text-white rounded-[2rem] font-black text-xl shadow-2xl shadow-civicBlue/30 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-3"
                >
                  {isSubmitting ? <div className="w-6 h-6 border-2 border-white border-t-transparent animate-spin rounded-full"></div> : "Submit Issue"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const StatusBadge = ({ status }: { status: ComplaintStatus }) => {
  const styles = {
    [ComplaintStatus.PENDING]: 'bg-amber-100 text-amber-700 border-amber-200',
    [ComplaintStatus.IN_PROGRESS]: 'bg-blue-100 text-blue-700 border-blue-200',
    [ComplaintStatus.RESOLVED]: 'bg-emerald-500 text-white border-emerald-600 shadow-md shadow-emerald-200',
    [ComplaintStatus.CLOSED]: 'bg-slate-800 text-white border-slate-900',
    [ComplaintStatus.REOPENED]: 'bg-red-500 text-white border-red-600 shadow-md shadow-red-200',
  };
  return (
    <span className={`px-4 py-1 rounded-full text-[9px] font-black uppercase border tracking-[0.2em] ${styles[status]}`}>
      {status.replace('_', ' ')}
    </span>
  );
};

const UrgencyBadge = ({ level }: { level: Urgency }) => {
  const colors = {
    [Urgency.NORMAL]: 'bg-slate-100 text-slate-500 border-slate-200',
    [Urgency.MEDIUM]: 'bg-amber-100 text-amber-600 border-amber-200',
    [Urgency.EMERGENCY]: 'bg-red-100 text-red-600 border-red-200 animate-pulse',
  };
  return <span className={`px-4 py-1 rounded-full text-[9px] font-black uppercase border tracking-[0.2em] ${colors[level]}`}>{level}</span>;
};

export default CitizenDashboard;
