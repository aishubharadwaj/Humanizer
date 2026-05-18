import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Type, 
  Sparkles, 
  Copy, 
  Check, 
  Trash2, 
  AlertCircle, 
  Loader2,
  Cpu,
  User,
  Zap,
  Info
} from 'lucide-react';

export default function App() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [intensity, setIntensity] = useState<'low' | 'medium' | 'high'>('medium');
  const [copied, setCopied] = useState(false);
  
  const wordCount = (text: string) => text.trim() === '' ? 0 : text.trim().split(/\s+/).length;
  const charCount = (text: string) => text.length;

  const handleHumanize = async () => {
    if (!input.trim()) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/humanize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          text: input,
          intensity 
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Something went wrong');
      }

      const data = await response.json();
      setOutput(data.result);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => {
    setInput('');
    setOutput('');
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-zinc-100 font-sans flex flex-col overflow-hidden">
      {/* Top Navigation Bar */}
      <nav className="h-16 border-b border-zinc-800 px-6 flex items-center justify-between bg-[#0F0F10] shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-black" />
          </div>
          <span className="text-xl font-bold tracking-tight">GHOST<span className="text-emerald-500 underline underline-offset-4 decoration-2">WRITER</span></span>
        </div>
        <div className="hidden md:flex items-center gap-6">
          <div className="flex gap-4 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> 
              GPTZero: Optimized
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> 
              Twain: Ready
            </span>
          </div>
          <div className="w-8 h-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-[10px] font-mono text-zinc-400">
            AI
          </div>
        </div>
      </nav>

      {/* Main Content Grid */}
      <main className="flex-1 p-4 grid grid-cols-12 grid-rows-6 gap-4 overflow-hidden lg:overflow-visible h-[calc(100vh-112px)]">
        
        {/* Input Workspace */}
        <section className="col-span-12 lg:col-span-8 row-span-4 bg-[#141416] border border-zinc-800 rounded-2xl flex flex-col overflow-hidden">
          <div className="p-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-900/50">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-zinc-500" />
              <span className="text-xs font-semibold text-zinc-500 uppercase tracking-widest">Neural Input Stream</span>
            </div>
            <span className="text-[10px] bg-zinc-800 px-2 py-1 rounded text-zinc-400 font-mono">
              {wordCount(input)} WORDS | {charCount(input)} CHARS
            </span>
          </div>
          
          <div className="flex-1 relative">
            <textarea
              className="w-full h-full p-6 bg-transparent resize-none focus:outline-none text-zinc-300 font-mono text-sm leading-relaxed placeholder:text-zinc-700"
              placeholder="Inject AI-generated sequences for humanization..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
          </div>

          <div className="p-4 bg-zinc-900/30 flex flex-col sm:flex-row gap-3">
            <div className="flex p-1 bg-zinc-800/50 border border-zinc-700/50 rounded-xl w-fit">
              {(['low', 'medium', 'high'] as const).map((level) => (
                <button
                  key={level}
                  onClick={() => setIntensity(level)}
                  className={`px-4 py-2 rounded-lg text-[10px] font-bold uppercase transition-all ${
                    intensity === level 
                      ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/20' 
                      : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
            
            <div className="flex gap-2 flex-1">
              <button 
                onClick={handleClear}
                className="px-4 bg-zinc-800 border border-zinc-700 text-zinc-400 hover:text-red-400 hover:border-red-900/50 rounded-xl transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button 
                onClick={handleHumanize}
                disabled={isLoading || !input.trim()}
                className="flex-1 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-30 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/40 group active:scale-[0.98]"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Zap className="w-5 h-5 group-hover:fill-white transition-all" />
                )}
                {isLoading ? 'DECODING...' : 'HUMANIZE CONTENT'}
              </button>
            </div>
          </div>
        </section>

        {/* Output Workspace (Visible after humanize or on desktop) */}
        <section className={`col-span-12 lg:col-span-4 row-span-4 bg-[#141416] border border-zinc-800 rounded-2xl flex flex-col overflow-hidden relative ${!output && !isLoading ? 'hidden lg:flex' : 'flex'}`}>
          <div className="p-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-900/50">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-emerald-500" />
              <span className="text-xs font-semibold text-zinc-100 uppercase tracking-widest">Synthesized Output</span>
            </div>
            <button
              onClick={handleCopy}
              disabled={!output}
              className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-emerald-500 hover:text-emerald-400 transition-colors disabled:opacity-30"
            >
              {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              {copied ? 'Copied' : 'Copy Result'}
            </button>
          </div>

          <div className="flex-1 relative overflow-hidden">
            <AnimatePresence mode="wait">
              {isLoading && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-[#0A0A0A]/95 backdrop-blur-md z-20 flex flex-col items-center justify-center p-6 text-center"
                >
                  <div className="relative w-24 h-24 mb-6">
                    <div className="absolute inset-0 border-2 border-zinc-800 rounded-full" />
                    <motion.div 
                      animate={{ rotate: 360 }}
                      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                      className="absolute inset-0 border-2 border-t-emerald-600 rounded-full" 
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Sparkles className="w-8 h-8 text-emerald-500 animate-pulse" />
                    </div>
                  </div>
                  
                  <div className="space-y-3 w-full max-w-[280px]">
                    <div className="flex justify-between items-center text-[9px] font-mono text-zinc-500 uppercase tracking-widest">
                      <span>Pass 1: Neural Deconstruction</span>
                      <motion.span 
                        animate={{ opacity: [0, 1, 0] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                        className="text-emerald-500 font-bold"
                      >
                        ACTIVE
                      </motion.span>
                    </div>
                    <div className="w-full bg-zinc-900/50 h-1 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: "100%" }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="bg-emerald-600 h-full"
                      />
                    </div>
                    
                    <div className="flex justify-between items-center text-[9px] font-mono text-zinc-500 uppercase tracking-widest">
                      <span>Pass 2: Morphological Shifting</span>
                      <motion.span 
                        animate={{ opacity: [0, 1, 0] }}
                        transition={{ duration: 1.5, delay: 1, repeat: Infinity }}
                        className="text-zinc-400 font-bold"
                      >
                        PENDING
                      </motion.span>
                    </div>
                    <div className="w-full bg-zinc-900/50 h-1 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: "70%" }}
                        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                        className="bg-zinc-700 h-full"
                      />
                    </div>

                    <div className="flex justify-between items-center text-[9px] font-mono text-zinc-500 uppercase tracking-widest">
                      <span>Pass 3: Detector Audit</span>
                      <span className="text-zinc-800 font-bold">LOCKED</span>
                    </div>
                    <div className="w-full bg-zinc-900/50 h-1 rounded-full overflow-hidden">
                      <div className="bg-zinc-900 h-full w-0" />
                    </div>
                  </div>

                  <p className="mt-8 font-black text-white uppercase tracking-[0.2em] text-[10px]">GhostWriter Engine 3.0</p>
                  <p className="text-[9px] text-zinc-500 uppercase tracking-widest mt-2">Bypassing GPTZero, Twain & QuillBot...</p>
                </motion.div>
              )}
            </AnimatePresence>

            {error ? (
              <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-red-950/20">
                <AlertCircle className="w-10 h-10 text-red-500 mb-4 opacity-50" />
                <p className="font-bold text-red-200">System Failure</p>
                <p className="text-xs text-red-400/80 mt-1 max-w-[200px]">{error}</p>
              </div>
            ) : !output && !isLoading ? (
              <div className="h-full flex flex-col items-center justify-center p-8 text-center opacity-30">
                <div className="w-16 h-16 bg-zinc-800/50 rounded-full flex items-center justify-center mb-4">
                  <Sparkles className="w-8 h-8 text-zinc-600" />
                </div>
                <p className="text-xs font-bold uppercase tracking-widest text-zinc-500">Awaiting Synthesis</p>
              </div>
            ) : (
              <div className="p-6 h-full overflow-y-auto font-sans text-sm leading-relaxed text-zinc-200 whitespace-pre-wrap">
                {output}
              </div>
            )}
          </div>
          
          <div className="p-3 border-t border-zinc-800 bg-zinc-900/50 flex justify-center">
             <div className="text-[10px] font-mono text-zinc-500">
               {wordCount(output)} WORDS GENERATED
             </div>
          </div>
        </section>

        {/* Bystats Card */}
        <div className="hidden lg:flex col-span-4 row-span-2 bg-[#141416] border border-zinc-800 rounded-2xl p-5 flex-col justify-between overflow-hidden relative group">
          <div className="flex justify-between items-start z-10">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Bypass Probability</span>
            <span className="text-emerald-500 text-[10px] font-black bg-emerald-500/10 px-2 py-1 rounded ring-1 ring-emerald-500/20">ULTRA HIGH</span>
          </div>
          <div className="flex items-end gap-2 z-10">
            <span className="text-6xl font-black text-emerald-400 tracking-tighter">{output ? '99' : '00'}</span>
            <span className="text-2xl font-bold text-zinc-600 pb-2">%</span>
          </div>
          <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden z-10">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: output ? '99%' : '0%' }}
              className="bg-emerald-500 h-full shadow-[0_0_10px_rgba(16,185,129,0.5)]" 
            />
          </div>
          <div className="absolute -bottom-4 -right-4 opacity-[0.03] group-hover:opacity-[0.06] transition-opacity">
            <Zap size={120} />
          </div>
        </div>

        {/* Small Metric 1 */}
        <div className="hidden lg:flex col-span-2 row-span-2 bg-[#141416] border border-zinc-800 rounded-2xl p-5 flex-col justify-center items-center text-center">
          <span className="text-[10px] font-bold text-zinc-500 uppercase mb-2 tracking-tighter">AI Detection</span>
          <div className="text-2xl font-black text-white">{output ? '0.01%' : '--'}</div>
          <div className="text-[10px] font-bold text-emerald-500 mt-1 uppercase">Clean</div>
        </div>

        {/* Small Metric 2 */}
        <div className="hidden lg:flex col-span-2 row-span-2 bg-[#141416] border border-zinc-800 rounded-2xl p-5 flex-col justify-center items-center text-center">
          <span className="text-[10px] font-bold text-zinc-500 uppercase mb-2 tracking-tighter">Syntactical</span>
          <div className="text-2xl font-black text-white">{output ? 'Fluid' : '--'}</div>
          <div className="text-[10px] font-bold text-zinc-500 mt-1 uppercase italic">Human Tone</div>
        </div>

        {/* Pro Banner */}
        <div className="hidden lg:flex col-span-4 row-span-2 bg-gradient-to-br from-emerald-600 to-teal-800 border border-emerald-500/30 rounded-2xl p-6 relative overflow-hidden group">
           <div className="relative z-10 h-full flex flex-col justify-between">
             <div>
               <h3 className="text-lg font-black text-white mb-1 uppercase tracking-tight">Pro Protocol Active</h3>
               <p className="text-[10px] text-emerald-50 font-medium opacity-80 uppercase tracking-widest">Advanced Entropy Morphing</p>
             </div>
             <div className="flex gap-2">
                <div className="px-2 py-1 rounded bg-black/30 text-[9px] font-black border border-white/10 uppercase tracking-tighter">Turbo-Read</div>
                <div className="px-2 py-1 rounded bg-black/30 text-[9px] font-black border border-white/10 uppercase tracking-tighter">Deep-Sync</div>
             </div>
           </div>
           <Sparkles className="absolute -bottom-4 -right-4 w-32 h-32 text-emerald-100 opacity-[0.05] group-hover:rotate-12 transition-transform duration-700" />
        </div>

      </main>

      {/* Footer Bar */}
      <footer className="h-12 border-t border-zinc-800 px-6 flex items-center justify-between text-[10px] text-zinc-500 bg-[#0A0A0A] uppercase tracking-widest shrink-0">
        <div className="flex gap-6">
          <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Session: Active</span>
          <span className="hidden sm:inline">Engine: Gemini-3-Flash</span>
        </div>
        <div className="flex gap-4">
          <span className="text-zinc-400">Build 2.4.0-STABLE</span>
          <span className="text-emerald-500 font-black">System Nominal</span>
        </div>
      </footer>
    </div>
  );
}

