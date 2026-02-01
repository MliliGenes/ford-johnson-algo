
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  ChevronRight, 
  ChevronLeft, 
  Info, 
  Hash, 
  Cpu,
  List,
  Activity,
  Code,
  BookOpen
} from 'lucide-react';
import { StepType, StateSnapshot } from './types';
import { createAlgorithmTrace, generateJacobsthal } from './utils/algorithm';

const DEFAULT_INPUT = [23, 10, 10, 97, 42, 32, 40, 84, 29, 26, 66, 96, 57, 13, 46, 30, 91, 48, 11];

const App: React.FC = () => {
  const [inputStr, setInputStr] = useState(DEFAULT_INPUT.join(' '));
  const [snapshots, setSnapshots] = useState<StateSnapshot[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(800);

  const jacobsthalSeq = useMemo(() => generateJacobsthal(100).slice(1, 10), []);

  const handleReset = useCallback(() => {
    const numbers = inputStr.trim().split(/\s+/).map(s => parseInt(s.trim())).filter(n => !isNaN(n));
    if (numbers.length < 2) return;
    const trace = createAlgorithmTrace(numbers);
    setSnapshots(trace);
    setCurrentIndex(0);
    setIsPlaying(false);
  }, [inputStr]);

  const handleRandomize = () => {
    const random = Array.from({ length: 12 }, () => Math.floor(Math.random() * 100));
    setInputStr(random.join(' '));
  };

  useEffect(() => {
    handleReset();
  }, [handleReset]);

  useEffect(() => {
    let timer: number;
    if (isPlaying && currentIndex < snapshots.length - 1) {
      timer = window.setTimeout(() => {
        setCurrentIndex(prev => prev + 1);
      }, playbackSpeed);
    } else if (currentIndex >= snapshots.length - 1) {
      setIsPlaying(false);
    }
    return () => clearTimeout(timer);
  }, [isPlaying, currentIndex, snapshots.length, playbackSpeed]);

  const current = snapshots[currentIndex];

  if (!current) return <div className="p-8 text-center bg-black text-white min-h-screen font-sans">Initializing...</div>;

  return (
    <div className="min-h-screen bg-black text-white flex flex-col font-sans selection:bg-white selection:text-black">
      {/* Header */}
      <header className="bg-black border-b border-white px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="bg-white p-2 rounded-none text-black">
            <Cpu size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Ford-Johnson <span className="underline decoration-1 underline-offset-4">Sort</span></h1>
            <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">Minimalist Visualizer</p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-zinc-900 p-1 rounded-none border border-white">
          <button 
            onClick={() => setCurrentIndex(0)}
            className="p-2.5 hover:bg-white hover:text-black transition-all text-zinc-400"
            title="Restart"
          >
            <RotateCcw size={18} />
          </button>
          <div className="w-[1px] h-6 bg-white mx-1"></div>
          <button 
            onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
            className="p-2.5 hover:bg-white hover:text-black transition-all text-zinc-400 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-zinc-400"
            disabled={currentIndex === 0}
          >
            <ChevronLeft size={20} />
          </button>
          <button 
            onClick={() => setIsPlaying(!isPlaying)}
            className={`px-5 py-2 transition-all flex items-center gap-2 font-black text-xs tracking-tighter border border-white ${
              isPlaying ? 'bg-black text-white hover:bg-zinc-800' : 'bg-white text-black hover:bg-zinc-200'
            }`}
          >
            {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
            {isPlaying ? 'PAUSE' : 'RESUME'}
          </button>
          <button 
            onClick={() => setCurrentIndex(prev => Math.min(snapshots.length - 1, prev + 1))}
            className="p-2.5 hover:bg-white hover:text-black transition-all text-zinc-400 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-zinc-400"
            disabled={currentIndex === snapshots.length - 1}
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Left Sidebar (Controls) */}
        <aside className="w-full lg:w-72 border-r border-white bg-black p-5 overflow-y-auto space-y-6 flex-shrink-0">
          <section>
            <h2 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-4 flex items-center gap-2">
              <List size={14} /> Dataset
            </h2>
            <div className="space-y-3">
              <textarea
                value={inputStr}
                onChange={(e) => setInputStr(e.target.value)}
                className="w-full p-3 bg-black border border-white rounded-none mono text-xs text-white focus:outline-none min-h-[100px] transition-all"
                placeholder="Numbers separated by spaces..."
              />
              <div className="flex gap-2">
                <button 
                  onClick={handleRandomize}
                  className="flex-1 px-3 py-2 bg-black hover:bg-white hover:text-black text-white rounded-none text-[10px] font-black transition-all border border-white uppercase tracking-widest"
                >
                  Random
                </button>
                <button 
                  onClick={handleReset}
                  className="flex-1 px-3 py-2 bg-white text-black hover:bg-zinc-200 rounded-none text-[10px] font-black transition-all border border-white uppercase tracking-widest"
                >
                  Apply
                </button>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-4 flex items-center gap-2">
              <Activity size={14} /> Analytics
            </h2>
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-black p-3 rounded-none border border-white">
                <div className="text-[9px] text-zinc-400 font-bold mb-1 uppercase tracking-tight">Compares</div>
                <div className="text-xl font-black text-white mono">{current.comparisonCount}</div>
              </div>
              <div className="bg-black p-3 rounded-none border border-white">
                <div className="text-[9px] text-zinc-400 font-bold mb-1 uppercase tracking-tight">Nodes</div>
                <div className="text-xl font-black text-white mono">{current.input.length}</div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-4 flex items-center gap-2">
              <Hash size={14} /> Jacobsthal
            </h2>
            <div className="grid grid-cols-5 gap-1.5">
              {jacobsthalSeq.map((val, idx) => (
                <div key={idx} className="flex flex-col items-center">
                  <div className={`w-full h-8 flex items-center justify-center border text-[10px] font-bold font-mono transition-all ${
                    current.currentJacobsthal === val ? 'bg-white text-black' : 'bg-black border-zinc-800 text-zinc-600'
                  }`}>
                    {val}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </aside>

        {/* Visualization Area */}
        <main className="flex-1 p-6 md:p-8 lg:p-12 overflow-y-auto space-y-16 bg-black scroll-smooth">
          
          {/* Step 1 & 2: Pairs View */}
          {(current.stepType === StepType.PAIRING || current.stepType === StepType.SORT_PAIRS) && (
            <div className="space-y-8 max-w-5xl mx-auto">
              <div className="flex items-center gap-4">
                <div className="h-[1px] flex-1 bg-white opacity-20"></div>
                <h3 className="text-xs font-black text-white uppercase tracking-[0.3em]">Phase 1: Pairing</h3>
                <div className="h-[1px] flex-1 bg-white opacity-20"></div>
              </div>
              
              <div className="flex flex-wrap justify-center gap-6">
                {current.pairs.map((pair, idx) => (
                  <div key={pair.id} className="group relative flex flex-col items-center p-5 bg-black rounded-none border border-zinc-700 hover:border-white transition-all">
                    <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-black border border-white px-3 py-0.5 text-[8px] font-black text-white uppercase tracking-widest">Pair {idx + 1}</span>
                    <div className="flex items-center gap-4 mt-1">
                      <div className="flex flex-col items-center gap-1">
                        <div className="w-12 h-12 flex items-center justify-center bg-black text-white border border-white rounded-none text-base font-black">
                          {pair.small}
                        </div>
                        <span className="text-[8px] font-black text-white/60 uppercase">Small</span>
                      </div>
                      <div className="w-3 h-[1px] bg-white"></div>
                      <div className="flex flex-col items-center gap-1">
                        <div className="w-12 h-12 flex items-center justify-center bg-white text-black border border-white rounded-none text-base font-black">
                          {pair.big}
                        </div>
                        <span className="text-[8px] font-black text-white/60 uppercase">Big</span>
                      </div>
                    </div>
                  </div>
                ))}
                {current.straggler !== null && (
                  <div className="flex flex-col items-center p-5 bg-black border border-dashed border-zinc-600">
                    <span className="text-[9px] text-white font-black mb-2 uppercase tracking-widest">Straggler</span>
                    <div className="w-12 h-12 flex items-center justify-center bg-zinc-900 text-white rounded-none text-base font-black border border-zinc-700">
                      {current.straggler}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Step 3-6: Chain & Pend View */}
          {(current.stepType !== StepType.PAIRING && current.stepType !== StepType.SORT_PAIRS && current.stepType !== StepType.INITIAL) && (
            <div className="space-y-24 max-w-6xl mx-auto">
              {/* Main Chain */}
              <div className="space-y-10">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-8 bg-white"></div>
                    <h3 className="text-lg font-black text-white uppercase tracking-tighter">Main Chain</h3>
                  </div>
                  <div className="flex gap-2">
                    <div className="text-[9px] font-black text-black bg-white border border-white px-3 py-1 uppercase tracking-widest">
                      {current.mainChain.length} Elements
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-x-12 gap-y-24 items-center justify-center py-6">
                  {current.mainChain.map((val, idx) => {
                    const isInRange = current.searchRange && idx >= current.searchRange[0] && idx <= current.searchRange[1];
                    return (
                      <div key={`chain-${val}-${idx}`} className="flex items-center group/node">
                        <div className="relative">
                          <div className={`w-14 h-14 flex items-center justify-center border-2 transition-all duration-500 rounded-none font-black text-lg ${
                            isInRange 
                              ? 'bg-white text-black border-white scale-110 z-10' 
                              : 'bg-black border-zinc-800 text-white'
                          }`}>
                            {val}
                          </div>
                          {isInRange && (
                            <div className="absolute top-[calc(100%+1rem)] left-1/2 -translate-x-1/2 z-20">
                              <div className="bg-black text-white text-[8px] font-black px-2 py-0.5 border border-white uppercase tracking-widest whitespace-nowrap">
                                TARGET
                              </div>
                            </div>
                          )}
                        </div>
                        {idx < current.mainChain.length - 1 && (
                          <div className={`mx-3 h-[1px] w-6 transition-all duration-500 flex-shrink-0 ${
                            isInRange && current.searchRange && idx < current.searchRange[1] 
                              ? 'bg-white scale-x-125' 
                              : 'bg-zinc-800'
                          }`}></div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Insertion Pulse */}
              {current.insertingElement !== null && (
                <div className="relative overflow-hidden bg-white p-8 rounded-none border-4 border-black ring-4 ring-white flex flex-col md:flex-row items-center gap-8 group/pulse animate-in slide-in-from-bottom-4 duration-500">
                  <div className="text-center md:text-left flex-1 relative z-10">
                    <div className="inline-flex items-center gap-2 bg-black px-3 py-1 text-[9px] font-black text-white uppercase tracking-widest mb-3 border border-white">
                      <div className="w-1.5 h-1.5 bg-white animate-ping"></div>
                      Searching
                    </div>
                    <h4 className="text-black font-black text-2xl mb-2 tracking-tight uppercase">Position Discovery</h4>
                    <p className="text-black/70 text-sm leading-relaxed max-w-md font-medium">
                      Finding optimal location for element <span className="text-black font-black underline underline-offset-2">{current.insertingElement}</span> within theoretical bounds.
                    </p>
                  </div>
                  <div className="relative group shrink-0">
                    <div className="w-20 h-20 bg-black flex items-center justify-center text-white text-3xl font-black relative z-10 border-4 border-black ring-2 ring-black">
                      {current.insertingElement}
                    </div>
                  </div>
                </div>
              )}

              {/* Pend */}
              <div className="space-y-10">
                <div className="flex items-center gap-3 border-b border-white pb-4">
                  <div className="w-3 h-8 bg-zinc-600"></div>
                  <h3 className="text-lg font-black text-white uppercase tracking-tighter">Pending Pool <span className="text-zinc-500 ml-1">(Pend)</span></h3>
                </div>
                
                <div className="flex flex-wrap gap-6 justify-center py-4">
                  {current.pend.map((val, idx) => {
                    const isInserted = current.insertedIndices.includes(idx);
                    const isBeingInserted = current.insertingElement === val && !isInserted;
                    
                    return (
                      <div key={`pend-${val}-${idx}`} className="flex flex-col items-center gap-2">
                        <span className="text-[9px] text-zinc-500 font-black uppercase tracking-[0.2em]">P{idx}</span>
                        <div className={`w-14 h-14 flex items-center justify-center font-black text-lg transition-all duration-700 border-2 rounded-none ${
                          isInserted 
                            ? 'bg-black border-zinc-900 text-zinc-800' 
                            : isBeingInserted
                              ? 'bg-white text-black border-black scale-125 z-20 ring-4 ring-white'
                              : 'bg-black border-zinc-700 text-white hover:border-white'
                        }`}>
                          {val}
                        </div>
                      </div>
                    );
                  })}
                  {current.straggler !== null && (
                    <div className="flex flex-col items-center gap-2">
                      <span className="text-[9px] text-white font-black uppercase tracking-[0.2em]">Odd</span>
                      <div className={`w-14 h-14 flex items-center justify-center border-2 rounded-none font-black text-lg transition-all duration-700 ${
                        current.stepType === StepType.COMPLETED || (current.stepType === StepType.STRAGGLER && current.insertingElement === null)
                          ? 'bg-black border-zinc-900 text-zinc-800'
                          : 'bg-black border-white text-white'
                      }`}>
                        {current.straggler}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Initial State View */}
          {current.stepType === StepType.INITIAL && (
            <div className="flex flex-col items-center justify-center py-20 gap-12 text-center animate-in fade-in duration-1000">
              <div className="space-y-6 max-w-xl">
                <div className="inline-block px-5 py-2 bg-white text-black text-[10px] font-black uppercase tracking-[0.5em] mb-4">
                  Introduction
                </div>
                <h3 className="text-4xl font-black text-white leading-[1.05] tracking-tight uppercase">Theoretical <br/> Minimum <span className="underline underline-offset-8">Sort</span></h3>
                <p className="text-zinc-400 text-base leading-relaxed font-medium px-4">
                  The Ford-Johnson algorithm is a comparison sort that aims to perform the absolute minimum number of comparisons theoretically possible.
                </p>
              </div>
              
              <div className="flex flex-wrap justify-center gap-4 py-8 max-w-4xl">
                {current.input.slice(0, 10).map((val, i) => (
                  <div key={i} className="w-12 h-12 bg-black border-2 border-white rounded-none flex items-center justify-center font-black text-white text-lg shadow-none animate-bounce" style={{ animationDelay: `${i * 0.05}s` }}>
                    {val}
                  </div>
                ))}
                {current.input.length > 10 && <div className="w-12 h-12 flex items-center justify-center font-black text-zinc-600 text-2xl">...</div>}
              </div>

              <button 
                onClick={() => setIsPlaying(true)}
                className="group relative px-10 py-5 bg-white text-black rounded-none font-black text-lg hover:bg-zinc-200 transition-all transform hover:-translate-y-1 active:scale-95 overflow-hidden border-2 border-white"
              >
                <span className="relative flex items-center gap-4">
                  BEGIN SIMULATION <ChevronRight size={24} strokeWidth={3} />
                </span>
              </button>
            </div>
          )}

          {/* Completion State */}
          {current.stepType === StepType.COMPLETED && (
            <div className="relative max-w-xl mx-auto animate-in zoom-in duration-500">
              <div className="relative bg-black border border-white p-10 rounded-none text-center space-y-8">
                <div className="w-20 h-20 bg-white text-black flex items-center justify-center mx-auto">
                  <ChevronRight size={40} className="rotate-90" strokeWidth={3} />
                </div>
                <div className="space-y-3">
                  <h2 className="text-3xl font-black text-white uppercase tracking-tighter">Sequence Optimal</h2>
                  <p className="text-zinc-400 font-medium leading-relaxed">
                    Algorithm completed in <span className="text-white font-black underline decoration-2">{current.comparisonCount} comparisons</span>. <br/>
                    Matches the mathematical lower bound.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row justify-center gap-4 pt-4">
                  <button 
                    onClick={() => setCurrentIndex(0)}
                    className="px-8 py-3 bg-black text-white border border-white rounded-none font-black uppercase text-[10px] tracking-widest hover:bg-zinc-900 transition-all"
                  >
                    Reset Visual
                  </button>
                  <button 
                    onClick={handleRandomize}
                    className="px-8 py-3 bg-white text-black rounded-none font-black uppercase text-[10px] tracking-widest hover:bg-zinc-200 transition-all border border-white"
                  >
                    Try Random Set
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>

        {/* Right Aside (Educational Content) */}
        <aside className="w-full lg:w-96 border-l border-white bg-black p-6 overflow-y-auto space-y-8 flex-shrink-0">
          <section className="bg-zinc-900 p-6 rounded-none border border-white shadow-none">
            <h2 className="text-xs font-black text-white mb-4 flex items-center gap-2 uppercase tracking-[0.2em]">
              <BookOpen size={18} /> Explanation
            </h2>
            <div className="text-[10px] font-black text-black mb-2 uppercase tracking-widest bg-white inline-block px-3 py-1">
              {current.stepType}
            </div>
            <p className="text-sm text-zinc-300 leading-relaxed font-medium">
              {current.description}
            </p>
          </section>

          <section className="bg-zinc-900 p-6 rounded-none border border-white">
            <h2 className="text-xs font-black text-zinc-400 mb-4 flex items-center gap-2 uppercase tracking-[0.2em]">
              <Code size={18} /> Pseudocode
            </h2>
            <div className="p-4 bg-black rounded-none border border-zinc-800 overflow-x-auto">
              <pre className="mono text-[11px] leading-[1.6] text-zinc-400 whitespace-pre">
                {current.pseudoCode || "// No logic for this step"}
              </pre>
            </div>
            <p className="text-[10px] text-zinc-600 mt-4 font-bold italic">
              * Demonstration of logic for current visual step.
            </p>
          </section>

          <section className="p-6 border border-zinc-800">
            <h2 className="text-[10px] font-black text-zinc-600 uppercase tracking-widest mb-3 flex items-center gap-2">
              <Info size={14} /> Note
            </h2>
            <p className="text-[11px] text-zinc-600 leading-relaxed">
              Optimized for minimal comparisons, suitable for tasks where comparison costs are extreme.
            </p>
          </section>
        </aside>
      </div>

      {/* Speed Controller */}
      <div className="fixed bottom-8 right-8 bg-zinc-900 border border-white p-6 rounded-none shadow-none z-[60] flex flex-col items-center gap-4 backdrop-blur-xl group hover:bg-black transition-colors">
        <span className="text-[9px] font-black text-zinc-500 uppercase tracking-[0.4em] group-hover:text-white transition-colors">Speed</span>
        <div className="flex items-center gap-4">
           <span className="text-[10px] font-black text-zinc-600 uppercase tracking-tighter">Slower</span>
           <input 
            type="range" 
            min="100" 
            max="2000" 
            step="100"
            value={2100 - playbackSpeed}
            onChange={(e) => setPlaybackSpeed(2100 - parseInt(e.target.value))}
            className="w-32 h-1 bg-zinc-800 rounded-none appearance-none cursor-pointer accent-white border-none outline-none"
          />
          <span className="text-[10px] font-black text-white uppercase tracking-tighter">Faster</span>
        </div>
      </div>
    </div>
  );
};

export default App;
