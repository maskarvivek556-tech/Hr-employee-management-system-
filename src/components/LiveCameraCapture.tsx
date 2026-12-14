import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, Check, RefreshCw, ShieldAlert, Video } from 'lucide-react';
import { Modal } from './Modal';

interface LiveCameraCaptureProps {
  isOpen: boolean;
  mode: 'check-in' | 'check-out';
  employeeName: string;
  onClose: () => void;
  onSubmitPhoto: (photoDataUrl: string) => void;
}

export const LiveCameraCapture: React.FC<LiveCameraCaptureProps> = ({
  isOpen,
  mode,
  employeeName,
  onClose,
  onSubmitPhoto,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraState, setCameraState] = useState<'initializing' | 'ready' | 'error'>('initializing');
  const [errorMessage, setErrorMessage] = useState('');
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const startCamera = useCallback(async () => {
    stopCamera();
    setCameraState('initializing');
    setErrorMessage('');
    setCapturedPhoto(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraState('error');
      setErrorMessage(
        'Live camera capture is not supported in this browser context. Attendance requires an active webcam over HTTPS or localhost.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraState('ready');
    } catch (err) {
      setCameraState('error');
      const msg = err instanceof Error ? err.message : '';
      if (msg.toLowerCase().includes('permission') || msg.toLowerCase().includes('denied')) {
        setErrorMessage(
          'Camera permission was denied. Please allow camera access in your browser settings to capture a live attendance photo.'
        );
      } else {
        setErrorMessage(
          'Unable to access your device camera. Ensure a camera is connected and not in use by another application.'
        );
      }
    }
  }, [stopCamera]);

  useEffect(() => {
    if (isOpen) {
      startCamera();
    } else {
      stopCamera();
      setCapturedPhoto(null);
    }
    return () => {
      stopCamera();
    };
  }, [isOpen, startCamera, stopCamera]);

  const handleCapture = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || cameraState !== 'ready') return;

    const width = video.videoWidth || 640;
    const height = video.videoHeight || 480;
    // Scale down smoothly to keep LocalStorage compact while staying crisp
    const targetWidth = Math.min(480, width);
    const targetHeight = Math.round((height / width) * targetWidth);

    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Mirror horizontally to match natural selfie preview
    ctx.translate(targetWidth, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, targetWidth, targetHeight);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.68);
    setCapturedPhoto(dataUrl);
    stopCamera();
  };

  const handleRetake = () => {
    startCamera();
  };

  const handleConfirm = () => {
    if (!capturedPhoto) return;
    stopCamera();
    onSubmitPhoto(capturedPhoto);
  };

  const actionLabel = mode === 'check-in' ? 'Complete Check In' : 'Complete Check Out';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === 'check-in' ? 'Live Camera Verification — Check In' : 'Live Camera Verification — Check Out'}
      subtitle={`Capturing live verification photo for ${employeeName}. Gallery uploads are disabled.`}
      size="md"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            Cancel
          </button>
          {capturedPhoto ? (
            <>
              <button
                type="button"
                onClick={handleRetake}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                <RefreshCw className="w-4 h-4" />
                Retake Photo
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#16A34A] hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap"
              >
                <Check className="w-4 h-4" />
                {actionLabel}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleCapture}
              disabled={cameraState !== 'ready'}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#4F46E5] hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap"
            >
              <Camera className="w-4 h-4" />
              Capture Live Photo
            </button>
          )}
        </>
      }
    >
      <div className="space-y-4">
        <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-slate-900 border border-slate-200 flex items-center justify-center">
          {!capturedPhoto && (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`w-full h-full object-cover camera-mirror ${
                cameraState === 'ready' ? 'opacity-100' : 'opacity-0'
              }`}
            />
          )}

          {capturedPhoto && (
            <img
              src={capturedPhoto}
              alt="Captured attendance verification"
              className="w-full h-full object-cover"
            />
          )}

          {cameraState === 'initializing' && !capturedPhoto && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-200 gap-2 p-6 text-center">
              <Video className="w-8 h-8 text-indigo-400" />
              <p className="text-sm font-medium">Starting device camera...</p>
              <p className="text-xs text-slate-400">Allow camera access when prompted by your browser.</p>
            </div>
          )}

          {cameraState === 'error' && !capturedPhoto && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 bg-slate-900 text-slate-100 gap-3">
              <div className="w-12 h-12 rounded-full bg-red-500/15 text-red-400 flex items-center justify-center">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div className="max-w-sm space-y-1">
                <p className="text-sm font-semibold">Live Camera Required</p>
                <p className="text-xs text-slate-300 leading-relaxed">{errorMessage}</p>
              </div>
              <button
                type="button"
                onClick={startCamera}
                className="mt-1 inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium bg-white text-slate-900 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retry Camera Access
              </button>
            </div>
          )}
        </div>

        <canvas ref={canvasRef} className="hidden" />

        <div className="flex items-start gap-2.5 text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5">
          <Camera className="w-4 h-4 text-[#4F46E5] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            {capturedPhoto
              ? 'Photo captured cleanly. Review the preview above and click Confirm to attach this timestamped photo to your attendance record.'
              : 'Live camera capture is mandatory. Attendance cannot be submitted without taking a live photo directly from your camera.'}
          </p>
        </div>
      </div>
    </Modal>
  );
};
