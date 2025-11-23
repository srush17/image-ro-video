import React, { useState, useRef, useEffect } from 'react';
import { Upload, Film, AlertCircle, Loader2, Sparkles, Image as ImageIcon, Video as VideoIcon, Aperture } from 'lucide-react';
import { generateVideo, generateImage } from '../services/geminiService';
import { VideoGenerationState } from '../types';

type Mode = 'IMAGE' | 'VIDEO';

const Generator: React.FC = () => {
  // Set default mode to IMAGE as per request
  const [mode, setMode] = useState<Mode>('IMAGE');
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>("");
  const [state, setState] = useState<VideoGenerationState>({ status: 'idle' });
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Animation State for Stop Motion
  const [animationFrames, setAnimationFrames] = useState<string[]>([]);
  const [currentFrameIndex, setCurrentFrameIndex] = useState(0);

  // Handle Stop Motion Animation Loop
  useEffect(() => {
    if (animationFrames.length > 0) {
      const interval = setInterval(() => {
        setCurrentFrameIndex(prev => (prev + 1) % animationFrames.length);
      }, 350); // Speed of animation (frames per ms)
      return () => clearInterval(interval);
    }
  }, [animationFrames]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedImage(file);
      setImagePreview(URL.createObjectURL(file));
      setState({ status: 'idle' });
      setAnimationFrames([]);
    }
  };

  const handleGenerate = async () => {
    if (!selectedImage || !prompt) return;

    setState({ status: 'generating', progress: 0 });
    setAnimationFrames([]);

    const progressInterval = setInterval(() => {
      setState(prev => {
        if (prev.status !== 'generating') return prev;
        const nextProgress = (prev.progress || 0) + (Math.random() * 5);
        return { ...prev, progress: Math.min(nextProgress, 95) };
      });
    }, 800);

    try {
      let resultUrl;
      if (mode === 'VIDEO') {
        resultUrl = await generateVideo(selectedImage, prompt);
      } else {
        resultUrl = await generateImage(selectedImage, prompt);
      }
      
      clearInterval(progressInterval);

      // Check for Stop Motion Protocol
      if (resultUrl.startsWith('STOP_MOTION::')) {
        const jsonStr = resultUrl.replace('STOP_MOTION::', '');
        const frames = JSON.parse(jsonStr);
        // Prepend data URI prefix to all frames
        const processedFrames = frames.map((f: string) => `data:image/png;base64,${f}`);
        setAnimationFrames(processedFrames);
        setState({ status: 'success', resultUrl: 'STOP_MOTION_ACTIVE', progress: 100 });
      } else {
        setState({ status: 'success', resultUrl: resultUrl, progress: 100 });
      }

    } catch (error: any) {
      clearInterval(progressInterval);
      setState({ 
        status: 'error', 
        error: error.message || "Failed to generate. Please try again."
      });
    }
  };

  // Determines what to display in the output box
  const renderOutput = () => {
    if (state.status === 'success') {
      if (animationFrames.length > 0) {
        // STOP MOTION RENDER
        return (
          <div className="w-full h-full relative overflow-hidden bg-black">
             <img 
               src={animationFrames[currentFrameIndex]} 
               alt={`Frame ${currentFrameIndex}`} 
               className="w-full h-full object-contain"
             />
             <div className="absolute top-4 left-4 bg-red-600/90 backdrop-blur px-3 py-1.5 rounded-lg text-xs font-mono text-white font-bold flex items-center gap-2 border border-red-500/50 shadow-lg">
                <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                AI MOTION GENERATED
             </div>
             <div className="absolute bottom-4 left-4 text-white/50 text-[10px] font-mono bg-black/50 px-2 py-1 rounded">
               FRAME: {currentFrameIndex + 1}/{animationFrames.length}
             </div>
          </div>
        );
      } else if (mode === 'VIDEO' && state.resultUrl && !state.resultUrl.startsWith('data:')) {
        // REAL VIDEO RENDER (Veo)
        return (
          <video 
            src={state.resultUrl} 
            controls 
            autoPlay 
            loop 
            className="w-full h-full object-contain bg-black"
          />
        );
      } else {
        // IMAGE RENDER
        return (
           <img 
            src={state.resultUrl} 
            alt="Generated Result" 
            className="w-full h-full object-contain bg-black"
          />
        );
      }
    }
    
    // LOADING STATE
    if (state.status === 'generating') {
      return (
        <div className="text-center space-y-6">
          <div className="relative w-24 h-24 mx-auto">
            <div className="absolute inset-0 border-4 border-slate-800 rounded-full"></div>
            <div className={`absolute inset-0 border-t-4 rounded-full animate-spin ${mode === 'VIDEO' ? 'border-violet-500' : 'border-teal-500'}`}></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xs font-mono text-slate-500">{Math.round(state.progress || 0)}%</span>
            </div>
          </div>
          <div>
            <h4 className="text-white font-medium text-lg animate-pulse">
                {mode === 'VIDEO' ? 'Synthesizing Movement' : 'Rendering Scene'}
            </h4>
            <p className="text-slate-500 text-sm mt-2">
              {mode === 'VIDEO' ? 'Generating frames and motion vectors...' : 'Applying physics and lighting transformations...'}
            </p>
          </div>
        </div>
      );
    }

    // IDLE STATE
    return (
      <div className="text-center text-slate-600 space-y-6 max-w-sm px-6">
         <div className="w-32 h-32 rounded-full bg-slate-900/50 mx-auto flex items-center justify-center border-2 border-dashed border-slate-800">
           {mode === 'VIDEO' ? <VideoIcon size={48} className="ml-2 opacity-20" /> : <ImageIcon size={48} className="opacity-20" />}
         </div>
         <div>
           <p className="text-slate-400 font-medium">Ready to Generate</p>
           <p className="text-sm mt-2 opacity-60">Upload an image and enter a prompt to see the results here.</p>
         </div>
      </div>
    );
  };

  return (
    <div id="generator" className="w-full max-w-7xl mx-auto px-4 py-16">
      <div className="text-center mb-12">
        <h2 className="text-5xl font-bold mb-4 brand-font tracking-tight text-white">
          {mode === 'IMAGE' ? 'Image Remix' : 'Motion Studio'}
        </h2>
        <p className="text-slate-400 max-w-2xl mx-auto text-lg font-light">
          {mode === 'IMAGE' 
            ? "Reimagine your photos with Gemini 2.5 Flash. Change backgrounds, styles, and more."
            : "Transform static photography into real dynamic motion using AI."}
        </p>
      </div>

      {/* Mode Tabs */}
      <div className="flex justify-center mb-12">
        <div className="bg-slate-900/60 backdrop-blur-xl p-1.5 rounded-2xl border border-slate-800 flex space-x-2">
          <button
            onClick={() => { setMode('IMAGE'); setState({ status: 'idle' }); setAnimationFrames([]); }}
            className={`px-8 py-3 rounded-xl flex items-center space-x-3 font-bold transition-all duration-300 ${
              mode === 'IMAGE' 
                ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-teal-500/20' 
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <ImageIcon size={20} />
            <span>Image to Image</span>
          </button>
          <button
            onClick={() => { setMode('VIDEO'); setState({ status: 'idle' }); setAnimationFrames([]); }}
            className={`px-8 py-3 rounded-xl flex items-center space-x-3 font-bold transition-all duration-300 ${
              mode === 'VIDEO' 
                ? 'bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/20' 
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <VideoIcon size={20} />
            <span>Image to Video</span>
          </button>
        </div>
      </div>

      <div className="glass-panel rounded-[2rem] p-8 lg:p-10 shadow-2xl border border-white/5">
        <div className="flex flex-col lg:flex-row gap-10">
          
          {/* Input Section */}
          <div className="flex-1 space-y-8">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center text-xs">1</span>
                  Upload Source
                </label>
              </div>
              
              <div 
                className={`border-2 border-dashed rounded-2xl h-72 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 overflow-hidden relative group ${
                  imagePreview ? 'border-violet-500/30 bg-slate-950' : 'border-slate-700 hover:border-violet-500/50 hover:bg-slate-900/50'
                }`}
                onClick={() => fileInputRef.current?.click()}
              >
                {imagePreview ? (
                  <>
                    <img src={imagePreview} alt="Preview" className="w-full h-full object-contain opacity-80 group-hover:opacity-40 transition-opacity" />
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="bg-slate-900/80 px-4 py-2 rounded-full text-white font-medium flex items-center gap-2">
                        <Upload size={16} /> Change Image
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-center p-6">
                    <div className="w-20 h-20 bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-400 group-hover:text-violet-400 group-hover:scale-110 transition-all">
                      <Upload size={32} />
                    </div>
                    <p className="text-slate-200 font-medium text-lg">Drop your photo here</p>
                    <p className="text-slate-500 text-sm mt-2">Supports high-res PNG/JPG</p>
                  </div>
                )}
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleImageUpload} 
                  accept="image/*" 
                  className="hidden" 
                />
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center text-xs">2</span>
                {mode === 'VIDEO' ? 'Motion Prompt' : 'Remix Prompt'}
              </label>
              <div className="relative">
                <textarea 
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={mode === 'VIDEO' 
                    ? "Describe the motion... e.g., The girl smiles naturally, wind blowing through hair, cinematic lighting." 
                    : "Describe the changes... e.g., Change the background to a magical forest, make the lighting warm and golden."}
                  className="w-full h-40 bg-slate-950/50 border border-slate-700 rounded-2xl p-5 text-white placeholder:text-slate-600 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none resize-none transition-all leading-relaxed"
                />
                <div className="absolute bottom-4 right-4 pointer-events-none opacity-50">
                  <Sparkles size={16} className={mode === 'VIDEO' ? 'text-violet-500' : 'text-teal-500'} />
                </div>
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={!selectedImage || !prompt || state.status === 'generating'}
              className={`w-full py-5 rounded-2xl font-bold text-lg tracking-wide flex items-center justify-center space-x-3 transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] ${
                !selectedImage || !prompt 
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                  : state.status === 'generating'
                    ? 'bg-slate-800 text-slate-300 cursor-wait'
                    : mode === 'VIDEO'
                      ? 'bg-gradient-to-r from-violet-600 to-indigo-600 hover:shadow-xl hover:shadow-violet-600/20 text-white'
                      : 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:shadow-xl hover:shadow-teal-600/20 text-white'
              }`}
            >
              {state.status === 'generating' ? (
                <>
                  <Loader2 className="animate-spin" size={24} />
                  <span>Generating... {Math.round(state.progress || 0)}%</span>
                </>
              ) : (
                <>
                  <Aperture size={24} />
                  <span>Generate {mode === 'VIDEO' ? 'Video' : 'Image'}</span>
                </>
              )}
            </button>
            
            {state.status === 'error' && (
              <div className="p-4 bg-red-900/20 border border-red-500/20 rounded-xl flex items-start space-x-3 text-red-300">
                <AlertCircle className="shrink-0 mt-1" size={18} />
                <p className="text-sm">{state.error}</p>
              </div>
            )}
          </div>

          {/* Output Section */}
          <div className="flex-1 bg-slate-950 rounded-2xl border border-slate-800 flex flex-col overflow-hidden min-h-[500px] shadow-inner">
            <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
              <h3 className="font-bold text-slate-300 flex items-center space-x-2">
                <Film size={18} />
                <span>Output Viewer</span>
              </h3>
              <div className="flex gap-2">
                {state.status === 'success' && (
                  <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 text-xs rounded-full font-bold tracking-wider border border-emerald-500/20">
                    COMPLETED
                  </span>
                )}
                {mode === 'VIDEO' && state.status === 'success' && <span className="px-3 py-1 bg-violet-500/10 text-violet-400 text-xs rounded-full font-bold border border-violet-500/10">AI MOTION</span>}
              </div>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center relative p-2 md:p-6 bg-black">
              <div className="w-full h-full rounded-xl overflow-hidden shadow-2xl border border-slate-800 relative group flex items-center justify-center bg-black">
                {renderOutput()}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Generator;