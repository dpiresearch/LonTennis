
import React, { useState } from 'react';
import { TennisAnalysis, StrokeAnalysis, RecommendedDrill } from '../types';
import { generateTennisVisualAid } from '../services/geminiService';

interface Props {
  analysis: TennisAnalysis;
  filename?: string | null;
}

const VisualAid: React.FC<{ prompt: string; youtubeLink?: string }> = ({ prompt, youtubeLink }) => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const url = await generateTennisVisualAid(prompt);
      setImageUrl(url);
    } catch (err: any) {
      alert("Failed to generate visual aid. " + err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="mt-4 space-y-3">
      <div className="flex flex-wrap gap-2">
        {youtubeLink && (
          <a 
            href={youtubeLink.startsWith('http') ? youtubeLink : `https://www.youtube.com/results?search_query=${encodeURIComponent(youtubeLink)}`}
            target="_blank" 
            rel="noopener noreferrer"
            className="inline-flex items-center px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700 transition-colors shadow-lg shadow-red-100"
          >
            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 24 24"><path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z"/></svg>
            Watch Examples
          </a>
        )}
        <button 
          onClick={handleGenerate}
          disabled={isGenerating}
          className="inline-flex items-center px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition-colors disabled:opacity-50 shadow-lg shadow-emerald-100"
        >
          {isGenerating ? (
            <>
              <svg className="animate-spin -ml-1 mr-2 h-3 w-3 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              Creating Diagram...
            </>
          ) : (
            <>
              <span className="mr-2">🎨</span> Generate Visual Aid
            </>
          )}
        </button>
      </div>

      {imageUrl && (
        <div className="rounded-xl overflow-hidden shadow-2xl border-4 border-white bg-slate-100 animate-in zoom-in-95 duration-500">
          <img src={imageUrl} alt="Tennis visual aid" className="w-full h-auto" />
          <div className="p-2 bg-slate-50 text-[10px] text-slate-400 text-center uppercase tracking-widest font-bold">
            AI Generated Technical Illustration
          </div>
        </div>
      )}
    </div>
  );
};

const StrokeCard: React.FC<{ stroke: StrokeAnalysis }> = ({ stroke }) => (
  <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
    <div className="flex justify-between items-start mb-4">
      <h4 className="text-xl font-bold text-slate-800">{stroke.strokeName}</h4>
      <div className={`px-3 py-1 rounded-full text-xs font-bold ${stroke.score > 80 ? 'bg-green-100 text-green-700' : stroke.score > 60 ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'}`}>
        Score: {stroke.score}/100
      </div>
    </div>
    
    <div className="grid md:grid-cols-3 gap-4 mb-4">
      <div className="bg-slate-50 p-3 rounded-lg">
        <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Preparation</p>
        <p className="text-sm text-slate-700">{stroke.mechanics.preparation}</p>
      </div>
      <div className="bg-slate-50 p-3 rounded-lg">
        <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Contact</p>
        <p className="text-sm text-slate-700">{stroke.mechanics.contactPoint}</p>
      </div>
      <div className="bg-slate-50 p-3 rounded-lg">
        <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Finish</p>
        <p className="text-sm text-slate-700">{stroke.mechanics.followThrough}</p>
      </div>
    </div>

    <div className="space-y-3 mb-6">
      <div>
        <h5 className="text-sm font-semibold text-green-600 mb-1 flex items-center">
          <span className="mr-1">✓</span> Strengths
        </h5>
        <ul className="text-sm text-slate-600 list-disc list-inside">
          {stroke.pros.map((p, i) => <li key={i}>{p}</li>)}
        </ul>
      </div>
      <div>
        <h5 className="text-sm font-semibold text-orange-600 mb-1 flex items-center">
          <span className="mr-1">!</span> To Improve
        </h5>
        <ul className="text-sm text-slate-600 list-disc list-inside">
          {stroke.cons.map((c, i) => <li key={i}>{c}</li>)}
        </ul>
      </div>
    </div>

    <div className="border-t border-slate-50 pt-4">
      <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2">Technical Reference</p>
      <VisualAid prompt={stroke.visualAidPrompt} youtubeLink={stroke.youtubeLink} />
    </div>
  </div>
);

export const AnalysisDashboard: React.FC<Props> = ({ analysis, filename }) => {
  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="bg-white rounded-2xl shadow-md p-8 border-t-4 border-emerald-500">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex-1">
            {filename && (
              <div className="mb-4 inline-flex items-center px-3 py-1 rounded-lg bg-slate-100 border border-slate-200 text-slate-500 text-xs font-medium truncate max-w-md">
                <svg className="w-3 h-3 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" /></svg>
                {filename}
              </div>
            )}
            <div className="flex items-center space-x-3 mb-2">
              <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-[10px] font-black rounded-full uppercase tracking-wider">
                Format: {analysis.gameType}
              </span>
              <span className="px-3 py-1 bg-slate-100 text-slate-600 text-[10px] font-black rounded-full uppercase tracking-wider">
                View: {analysis.cameraPerspective}
              </span>
            </div>
            <h2 className="text-3xl font-bold text-slate-900 mb-2">Coach's Summary</h2>
            <p className="text-slate-600 leading-relaxed italic">"{analysis.overview}"</p>
          </div>
          <div className="flex flex-col items-center justify-center bg-slate-50 rounded-2xl p-6 min-w-[160px] border border-slate-100">
            <span className="text-sm font-medium text-slate-400 uppercase tracking-widest mb-1">Overall Grade</span>
            <span className={`text-5xl font-black ${analysis.overallScore > 80 ? 'text-emerald-500' : analysis.overallScore > 60 ? 'text-blue-500' : 'text-orange-500'}`}>
              {analysis.overallScore}%
            </span>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-xl font-bold text-slate-800 flex items-center">
            <span className="bg-emerald-600 text-white p-1 rounded-md mr-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            </span>
            Technique Breakdown
          </h3>
          <div className="grid gap-6">
            {analysis.strokeAnalysis.map((stroke, i) => (
              <StrokeCard key={i} stroke={stroke} />
            ))}
          </div>
        </div>

        <div className="space-y-8">
          <section className="bg-slate-900 text-white rounded-2xl shadow-lg p-6">
            <h3 className="text-lg font-bold mb-4 flex items-center text-emerald-400">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" /></svg>
              Tactical Insights
            </h3>
            <div className="space-y-4">
              {analysis.tactics.map((t, i) => (
                <div key={i} className="bg-white/10 rounded-lg p-4 border border-white/10">
                  <p className="text-xs font-bold text-emerald-300 uppercase mb-1">{t.situation}</p>
                  <p className="text-sm font-medium mb-2">{t.advice}</p>
                  <p className="text-xs text-slate-400 italic">Impact: {t.impact}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
              <svg className="w-5 h-5 mr-2 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
              Prescribed Drills
            </h3>
            <div className="space-y-6">
              {analysis.drills.map((drill, i) => (
                <div key={i} className="group pb-6 last:pb-0 border-b last:border-0 border-slate-100">
                  <h4 className="font-bold text-slate-800 group-hover:text-emerald-600 transition-colors">{drill.title}</h4>
                  <p className="text-sm text-slate-500 mb-1">Focus: {drill.focus}</p>
                  <p className="text-sm text-slate-600 mb-3">{drill.description}</p>
                  <VisualAid prompt={drill.visualAidPrompt} />
                </div>
              ))}
            </div>
          </section>

          <section className="bg-amber-50 rounded-2xl border border-amber-200 p-6">
            <h3 className="text-lg font-bold text-amber-900 mb-3">Key Action Items</h3>
            <ul className="space-y-2">
              {analysis.keyActionItems.map((item, i) => (
                <li key={i} className="flex items-start text-sm text-amber-800">
                  <span className="mr-2 font-bold text-amber-500">•</span>
                  {item}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
};
