import React, { useRef, useEffect, useState } from 'react';
import { Task } from '../../types';
import { useRadar } from '../../stores/RadarStore';
import { locationService } from '../../services/location/LocationService';
import { Check, Camera, Navigation } from 'lucide-react';

interface RadarCoreProps {
  onSelectTask?: (task: Task) => void;
}

export const RadarCore: React.FC<RadarCoreProps> = ({ onSelectTask }) => {
  const { tasks, currentUser, completeTask, openEyeCheckModal } = useRadar();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hoveredTask, setHoveredTask] = useState<Task | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  // Active / TODO tasks within radar scope (<2000m)
  const activeTasks = tasks.filter(
    (t) => (t.status === 'TODO' || t.status === 'ACTIVE') && (t.computedDistance || 0) <= 2500
  );

  // Render Canvas Radar background, sweep line, concentric liquid rings
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let angle = 0;

    const render = () => {
      const width = canvas.width;
      const height = canvas.height;
      const centerX = width / 2;
      const centerY = height / 2;
      const maxRadius = Math.min(centerX, centerY) - 20;

      ctx.clearRect(0, 0, width, height);

      // Orbits Radii (Active, Nearby, Approaching, Far)
      const orbits = [
        { r: maxRadius * 0.28, label: '150m', color: 'rgba(34, 197, 94, 0.45)', fill: 'rgba(34, 197, 94, 0.04)' },
        { r: maxRadius * 0.52, label: '500m', color: 'rgba(34, 197, 94, 0.25)', fill: 'transparent' },
        { r: maxRadius * 0.76, label: '1km', color: 'rgba(51, 65, 85, 0.45)', fill: 'transparent' },
        { r: maxRadius * 0.96, label: '2km', color: 'rgba(51, 65, 85, 0.3)', fill: 'transparent' },
      ];

      // Draw Orbit Circles
      orbits.forEach((orbit, i) => {
        ctx.beginPath();
        ctx.arc(centerX, centerY, orbit.r, 0, Math.PI * 2);
        ctx.strokeStyle = orbit.color;
        ctx.lineWidth = i === 0 ? 1.5 : 1;
        if (i === 1) {
          ctx.setLineDash([4, 6]);
        } else {
          ctx.setLineDash([]);
        }
        ctx.stroke();

        if (orbit.fill !== 'transparent') {
          ctx.fillStyle = orbit.fill;
          ctx.fill();
        }

        // Orbit range label
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.fillStyle = 'rgba(148, 163, 184, 0.5)';
        ctx.fillText(orbit.label, centerX + 6, centerY - orbit.r + 12);
      });

      // Draw Crosshair Grid
      ctx.setLineDash([2, 4]);
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.35)';
      ctx.beginPath();
      ctx.moveTo(centerX - maxRadius, centerY);
      ctx.lineTo(centerX + maxRadius, centerY);
      ctx.moveTo(centerX, centerY - maxRadius);
      ctx.lineTo(centerX, centerY + maxRadius);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw Sweeping Radar Beam with fading gradient sector
      const sweepLength = maxRadius * 0.98;
      const sweepGradient = ctx.createRadialGradient(
        centerX,
        centerY,
        10,
        centerX,
        centerY,
        sweepLength
      );
      sweepGradient.addColorStop(0, 'rgba(34, 197, 94, 0.25)');
      sweepGradient.addColorStop(0.7, 'rgba(34, 197, 94, 0.12)');
      sweepGradient.addColorStop(1, 'rgba(34, 197, 94, 0.0)');

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, sweepLength, angle - 0.45, angle);
      ctx.closePath();
      ctx.fillStyle = sweepGradient;
      ctx.fill();

      // Lead sweep line
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(
        centerX + Math.cos(angle) * sweepLength,
        centerY + Math.sin(angle) * sweepLength
      );
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.85)';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#22C55E';
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.restore();

      // Center User Core Ring
      ctx.beginPath();
      ctx.arc(centerX, centerY, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#22C55E';
      ctx.shadowColor = '#22C55E';
      ctx.shadowBlur = 14;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(centerX, centerY, 14, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(34, 197, 94, 0.6)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      angle += 0.015;
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  // Compute screen coordinates for each task based on bearing and distance
  const getTaskCoordinates = (task: Task, containerSize: number = 380) => {
    const center = containerSize / 2;
    const maxRadius = center - 30;

    const distance = task.computedDistance || 100;
    // Map distance (0 to 2000m) to radius pixels (25 to maxRadius)
    const normalizedDist = Math.min(distance, 2000) / 2000;
    const radiusPx = 35 + normalizedDist * (maxRadius - 35);

    // Compute bearing angle
    const bearingDeg = locationService.calculateBearing(currentUser.coords, task.coords);
    const rad = ((bearingDeg - 90) * Math.PI) / 180;

    return {
      x: center + Math.cos(rad) * radiusPx,
      y: center + Math.sin(rad) * radiusPx,
      bearingDeg,
      radiusPx,
    };
  };

  const getPriorityColor = (priority: Task['priority']) => {
    switch (priority) {
      case 'HIGH':
        return 'bg-rose-500 text-white ring-rose-400/80 shadow-rose-500/50';
      case 'NORMAL':
        return 'bg-amber-500 text-slate-950 ring-amber-400/80 shadow-amber-500/50';
      case 'LOW':
        return 'bg-emerald-500 text-slate-950 ring-emerald-400/80 shadow-emerald-500/50';
    }
  };

  const getCategoryIcon = (category: Task['category']) => {
    switch (category) {
      case 'shopping':
        return '🛒';
      case 'health':
        return '💊';
      case 'home':
        return '🏠';
      case 'work':
        return '💼';
      default:
        return '📍';
    }
  };

  return (
    <div className="relative flex flex-col items-center justify-center select-none">
      {/* Radar Canvas Container */}
      <div className="relative w-[340px] h-[340px] sm:w-[400px] sm:h-[400px] flex items-center justify-center">
        {/* Canvas background for orbits and sweep */}
        <canvas
          ref={canvasRef}
          width={400}
          height={400}
          className="w-full h-full rounded-full pointer-events-none drop-shadow-[0_0_25px_rgba(34,197,94,0.18)]"
        />

        {/* Center User Avatar */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none">
          <div className="relative">
            <div className="w-10 h-10 rounded-full border-2 border-emerald-400 overflow-hidden shadow-neon-sm bg-slate-900">
              <img src={currentUser.avatar} alt={currentUser.name} className="w-full h-full object-cover" />
            </div>
            <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-slate-900 rounded-full animate-ping" />
          </div>
        </div>

        {/* Interactive Task Orbit Nodes */}
        {activeTasks.map((task) => {
          const { x, y } = getTaskCoordinates(task, 400);
          const isInside = task.insideGeofence;
          const isSelected = selectedTask?.id === task.id || hoveredTask?.id === task.id;

          return (
            <div
              key={task.id}
              style={{
                left: `${(x / 400) * 100}%`,
                top: `${(y / 400) * 100}%`,
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-30 group cursor-pointer transition-transform duration-300 hover:scale-125"
              onClick={() => {
                setSelectedTask(task);
                onSelectTask?.(task);
              }}
              onMouseEnter={() => setHoveredTask(task)}
              onMouseLeave={() => setHoveredTask(null)}
              role="button"
              tabIndex={0}
              aria-label={`${task.title} - ${task.computedDistance}m`}
            >
              {/* Pulsing ring for active geofence */}
              {isInside && (
                <span className="absolute inset-0 -m-1.5 rounded-full border border-emerald-400 animate-ping opacity-80" />
              )}

              {/* Task Node Circle */}
              <div
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs sm:text-sm font-bold shadow-lg ring-2 transition-all duration-200 ${getPriorityColor(
                  task.priority
                )} ${isSelected ? 'ring-4 ring-white scale-110 shadow-neon' : ''}`}
              >
                {getCategoryIcon(task.category)}
              </div>

              {/* Task Node Floating Label */}
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 px-1.5 py-0.5 rounded bg-slate-900/90 border border-slate-700/80 text-[10px] font-mono text-slate-200 whitespace-nowrap pointer-events-none shadow-md">
                {task.computedDistance !== undefined
                  ? locationService.formatDistance(task.computedDistance)
                  : ''}
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Task Quick-Action Floating Card */}
      {(selectedTask || hoveredTask) && (
        <div className="w-full max-w-sm mt-4 p-3.5 bg-slate-900/95 border border-emerald-500/40 rounded-2xl shadow-neon-sm backdrop-blur-md animate-float">
          {(() => {
            const task = (selectedTask || hoveredTask)!;
            return (
              <div className="flex flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{getCategoryIcon(task.category)}</span>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-white line-clamp-1">
                        {task.title}
                      </h4>
                      <p className="text-[11px] text-emerald-400 font-mono flex items-center gap-1">
                        <Navigation className="w-3 h-3" />
                        {task.locationName} • {locationService.formatDistance(task.computedDistance || 0)}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                      task.insideGeofence
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/60 animate-pulse'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {task.insideGeofence ? '📍 In Geofence' : task.priority}
                  </span>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                  {task.eyeCheck && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openEyeCheckModal(task.id);
                      }}
                      className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-sky-500/20 text-sky-300 hover:bg-sky-500/30 border border-sky-500/40 flex items-center gap-1 transition-colors"
                    >
                      <Camera className="w-3.5 h-3.5" /> Eye-Check
                    </button>
                  )}

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      completeTask(task.id);
                      setSelectedTask(null);
                    }}
                    className="px-3 py-1 text-xs font-bold rounded-lg bg-emerald-500 text-slate-950 hover:bg-emerald-400 flex items-center gap-1 shadow-neon-sm transition-all active:scale-95"
                  >
                    <Check className="w-3.5 h-3.5" /> Complete
                  </button>
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};
