import React, { useRef, useEffect, useState } from 'react';
import { Icons } from '../constants';

interface CameraCaptureProps {
  onCapture: (imageSrc: string) => void;
  onBack: () => void;
}

const CameraCapture: React.FC<CameraCaptureProps> = ({ onCapture, onBack }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string>('');
  const [flashOn, setFlashOn] = useState(false);
  const [supportsFlash, setSupportsFlash] = useState(false);

  useEffect(() => {
    let currentStream: MediaStream | null = null;

    const startCamera = async () => {
      try {
        // Try environment camera first
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
          audio: false,
        });
        
        currentStream = mediaStream;
        setStream(mediaStream);
        
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          // Important: waiting for loadedmetadata ensures video dimensions are available
          videoRef.current.onloadedmetadata = () => {
             videoRef.current?.play().catch(e => console.log("Play error", e));
          };
        }

        // Check for flash support
        const track = mediaStream.getVideoTracks()[0];
        const capabilities = track.getCapabilities ? track.getCapabilities() : {};
        if ('torch' in capabilities) {
          setSupportsFlash(true);
        }

      } catch (err) {
        console.error("Camera Access Error:", err);
        // Fallback: try any video camera if environment failed
        try {
            const fallbackStream = await navigator.mediaDevices.getUserMedia({ video: true });
            currentStream = fallbackStream;
            setStream(fallbackStream);
            if (videoRef.current) {
                videoRef.current.srcObject = fallbackStream;
                videoRef.current.play();
            }
        } catch (fallbackErr) {
            setError("Camera access denied or unavailable.");
        }
      }
    };

    startCamera();

    return () => {
      if (currentStream) {
        currentStream.getTracks().forEach(track => {
            track.stop();
        });
      }
    };
  }, []);

  const toggleFlash = async () => {
    if (!stream || !supportsFlash) return;
    const track = stream.getVideoTracks()[0];
    try {
      await track.applyConstraints({
        advanced: [{ torch: !flashOn } as any]
      });
      setFlashOn(!flashOn);
    } catch (e) {
      console.error("Flash toggle failed", e);
    }
  };

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Draw video to canvas
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // Turn off flash before unmounting if it was on
        if (flashOn) toggleFlash();

        const imageSrc = canvas.toDataURL('image/jpeg', 0.85);
        onCapture(imageSrc);
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onCapture(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col animate-fade-in">
      {/* Top Bar */}
      <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-center z-20 bg-gradient-to-b from-black/80 to-transparent">
        <button onClick={onBack} className="p-2 rounded-full bg-white/10 backdrop-blur-md text-white hover:bg-white/20 transition-all">
          <Icons.X />
        </button>
        <div className="bg-black/40 backdrop-blur-md px-4 py-1 rounded-full border border-white/10">
            <span className="text-xs font-medium text-emerald-400 tracking-widest uppercase flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                Live Scan
            </span>
        </div>
        {supportsFlash ? (
            <button 
            onClick={toggleFlash} 
            className={`p-2 rounded-full backdrop-blur-md transition-all ${flashOn ? 'bg-yellow-500 text-white shadow-[0_0_15px_rgba(234,179,8,0.5)]' : 'bg-white/10 text-white hover:bg-white/20'}`}
            >
            <Icons.Zap />
            </button>
        ) : (
            <div className="w-10"></div>
        )}
      </div>

      {/* Camera Viewfinder */}
      <div className="relative flex-1 bg-slate-900 flex items-center justify-center overflow-hidden rounded-b-[3rem]">
        {error ? (
          <div className="text-center p-8 z-10">
            <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4 text-red-500">
               <Icons.Camera />
            </div>
            <p className="text-slate-300 mb-6">{error}</p>
            <button onClick={() => fileInputRef.current?.click()} className="bg-white text-black px-6 py-2 rounded-full font-bold">
                Upload instead
            </button>
          </div>
        ) : (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
        
        {/* Scanning Overlay (Laser Effect) */}
        {!error && (
            <div className="absolute inset-0 pointer-events-none">
                {/* Darken corners for focus */}
                <div className="absolute inset-0 bg-radial-gradient-focus opacity-30"></div>
                
                {/* Center Frame */}
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-72 h-72 relative">
                        {/* Corners */}
                        <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-emerald-500 rounded-tl-3xl shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
                        <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-emerald-500 rounded-tr-3xl shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
                        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-emerald-500 rounded-bl-3xl shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
                        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-emerald-500 rounded-br-3xl shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
                        
                        {/* Laser Scan Line */}
                        <div className="absolute left-4 right-4 h-0.5 bg-red-500 shadow-[0_0_20px_rgba(239,68,68,1)] animate-scan"></div>
                        
                        {/* Grid lines (decorative) */}
                        <div className="absolute inset-0 opacity-20 border border-white/20 rounded-3xl"></div>
                        <div className="absolute top-1/2 left-0 right-0 h-[1px] bg-white/10"></div>
                        <div className="absolute left-1/2 top-0 bottom-0 w-[1px] bg-white/10"></div>
                    </div>
                </div>

                {/* Scan Text */}
                <div className="absolute bottom-10 left-0 right-0 text-center">
                    <p className="text-white/80 text-sm font-medium tracking-widest uppercase bg-black/40 backdrop-blur-md inline-block px-4 py-2 rounded-full border border-white/10">
                        Align food in frame
                    </p>
                </div>
            </div>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="h-44 bg-black flex items-center justify-around px-8 pb-8 pt-6">
        {/* Gallery Button */}
        <button 
            onClick={() => fileInputRef.current?.click()}
            className="w-14 h-14 rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden flex items-center justify-center text-slate-400 active:scale-95 transition-transform hover:bg-slate-800"
        >
            <Icons.Upload />
        </button>
        
        {/* Shutter Button */}
        <button
          onClick={captureImage}
          className="relative w-24 h-24 rounded-full border-4 border-white/20 flex items-center justify-center transition-all active:scale-95"
          aria-label="Take photo"
        >
          <div className="w-20 h-20 bg-white rounded-full border-[6px] border-black shadow-[0_0_30px_rgba(255,255,255,0.4)]"></div>
        </button>

        {/* Placeholder to balance layout */}
        <div className="w-14 h-14 opacity-0"></div>
      </div>
      
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept="image/*"
        onChange={handleFileUpload}
      />
      <canvas ref={canvasRef} className="hidden" />

      <style>{`
        @keyframes scan {
            0% { top: 5%; opacity: 0; }
            10% { opacity: 1; }
            90% { opacity: 1; }
            100% { top: 95%; opacity: 0; }
        }
        .animate-scan {
            animation: scan 2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        .bg-radial-gradient-focus {
            background: radial-gradient(circle, transparent 50%, rgba(0,0,0,0.8) 100%);
        }
      `}</style>
    </div>
  );
};

export default CameraCapture;