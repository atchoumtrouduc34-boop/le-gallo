
import React, { useState, useRef, useEffect } from 'react';
import { DailyQuote, UserProfile } from '../types';
import { Share2, RefreshCw, Quote, Hash, Play, Square, Loader2, Volume2, Instagram, ExternalLink, Sparkles } from 'lucide-react';
import { generateQuoteAudio } from '../services/geminiService';

interface DailyQuoteViewProps {
  quote: DailyQuote;
  user: UserProfile;
  onRefresh: () => void;
}

// Helper to decode base64 string to byte array
const decodeBase64 = (base64: string) => {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
};

// Manual PCM Decoder for Gemini raw audio (16-bit PCM, 24kHz)
async function decodePCM(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number = 24000,
  numChannels: number = 1
): Promise<AudioBuffer> {
  if (data.length % 2 !== 0) {
    data = data.slice(0, data.length - 1);
  }
  
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const DailyQuoteView: React.FC<DailyQuoteViewProps> = ({ quote, user, onRefresh }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const musicRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  
  useEffect(() => {
    return () => {
      stopExperience();
    };
  }, [quote]);

  useEffect(() => {
    if (videoRef.current) {
        videoRef.current.load();
    }
  }, [quote.theme]);

  const getVideoSource = (theme: string) => {
    switch (theme) {
      case 'solar': 
        // Bright Sunrise / Sunflowers
        return 'https://cdn.pixabay.com/video/2020/08/02/46113-447558458_tiny.mp4';
      case 'vibrant': 
        // Colorful Abstract / Paint
        return 'https://cdn.pixabay.com/video/2019/05/13/23564-336368834_tiny.mp4';
      case 'serene': 
        // Blue sky / Clouds / Calm nature
        return 'https://cdn.pixabay.com/video/2020/07/03/43767-439989000_tiny.mp4';
      case 'festive': 
        // Sparkles / Celebration lights
        return 'https://cdn.pixabay.com/video/2023/11/22/189995-887580909_tiny.mp4';
      default: 
        return 'https://cdn.pixabay.com/video/2020/08/02/46113-447558458_tiny.mp4';
    }
  };

  const stopExperience = () => {
    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.stop();
      } catch (e) {}
      sourceNodeRef.current = null;
    }
    if (musicRef.current) {
      musicRef.current.pause();
      musicRef.current.currentTime = 0;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
        audioContextRef.current = null;
    }
    setIsPlaying(false);
  };

  const playExperience = async () => {
    if (isPlaying) {
      stopExperience();
      return;
    }

    setIsGeneratingAudio(true);

    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContext();
      audioContextRef.current = ctx;
      
      // Motivating Music (Starts during generation)
      if (musicRef.current) {
        musicRef.current.volume = 0.25; // Background volume for voice
        try {
            await musicRef.current.play();
        } catch (e) {
            console.warn("Autoplay blocked", e);
        }
      }

      const base64Audio = await generateQuoteAudio(`${quote.content}. ${quote.explanation}`);
      
      if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
          return;
      }

      const audioBytes = decodeBase64(base64Audio);
      const audioBuffer = await decodePCM(audioBytes, audioContextRef.current, 24000, 1);
      
      const source = audioContextRef.current.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContextRef.current.destination);
      
      source.onended = () => {
        if (musicRef.current) {
           musicRef.current.volume = 0.5; // Swell music for motivation effect
           setTimeout(() => {
             if(!musicRef.current) return;
             let vol = musicRef.current.volume;
             const fadeOut = setInterval(() => {
               if (vol > 0.05) {
                 vol -= 0.05;
                 if (musicRef.current) musicRef.current.volume = vol;
               } else {
                 clearInterval(fadeOut);
                 stopExperience();
               }
             }, 200);
           }, 3000); // Let the music play a bit longer after speech
        } else {
            stopExperience();
        }
      };

      sourceNodeRef.current = source;
      source.start();
      setIsPlaying(true);

    } catch (error) {
      console.error("Error playing audio:", error);
      stopExperience();
    } finally {
      setIsGeneratingAudio(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto w-full p-4 flex flex-col items-center justify-center min-h-[80vh]">
      
      {/* Motivational Epic Music */}
      <audio ref={musicRef} src="https://cdn.pixabay.com/audio/2022/08/02/audio_884fe92c21.mp3" loop preload="auto" />

      <div className="w-full flex justify-between items-center mb-6 px-2">
        <div>
          <h2 className="text-zinc-400 text-sm font-medium">Bonjour, {user.name}</h2>
          <p className="text-xs text-amber-400 uppercase tracking-wider mt-0.5 font-bold">Énergie du Jour</p>
        </div>
        <div className="flex gap-2">
            <button 
            onClick={onRefresh}
            className="p-2 bg-zinc-900 rounded-full hover:bg-zinc-800 transition-colors text-amber-400"
            title="Nouveau tirage"
            >
            <RefreshCw size={18} />
            </button>
        </div>
      </div>

      {/* Main Card */}
      <div className="relative w-full perspective-1000">
        <div className={`relative w-full h-[500px] rounded-3xl overflow-hidden shadow-2xl shadow-amber-500/10 transition-all duration-500 animate-slide-up group`}>
          
          {/* Video Background */}
          <div className="absolute inset-0 bg-zinc-900">
            <video 
                ref={videoRef}
                src={getVideoSource(quote.theme)} 
                className="w-full h-full object-cover opacity-80 group-hover:opacity-90 transition-opacity duration-700"
                autoPlay 
                loop 
                muted 
                playsInline 
            />
            {/* Gradient Overlay - Warm & Bright */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />
          </div>

          <div className="relative z-10 p-8 h-full flex flex-col justify-between">
            
            <div className="flex justify-between items-start">
                 <div className="opacity-90 text-white drop-shadow-lg">
                   <Sparkles size={32} />
                 </div>
                 
                 {/* Play Button */}
                 <button 
                    onClick={playExperience}
                    disabled={isGeneratingAudio}
                    className={`group/btn flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all backdrop-blur-md border border-white/20 shadow-lg ${
                        isPlaying 
                        ? 'bg-amber-500 text-white hover:bg-amber-600' 
                        : 'bg-white/20 text-white hover:bg-white/40'
                    }`}
                 >
                    {isGeneratingAudio ? (
                        <Loader2 size={16} className="animate-spin" />
                    ) : isPlaying ? (
                        <Square size={16} fill="currentColor" />
                    ) : (
                        <Play size={16} fill="currentColor" />
                    )}
                    <span>{isPlaying ? 'STOP' : 'MOTIVATION'}</span>
                  </button>
            </div>

            <div className="my-auto text-center">
                <h1 className="text-3xl md:text-4xl font-extrabold text-white leading-tight mb-6 drop-shadow-lg">
                    "{quote.content}"
                </h1>
            </div>

            <div>
              <div className="flex flex-wrap gap-2 mb-6 justify-center">
                {quote.tags.map((tag, i) => (
                  <span key={i} className="text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-white/90 text-amber-600 shadow-sm">
                    #{tag}
                  </span>
                ))}
              </div>

              <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
                <div className="flex items-center gap-2 mb-2">
                    <span className="w-2 h-2 bg-amber-400 rounded-full animate-pulse"></span>
                    <p className="text-xs text-white uppercase tracking-widest font-bold">L'Action Joyeuse</p>
                </div>
                <p className="text-white text-sm leading-relaxed font-medium drop-shadow-md">
                  {quote.explanation}
                </p>
              </div>

              <div className="flex justify-center items-center mt-4">
                 <span className="text-xs font-bold text-white/80 uppercase tracking-widest">
                   {quote.author}
                 </span>
              </div>
            </div>

          </div>
        </div>
      </div>

      <p className="mt-8 text-center text-zinc-500 text-xs max-w-xs">
         Rayonnez chaque jour.
      </p>

    </div>
  );
};

export default DailyQuoteView;
