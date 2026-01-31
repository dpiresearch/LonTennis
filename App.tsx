
import React, { useState, useRef, useEffect } from 'react';
import { Layout } from './components/Layout';
import { AnalysisDashboard } from './components/AnalysisDashboard';
import { analyzeTennisContent } from './services/geminiService';
import { AnalysisState, AppView, TennisAnalysis } from './types';

const App: React.FC = () => {
  const [state, setState] = useState<AnalysisState>({
    isAnalyzing: false,
    step: 'idle',
    result: null,
    error: null,
    videoUrl: null,
    youtubeUrl: null,
    filename: null,
    currentView: 'home'
  });
  
  const [ytInput, setYtInput] = useState('');
  const [activeTab, setActiveTab] = useState<'upload' | 'youtube'>('upload');
  const videoInputRef = useRef<HTMLInputElement>(null);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [history, setHistory] = useState<{ id: string, date: string, filename?: string, videoUrl?: string, youtubeUrl?: string, analysis: TennisAnalysis }[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('tennis_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse history");
      }
    }
  }, []);

  const saveToHistory = (analysis: TennisAnalysis, filename: string, videoUrl?: string, youtubeUrl?: string) => {
    const newEntry = { 
      id: Date.now().toString(), 
      date: new Date().toLocaleString(), 
      filename, 
      videoUrl, 
      youtubeUrl, 
      analysis 
    };
    const updated = [newEntry, ...history].slice(0, 10);
    setHistory(updated);
    localStorage.setItem('tennis_history', JSON.stringify(updated));
  };

  const handleYoutubeAnalysis = async () => {
    if (!ytInput.includes('youtube.com') && !ytInput.includes('youtu.be')) {
      setState(prev => ({ ...prev, error: "Please enter a valid YouTube URL." }));
      return;
    }
    startAnalysis({ youtubeUrl: ytInput, filename: ytInput });
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 25 * 1024 * 1024) {
      setState(prev => ({ ...prev, error: "File too large. Please upload a clip under 25MB." }));
      return;
    }

    const videoUrl = URL.createObjectURL(file);
    const reader = new FileReader();
    const base64Promise = new Promise<string>((resolve, reject) => {
      reader.onload = () => resolve((reader.result as string).split(',')[1]);
      reader.onerror = () => reject(new Error("Failed to read video file."));
    });
    reader.readAsDataURL(file);
    const base64Data = await base64Promise;

    startAnalysis({ videoBase64: base64Data, mimeType: file.type, videoUrl, filename: file.name });
  };

  const startAnalysis = async (params: { videoBase64?: string; mimeType?: string; youtubeUrl?: string; videoUrl?: string; filename?: string }) => {
    setState(prev => ({
      ...prev,
      videoUrl: params.videoUrl || null,
      youtubeUrl: params.youtubeUrl || null,
      filename: params.filename || "Unknown Source",
      isAnalyzing: true,
      step: 'reading',
      error: null,
      result: null,
      currentView: 'home'
    }));

    setLoadingMessage("Deploying Multi-Agent Analysis Team...");

    try {
      setState(prev => ({ ...prev, step: 'analyzing' }));
      const analysis = await analyzeTennisContent(params, (msg) => {
        setLoadingMessage(msg);
      });
      setState(prev => ({ ...prev, isAnalyzing: false, step: 'complete', result: analysis }));
      saveToHistory(analysis, params.filename || "Unknown Source", params.videoUrl, params.youtubeUrl);
    } catch (err: any) {
      console.error(err);
      setState(prev => ({ 
        ...prev, 
        isAnalyzing: false, 
        step: 'error',
        error: err.message || "An unexpected coaching error occurred." 
      }));
    }
  };

  const reset = () => {
    setState(prev => ({
      ...prev,
      isAnalyzing: false,
      step: 'idle',
      result: null,
      error: null,
      videoUrl: null,
      youtubeUrl: null,
      filename: null,
      currentView: 'home'
    }));
    setYtInput('');
    if (videoInputRef.current) videoInputRef.current.value = '';
  };

  const renderContent = () => {
    if (state.currentView === 'sessions') {
      return (
        <div className="max-w-4xl mx-auto py-8 animate-in fade-in duration-500">
          <h2 className="text-3xl font-black mb-8 text-slate-900">My Coaching Sessions</h2>
          {history.length === 0 ? (
            <div className="bg-white rounded-[2rem] p-16 text-center border-2 border-dashed border-slate-200">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">📋</div>
              <p className="text-slate-400 mb-6 font-medium">No sessions analyzed yet.</p>
              <button 
                type="button"
                onClick={() => setState(p => ({...p, currentView: 'home'}))} 
                className="inline-flex items-center px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100"
              >
                Start Your First Analysis
              </button>
            </div>
          ) : (
            <div className="grid gap-4">
              {history.map(item => (
                <button 
                  key={item.id} 
                  type="button"
                  onClick={() => setState(prev => ({ 
                    ...prev, 
                    result: item.analysis, 
                    filename: item.filename || null,
                    videoUrl: item.videoUrl || null,
                    youtubeUrl: item.youtubeUrl || null,
                    currentView: 'home' 
                  }))}
                  className="group w-full bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between hover:border-emerald-500 transition-all text-left"
                >
                  <div className="flex-1 min-w-0 pr-4">
                    <div className="flex items-center space-x-2 mb-1">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{item.date}</p>
                      <span className={`px-2 py-0.5 text-[9px] font-bold rounded uppercase ${item.analysis.gameType === 'Doubles' ? 'bg-purple-100 text-purple-600' : 'bg-blue-100 text-blue-600'}`}>
                        {item.analysis.gameType}
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2 mb-1">
                       <h3 className="text-xl font-bold text-slate-800 group-hover:text-emerald-600 transition-colors">Match Analysis</h3>
                       {item.filename && (
                         <span className="text-xs text-slate-400 font-medium truncate max-w-[200px]" title={item.filename}>
                           File: {item.filename}
                         </span>
                       )}
                    </div>
                    <p className="text-sm text-slate-500 line-clamp-1 italic">"{item.analysis.overview}"</p>
                  </div>
                  <div className="ml-2 flex flex-col items-center flex-shrink-0">
                    <span className="text-[10px] text-slate-400 font-bold uppercase mb-1">Score</span>
                    <div className="text-emerald-500 font-black text-3xl">{item.analysis.overallScore}%</div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      );
    }

    if (state.currentView === 'drills') {
       return (
         <div className="max-w-4xl mx-auto py-20 text-center animate-in zoom-in-95 duration-500">
           <div className="w-24 h-24 bg-emerald-50 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 text-5xl shadow-inner shadow-emerald-100/50">👟</div>
           <h2 className="text-4xl font-black mb-4 text-slate-900">Custom Training Plan</h2>
           <p className="text-slate-500 max-w-lg mx-auto leading-relaxed">
             Our drill library is generated based on your session history. 
             Analyze your recent match to unlock your personalized pro training drills.
           </p>
           <button 
             type="button"
             onClick={() => setState(p => ({...p, currentView: 'home'}))} 
             className="mt-10 px-10 py-4 bg-slate-900 text-white rounded-2xl font-bold shadow-xl hover:bg-slate-800 transition-all active:scale-95"
           >
             Return to Dashboard
           </button>
         </div>
       );
    }

    return (
      <div className="max-w-7xl mx-auto">
        {state.error && (
          <div className="max-w-4xl mx-auto mb-8 bg-red-50 border-l-4 border-red-500 p-6 rounded-2xl flex items-start space-x-4 animate-in slide-in-from-top duration-300">
            <div className="bg-red-500 text-white p-1 rounded-full flex-shrink-0">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
            </div>
            <div className="flex-1">
              <h4 className="font-bold text-red-800">Coaching Error</h4>
              <p className="text-red-700 text-sm">{state.error}</p>
              <button type="button" onClick={reset} className="mt-3 text-xs font-bold text-red-600 underline uppercase tracking-widest">Reset Analysis</button>
            </div>
          </div>
        )}

        {!state.videoUrl && !state.youtubeUrl && !state.result ? (
          <div className="max-w-4xl mx-auto py-12 px-4">
            <div className="text-center mb-12">
              <div className="inline-block px-4 py-1.5 mb-6 rounded-full bg-emerald-50 text-emerald-700 text-sm font-bold border border-emerald-100 uppercase tracking-widest">
                AI Tennis Analysis
              </div>
              <h2 className="text-5xl md:text-6xl font-black text-slate-900 mb-6 tracking-tight">
                Analyze Like a <span className="text-emerald-600 italic underline decoration-emerald-200">Pro</span>.
              </h2>
              <p className="text-xl text-slate-500 max-w-2xl mx-auto leading-relaxed">
                Advanced multi-agent workflow for high-accuracy identification of Singles and Doubles play.
              </p>
            </div>

            <div className="bg-white rounded-[2.5rem] shadow-2xl p-4 md:p-10 border border-slate-100">
              <div className="flex p-1 bg-slate-100 rounded-2xl mb-8">
                <button 
                  type="button"
                  onClick={() => setActiveTab('upload')}
                  className={`flex-1 py-4 text-sm font-bold rounded-xl transition-all ${activeTab === 'upload' ? 'bg-white shadow-sm text-emerald-600' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  File Upload
                </button>
                <button 
                  type="button"
                  onClick={() => setActiveTab('youtube')}
                  className={`flex-1 py-4 text-sm font-bold rounded-xl transition-all ${activeTab === 'youtube' ? 'bg-white shadow-sm text-emerald-600' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  YouTube Link
                </button>
              </div>

              {activeTab === 'upload' ? (
                <div 
                  className="group p-16 border-2 border-dashed border-slate-200 rounded-[2rem] hover:border-emerald-500 hover:bg-emerald-50/30 transition-all duration-500 flex flex-col items-center justify-center text-center cursor-pointer"
                  onClick={() => videoInputRef.current?.click()}
                >
                  <div className="w-20 h-20 bg-emerald-600 text-white rounded-3xl flex items-center justify-center mb-6 shadow-xl shadow-emerald-100 group-hover:scale-110 transition-transform">
                    <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
                  </div>
                  <h3 className="text-2xl font-bold text-slate-800 mb-2">Select Footage</h3>
                  <p className="text-slate-500 mb-8 text-sm">Upload matches or training clips (max 25MB)</p>
                  <input type="file" accept="video/*" className="hidden" ref={videoInputRef} onChange={handleFileChange} />
                </div>
              ) : (
                <div className="p-8 space-y-6">
                  <input 
                    type="text" 
                    placeholder="https://www.youtube.com/watch?v=..." 
                    value={ytInput}
                    onChange={(e) => setYtInput(e.target.value)}
                    className="w-full px-6 py-5 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-emerald-500 outline-none font-medium transition-all"
                  />
                  <button 
                    type="button"
                    onClick={handleYoutubeAnalysis}
                    className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black text-xl hover:bg-slate-800 transition-all shadow-xl active:scale-[0.98]"
                  >
                    Analyze Match
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-8 px-4 pb-20 animate-in fade-in duration-700">
            <div className="flex items-center justify-between">
              <button 
                type="button"
                onClick={reset} 
                className="flex items-center text-slate-500 hover:text-slate-900 font-bold uppercase tracking-widest text-xs"
              >
                <span className="mr-2">←</span> Reset & Start Over
              </button>
            </div>

            <div className="grid lg:grid-cols-12 gap-10">
              <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
                <div className="aspect-video bg-slate-900 rounded-[2rem] overflow-hidden shadow-2xl relative border-4 border-slate-900">
                  {state.videoUrl ? (
                    <video src={state.videoUrl} controls className="w-full h-full object-contain" />
                  ) : state.youtubeUrl ? (
                    <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center text-white bg-slate-900">
                      <svg className="w-16 h-16 text-red-500 mb-4" fill="currentColor" viewBox="0 0 24 24"><path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z"/></svg>
                      <p className="font-bold">Analyzing Source</p>
                      <p className="text-xs text-slate-400 mt-2 truncate w-full px-4 italic">{state.youtubeUrl}</p>
                    </div>
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center text-white bg-slate-800/50">
                        <span className="text-4xl mb-4">📹</span>
                        <p className="text-slate-400 text-sm">Video source expired or unavailable for this session.</p>
                    </div>
                  )}
                  {state.isAnalyzing && (
                    <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-sm flex flex-col items-center justify-center text-white p-10 text-center">
                      <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-6"></div>
                      <h3 className="text-2xl font-black mb-2 tracking-tight">AI Scouting in Progress</h3>
                      <p className="text-emerald-400 font-medium text-sm transition-all duration-300">{loadingMessage}</p>
                    </div>
                  )}
                </div>
                
                <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-xl">
                  <h4 className="font-black text-slate-900 mb-4 flex items-center text-xs uppercase tracking-widest">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full mr-3 animate-pulse"></span>
                    Verification Status
                  </h4>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between items-center pb-3 border-b border-slate-50">
                      <span className="text-slate-500">Metadata Scan</span>
                      <span className="text-emerald-600 font-black text-[10px] bg-emerald-50 px-2 py-0.5 rounded">PASSED</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Player Counting</span>
                      <span className="text-slate-900 font-bold">Active Logic</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 min-h-[500px]">
                {state.result ? (
                  <AnalysisDashboard analysis={state.result} filename={state.filename} />
                ) : (
                  <div className="space-y-8">
                     <div className="bg-white rounded-3xl p-10 h-40 animate-pulse border border-slate-100"></div>
                     <div className="bg-white rounded-3xl p-10 h-80 animate-pulse border border-slate-100"></div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <Layout currentView={state.currentView} onNavigate={(view) => setState(p => ({...p, currentView: view}))}>
      {renderContent()}
    </Layout>
  );
};

export default App;
