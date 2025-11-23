import React from 'react';
import { Video, Sparkles, ChevronDown } from 'lucide-react';
import Generator from './components/Generator';
import Creators from './components/Creators';
import { TAGLINE } from './constants';

const App: React.FC = () => {
  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col relative overflow-x-hidden font-sans">
      {/* Background Decoration */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-violet-900/10 blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-teal-900/10 blur-[120px]"></div>
      </div>

      {/* Main Content - Single Page Layout */}
      <main className="flex-1 flex flex-col pt-12">
        
        {/* HERO SECTION */}
        <section className="min-h-[80vh] flex flex-col items-center justify-center text-center px-4 relative pb-20">
          <div className="mb-8 relative">
             <div className="absolute -inset-1 bg-gradient-to-r from-violet-600 to-teal-600 rounded-full blur opacity-30 animate-pulse-slow"></div>
             <div className="relative bg-slate-950 border border-slate-800 rounded-full px-6 py-2 flex items-center space-x-2">
               <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
               {/* Updated Date */}
               <span className="text-xs font-bold tracking-widest uppercase text-slate-300">Final Year Project 2025-26</span>
             </div>
          </div>
          
          <h1 className="text-5xl md:text-8xl font-bold mb-8 tracking-tight brand-font leading-tight">
            <span className="block text-white mb-2">SrushSidTriv</span>
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 via-fuchsia-400 to-teal-400">Vision Studio</span>
          </h1>
          
          <p className="text-2xl md:text-3xl text-slate-300 mb-8 font-light tracking-wide max-w-3xl mx-auto">
            {TAGLINE}
          </p>
          
          <p className="text-slate-500 mb-12 max-w-xl mx-auto text-lg leading-relaxed">
            Experience the next generation of generative AI. Create realistic motion videos and remix images instantly.
          </p>

          <div className="flex flex-col md:flex-row gap-6 w-full max-w-md">
            <button 
              onClick={() => scrollToSection('generator')}
              className="flex-1 py-4 bg-white text-slate-950 rounded-xl font-bold text-lg hover:bg-slate-200 transition-colors flex items-center justify-center space-x-2 shadow-xl shadow-white/10 transform hover:-translate-y-1"
            >
              <Sparkles size={20} />
              <span>Start Creating</span>
            </button>
            <button 
               onClick={() => scrollToSection('creators')}
               className="flex-1 py-4 bg-slate-900/50 backdrop-blur-sm text-white rounded-xl font-bold text-lg hover:bg-slate-800 transition-colors flex items-center justify-center space-x-2 border border-slate-700 hover:border-slate-500"
            >
              <Video size={20} />
              <span>About Us</span>
            </button>
          </div>

          <div 
            className="absolute bottom-10 animate-bounce cursor-pointer text-slate-500 hover:text-white transition-colors"
            onClick={() => scrollToSection('creators')}
          >
            <ChevronDown size={32} />
          </div>
        </section>

        {/* CREATORS SECTION */}
        <Creators />

        {/* GENERATOR SECTION */}
        <section className="bg-slate-950 relative py-20 pb-40">
          <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-slate-800 to-transparent"></div>
          <Generator />
        </section>

      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12 bg-slate-950 text-slate-500">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center text-center md:text-left">
          <div className="mb-6 md:mb-0">
            <h4 className="text-2xl font-bold text-white mb-2 brand-font">SrushSidTriv Vision Studio</h4>
            <p className="text-sm tracking-wide">
              "Three minds. One motion."
            </p>
          </div>
          <div className="flex items-center space-x-8">
            <div className="text-center md:text-right">
               <p className="text-xs uppercase tracking-wider font-bold mb-2">Contact Team</p>
               <div className="flex flex-col md:flex-row gap-4 md:gap-8">
                  <a href="mailto:srushtibankar17@gamil.com" className="hover:text-violet-400 transition-colors text-sm font-medium">
                    srushtibankar17@gamil.com
                  </a>
                  <a href="https://instagram.com/srush_17_" target="_blank" rel="noopener noreferrer" className="hover:text-pink-400 transition-colors text-sm font-medium">
                    @srush_17_
                  </a>
               </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;