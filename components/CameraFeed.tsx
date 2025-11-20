import React, { useEffect, useRef, useState, useCallback } from 'react';

interface CameraFeedProps {
  isActive: boolean;
  onFrameCapture: (base64Image: string) => void;
  intervalMs?: number;
}

const CameraFeed: React.FC<CameraFeedProps> = ({ isActive, onFrameCapture, intervalMs = 2000 }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Start Camera
  useEffect(() => {
    const startCamera = async () => {
      try {
        const constraints = {
          video: {
            width: { ideal: 1280 },
            height: { ideal: 720 },
            facingMode: "environment" // Prefer back camera on mobile
          }
        };
        const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
        setError(null);
      } catch (err) {
        console.error("Error accessing camera:", err);
        setError("Could not access camera. Please ensure permissions are granted.");
      }
    };

    if (isActive && !stream) {
      startCamera();
    }

    // Cleanup function
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
        setStream(null);
      }
    };
  }, [isActive]); // Removed 'stream' from deps to prevent infinite re-creation if logic flaws exist

  // Capture Loop
  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval>;

    if (isActive && stream) {
      intervalId = setInterval(() => {
        if (videoRef.current && canvasRef.current) {
          const video = videoRef.current;
          const canvas = canvasRef.current;
          
          // Ensure video is playing and has dimensions
          if (video.readyState === 4) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
              
              // Compress to jpeg to reduce payload size
              const base64 = canvas.toDataURL('image/jpeg', 0.6).split(',')[1];
              onFrameCapture(base64);
            }
          }
        }
      }, intervalMs);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isActive, stream, onFrameCapture, intervalMs]);

  return (
    <div className="relative w-full h-full bg-black overflow-hidden flex items-center justify-center">
      {error ? (
        <div className="text-rose-500 p-4 text-center border border-rose-900 bg-rose-950/50 rounded max-w-md">
          <h3 className="font-bold mb-2">Camera Error</h3>
          <p>{error}</p>
        </div>
      ) : (
        <>
           {/* Video Element */}
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="absolute w-full h-full object-cover"
            style={{ transform: 'scaleX(1)' }} // Mirror effect can be confusing for ADAS, kept normal
          />
          
          {/* Hidden Canvas for processing */}
          <canvas ref={canvasRef} className="hidden" />
          
          {/* Grid Overlay for "Tech" feel */}
          <div className="absolute inset-0 pointer-events-none opacity-10" 
               style={{ 
                 backgroundImage: 'linear-gradient(rgba(6, 182, 212, 0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(6, 182, 212, 0.3) 1px, transparent 1px)',
                 backgroundSize: '40px 40px'
               }}>
          </div>
          
          {/* Vignette */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-slate-950/60 pointer-events-none"></div>
        </>
      )}
    </div>
  );
};

export default CameraFeed;