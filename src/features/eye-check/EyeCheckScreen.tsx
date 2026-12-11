import React, { useState, useEffect, useRef } from 'react';
import { useRadar } from '../../stores/RadarStore';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { eyeCheckService, ScanResult } from '../../services/vision/EyeCheckService';
import { 
  Camera, 
  Scan, 
  CheckCircle2, 
  Sparkles, 
  RefreshCw, 
  ShieldCheck, 
  Clock, 
  Image as ImageIcon 
} from 'lucide-react';

export const EyeCheckModal: React.FC = () => {
  const { 
    isEyeCheckModalOpen, 
    closeEyeCheckModal, 
    activeEyeCheckTaskId, 
    tasks, 
    currentUser, 
    completeTask,
    addActivity
  } = useRadar();

  const [scanState, setScanState] = useState<'idle' | 'scanning' | 'completed'>('idle');
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const activeTask = tasks.find((t) => t.id === activeEyeCheckTaskId) || tasks[0];

  useEffect(() => {
    let stream: MediaStream | null = null;
    if (isEyeCheckModalOpen) {
      setScanState('idle');
      setScanResult(null);

      // Attempt to access user webcam if available
      eyeCheckService.requestCameraStream().then((s) => {
        if (s) {
          stream = s;
          setCameraStream(s);
          if (videoRef.current) {
            videoRef.current.srcObject = s;
          }
        }
      });
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
      setCameraStream(null);
    };
  }, [isEyeCheckModalOpen]);

  const handleStartScan = async () => {
    setScanState('scanning');

    // Simulate 2.2s neural inspection scan
    setTimeout(async () => {
      const result = await eyeCheckService.performScan(
        activeTask?.title || 'Physical item',
        activeTask?.category
      );

      setScanResult(result);
      setScanState('completed');

      // Save to verification history
      eyeCheckService.saveProof({
        imageUrl: result.imageUrl,
        verifiedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        label: result.label,
        confidence: result.confidence,
        verifiedBy: currentUser.name,
      });

      addActivity({
        userId: currentUser.id,
        userName: currentUser.name,
        userAvatar: currentUser.avatar,
        type: 'EYE_CHECK',
        title: 'Eye-Check Proof Verified',
        details: `Verified ${result.label} (${result.confidence}% confidence)`,
        locationName: activeTask?.locationName,
      });
    }, 2200);
  };

  const handleConfirmAndComplete = () => {
    if (activeTask) {
      completeTask(activeTask.id);
    }
    closeEyeCheckModal();
  };

  return (
    <Modal
      isOpen={isEyeCheckModalOpen}
      onClose={closeEyeCheckModal}
      title="Eye-Check AI Verification"
      subtitle={`Verifying proof for "${activeTask?.title || 'Physical Task'}"`}
      maxWidth="lg"
    >
      <div className="space-y-4">
        {/* Viewfinder / Camera Screen */}
        <div className="relative w-full h-72 sm:h-80 bg-slate-950 rounded-2xl overflow-hidden border-2 border-slate-800 flex items-center justify-center">
          {/* Live Video Feed or High-tech Holographic Synthetic Scene */}
          {cameraStream ? (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="relative w-full h-full flex flex-col items-center justify-center p-6 text-center overflow-hidden">
              <img
                src={
                  scanResult?.imageUrl ||
                  'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=600&auto=format&fit=crop&q=80'
                }
                alt="Synthetic Inspection Feed"
                className="absolute inset-0 w-full h-full object-cover opacity-60"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
            </div>
          )}

          {/* Viewfinder HUD Target Reticle */}
          <div className="absolute inset-8 sm:inset-12 border-2 border-emerald-400/40 rounded-xl pointer-events-none flex flex-col justify-between p-2">
            <div className="flex justify-between">
              <div className="w-4 h-4 border-t-2 border-l-2 border-emerald-400" />
              <div className="w-4 h-4 border-t-2 border-r-2 border-emerald-400" />
            </div>

            {/* Scanning Laser Beam */}
            {scanState === 'scanning' && (
              <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-neon animate-laser-scan" />
            )}

            <div className="flex justify-between">
              <div className="w-4 h-4 border-b-2 border-l-2 border-emerald-400" />
              <div className="w-4 h-4 border-b-2 border-r-2 border-emerald-400" />
            </div>
          </div>

          {/* Status Overlay Pill */}
          <div className="absolute top-4 left-4 z-20">
            {scanState === 'idle' && (
              <span className="px-2.5 py-1 rounded-full bg-slate-900/90 border border-slate-700 text-[11px] font-mono text-slate-300 flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5 text-emerald-400" /> READY TO SCAN
              </span>
            )}
            {scanState === 'scanning' && (
              <span className="px-2.5 py-1 rounded-full bg-slate-900/90 border border-emerald-500 text-[11px] font-mono text-emerald-400 flex items-center gap-1.5 animate-pulse shadow-neon-sm">
                <Scan className="w-3.5 h-3.5 animate-spin" /> SCANNING OBJECT...
              </span>
            )}
            {scanState === 'completed' && (
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400 text-[11px] font-mono text-emerald-300 font-bold flex items-center gap-1.5 shadow-neon-sm">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> VERIFIED 98.4%
              </span>
            )}
          </div>
        </div>

        {/* Verification Result Card */}
        {scanState === 'completed' && scanResult && (
          <div className="p-4 bg-slate-950 border border-emerald-500/50 rounded-2xl space-y-2.5 animate-float">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <h4 className="text-sm font-bold text-white">{scanResult.label}</h4>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono text-xs font-bold">
                {scanResult.confidence}% Match
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {scanResult.description}
            </p>

            <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800">
              <span>Verified By: {currentUser.name}</span>
              <span>GPS Timestamp: {new Date().toLocaleTimeString()}</span>
            </div>
          </div>
        )}

        {/* Action Controls */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
          <Button variant="ghost" size="md" onClick={closeEyeCheckModal}>
            Cancel
          </Button>

          {scanState === 'idle' && (
            <Button variant="neon" size="md" onClick={handleStartScan}>
              <Scan className="w-4 h-4 mr-1" /> Start Eye-Check
            </Button>
          )}

          {scanState === 'scanning' && (
            <Button variant="primary" size="md" disabled loading>
              Analyzing...
            </Button>
          )}

          {scanState === 'completed' && (
            <>
              <Button variant="outline" size="md" onClick={handleStartScan}>
                <RefreshCw className="w-4 h-4 mr-1" /> Rescan
              </Button>
              <Button variant="neon" size="md" onClick={handleConfirmAndComplete}>
                <CheckCircle2 className="w-4 h-4 mr-1" /> Confirm & Complete
              </Button>
            </>
          )}
        </div>
      </div>
    </Modal>
  );
};

export const EyeCheckScreen: React.FC = () => {
  const { openEyeCheckModal, tasks } = useRadar();
  const history = eyeCheckService.getHistory();

  const eyeCheckEligibleTasks = tasks.filter((t) => t.eyeCheck && t.status !== 'COMPLETED');

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-sky-950/40 via-slate-900 to-slate-900 border border-sky-500/40 p-6 rounded-3xl backdrop-blur-md relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center gap-2 mb-2">
          <span className="px-3 py-1 rounded-full bg-sky-500/20 text-sky-300 border border-sky-400/40 text-xs font-mono font-bold flex items-center gap-1.5 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-sky-400" /> AI COMPUTER VISION MODULE
          </span>
          <span className="text-xs text-slate-400">Spatial Proof & Inspection</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Eye-Check AI Verification
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl leading-relaxed">
          Verify physical task completion with intelligent on-device object detection, barcode scanning, and cryptographic location timestamps.
        </p>

        <div className="mt-5">
          <Button variant="neon" size="md" onClick={() => openEyeCheckModal()}>
            <Camera className="w-4 h-4 mr-1.5" /> Launch Live Viewfinder
          </Button>
        </div>
      </div>

      {/* Pending Tasks Ready for Eye-Check */}
      {eyeCheckEligibleTasks.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Camera className="w-4 h-4 text-sky-400" /> Tasks Requiring Eye-Check
            <span className="px-2 py-0.5 rounded-full bg-slate-800 text-xs text-sky-300 font-mono">
              {eyeCheckEligibleTasks.length}
            </span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {eyeCheckEligibleTasks.map((task) => (
              <div
                key={task.id}
                className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-sky-500/50 transition-all flex flex-col justify-between"
              >
                <div>
                  <h3 className="text-sm font-bold text-white">{task.title}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">{task.locationName}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
                  <span className="text-[11px] font-mono text-emerald-400">
                    Radius {task.radius}m
                  </span>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => openEyeCheckModal(task.id)}
                    className="text-xs px-2.5 py-1"
                  >
                    Scan Proof
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Verification Proof History Archive */}
      <div className="space-y-3">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <ImageIcon className="w-4 h-4 text-emerald-400" /> Verified Photo Proof History
        </h2>

        {history.length === 0 ? (
          <div className="p-8 rounded-2xl bg-slate-900/40 border border-slate-800 text-center text-xs text-slate-400">
            No Eye-Check proofs captured yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {history.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden shadow-lg"
              >
                <div className="relative h-44 w-full bg-slate-950">
                  <img
                    src={item.imageUrl}
                    alt={item.label}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-slate-900/90 border border-emerald-500 text-[10px] font-mono text-emerald-300 font-bold shadow-neon-sm">
                    {item.confidence}% Match
                  </div>
                </div>

                <div className="p-4 space-y-1.5">
                  <h4 className="text-sm font-bold text-white truncate">{item.label}</h4>
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-500" /> {item.verifiedAt}
                    </span>
                    <span>{item.verifiedBy}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
