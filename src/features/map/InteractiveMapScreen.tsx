import React, { useState } from 'react';
import { useRadar } from '../../stores/RadarStore';
import { 
  MapPin, 
  Navigation, 
  Layers, 
  Sliders, 
  Plus, 
  Minus, 
  Compass, 
  ShieldAlert,
  Sparkles,
  Camera
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { locationService } from '../../services/location/LocationService';

export const InteractiveMapScreen: React.FC = () => {
  const { 
    currentUser, 
    users, 
    locations, 
    tasks, 
    geofences, 
    toggleSimulator, 
    stepUserTowardsLocation, 
    jumpUserToGeofence,
    openEyeCheckModal,
    completeTask 
  } = useRadar();

  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [selectedPin, setSelectedPin] = useState<{
    type: 'location' | 'user' | 'task';
    data: unknown;
  } | null>(null);

  // Map viewport boundary (centered roughly around San Francisco demo coords 37.775, -122.418)
  const mapCenter = { lat: 37.7755, lng: -122.4180 };
  const scale = 38000 * zoomLevel; // pixels per degree

  // Project geographic coords to SVG/Canvas 2D map coordinate
  const projectCoords = (coords: { lat: number; lng: number }, width = 900, height = 600) => {
    const x = width / 2 + (coords.lng - mapCenter.lng) * scale * Math.cos((mapCenter.lat * Math.PI) / 180);
    const y = height / 2 - (coords.lat - mapCenter.lat) * scale;
    return { x, y };
  };

  return (
    <div className="space-y-4 pb-12">
      {/* Map Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/60 border border-slate-800 p-4 rounded-2xl backdrop-blur-md">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-emerald-400" />
            Interactive Geofence Map
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time geospatial visualization of team members, geofences, and tasks.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => toggleSimulator()}
            className="border-slate-700 hover:border-emerald-500/50"
          >
            <Sliders className="w-4 h-4 text-emerald-400" /> Simulator
          </Button>

          {/* Zoom controls */}
          <div className="flex items-center bg-slate-800 rounded-xl p-1 border border-slate-700">
            <button
              onClick={() => setZoomLevel((z) => Math.min(z + 0.25, 2.0))}
              className="p-1.5 text-slate-300 hover:text-white rounded-lg hover:bg-slate-700"
              title="Zoom in"
            >
              <Plus className="w-4 h-4" />
            </button>
            <span className="text-[11px] font-mono px-2 text-slate-400">
              {Math.round(zoomLevel * 100)}%
            </span>
            <button
              onClick={() => setZoomLevel((z) => Math.max(z - 0.25, 0.6))}
              className="p-1.5 text-slate-300 hover:text-white rounded-lg hover:bg-slate-700"
              title="Zoom out"
            >
              <Minus className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Vector SVG Map Container */}
      <div className="relative w-full h-[540px] sm:h-[600px] bg-slate-950 border border-slate-800/80 rounded-3xl overflow-hidden shadow-2xl">
        {/* Map Grid Pattern */}
        <div className="absolute inset-0 radar-grid-bg opacity-40" />

        {/* Ambient Map Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

        {/* SVG Render Layer */}
        <svg className="w-full h-full cursor-grab active:cursor-grabbing" viewBox="0 0 900 600">
          <defs>
            {/* Radial Geofence Gradients */}
            {geofences.map((geo) => (
              <radialGradient key={geo.id} id={`grad-${geo.id}`}>
                <stop offset="0%" stopColor={geo.color} stopOpacity="0.28" />
                <stop offset="85%" stopColor={geo.color} stopOpacity="0.08" />
                <stop offset="100%" stopColor={geo.color} stopOpacity="0.0" />
              </radialGradient>
            ))}
          </defs>

          {/* Render Geofence Boundary Circles */}
          {geofences.map((geo) => {
            const pos = projectCoords(geo.coords);
            const rPx = (geo.radius / 1000) * 85 * zoomLevel;
            const isUserInside = locationService.calculateDistance(currentUser.coords, geo.coords) <= geo.radius;

            return (
              <g key={geo.id}>
                {/* Geofence Fill */}
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={rPx}
                  fill={`url(#grad-${geo.id})`}
                  stroke={geo.color}
                  strokeWidth={isUserInside ? 2.5 : 1.5}
                  strokeDasharray={isUserInside ? 'none' : '4 4'}
                />

                {/* Pulsing ring if user is active inside */}
                {isUserInside && (
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={rPx + 6}
                    fill="none"
                    stroke={geo.color}
                    strokeWidth="1.5"
                    opacity="0.7"
                    className="animate-ping"
                  />
                )}

                {/* Geofence Label */}
                <text
                  x={pos.x}
                  y={pos.y - rPx - 8}
                  textAnchor="middle"
                  fill="#94A3B8"
                  fontSize="11"
                  fontWeight="600"
                  fontFamily="'Plus Jakarta Sans', sans-serif"
                >
                  {geo.name} ({geo.radius}m)
                </text>
              </g>
            );
          })}

          {/* Render Distance Vectors from Current User to Active Tasks */}
          {tasks
            .filter((t) => t.status === 'ACTIVE' || t.status === 'TODO')
            .map((task) => {
              const uPos = projectCoords(currentUser.coords);
              const tPos = projectCoords(task.coords);

              return (
                <line
                  key={`vec-${task.id}`}
                  x1={uPos.x}
                  y1={uPos.y}
                  x2={tPos.x}
                  y2={tPos.y}
                  stroke="rgba(34, 197, 94, 0.25)"
                  strokeWidth="1.5"
                  strokeDasharray="3 4"
                />
              );
            })}

          {/* Render Location POI Pins */}
          {locations.map((loc) => {
            const pos = projectCoords(loc.coords);
            const dist = locationService.calculateDistance(currentUser.coords, loc.coords);

            return (
              <g
                key={loc.id}
                className="cursor-pointer group"
                onClick={() => setSelectedPin({ type: 'location', data: loc })}
              >
                {/* POI Pin Circle */}
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r="16"
                  fill="#0F172A"
                  stroke="#334155"
                  strokeWidth="2"
                  className="group-hover:stroke-emerald-400 transition-colors"
                />
                <text
                  x={pos.x}
                  y={pos.y + 4}
                  textAnchor="middle"
                  fontSize="13"
                >
                  {loc.icon}
                </text>
                <text
                  x={pos.x}
                  y={pos.y + 26}
                  textAnchor="middle"
                  fill="#F8FAFC"
                  fontSize="10"
                  fontWeight="bold"
                  fontFamily="'Plus Jakarta Sans', sans-serif"
                >
                  {loc.name}
                </text>
                <text
                  x={pos.x}
                  y={pos.y + 37}
                  textAnchor="middle"
                  fill="#22C55E"
                  fontSize="9"
                  fontFamily="'JetBrains Mono', monospace"
                >
                  {locationService.formatDistance(dist)}
                </text>
              </g>
            );
          })}

          {/* Render Other Team Members Live Markers */}
          {users
            .filter((u) => u.id !== currentUser.id && u.privacy.locationSharing)
            .map((user) => {
              const pos = projectCoords(user.coords);
              return (
                <g
                  key={user.id}
                  className="cursor-pointer"
                  onClick={() => setSelectedPin({ type: 'user', data: user })}
                >
                  <circle cx={pos.x} cy={pos.y} r="14" fill="#1E293B" stroke="#94A3B8" strokeWidth="2" />
                  <image
                    href={user.avatar}
                    x={pos.x - 12}
                    y={pos.y - 12}
                    height="24"
                    width="24"
                    clipPath="circle(12px)"
                  />
                  <text
                    x={pos.x}
                    y={pos.y + 24}
                    textAnchor="middle"
                    fill="#E2E8F0"
                    fontSize="9"
                    fontWeight="bold"
                  >
                    {user.name.split(' ')[0]}
                  </text>
                </g>
              );
            })}

          {/* Render Active User Live Marker with Radar Core Beacon */}
          {(() => {
            const uPos = projectCoords(currentUser.coords);
            return (
              <g className="z-30">
                {/* Outer pulsing ring */}
                <circle
                  cx={uPos.x}
                  cy={uPos.y}
                  r="24"
                  fill="none"
                  stroke="#22C55E"
                  strokeWidth="1.5"
                  opacity="0.6"
                  className="animate-ping"
                />
                <circle cx={uPos.x} cy={uPos.y} r="16" fill="#0F172A" stroke="#22C55E" strokeWidth="2.5" />
                <image
                  href={currentUser.avatar}
                  x={uPos.x - 14}
                  y={uPos.y - 14}
                  height="28"
                  width="28"
                  clipPath="circle(14px)"
                />
                <rect
                  x={uPos.x - 30}
                  y={uPos.y + 18}
                  width="60"
                  height="14"
                  rx="4"
                  fill="#0F172A"
                  stroke="#22C55E"
                  strokeWidth="1"
                />
                <text
                  x={uPos.x}
                  y={uPos.y + 28}
                  textAnchor="middle"
                  fill="#22C55E"
                  fontSize="9"
                  fontWeight="bold"
                  fontFamily="'JetBrains Mono', monospace"
                >
                  YOU (Active)
                </text>
              </g>
            );
          })()}
        </svg>

        {/* Floating Map Legend & Compass */}
        <div className="absolute top-4 right-4 bg-slate-900/90 border border-slate-800 p-3 rounded-2xl backdrop-blur-md text-xs space-y-2 pointer-events-auto shadow-xl">
          <div className="flex items-center gap-1.5 font-bold text-slate-200">
            <Compass className="w-4 h-4 text-emerald-400" /> Map Legend
          </div>
          <div className="flex items-center gap-2 text-[11px] text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-neon-sm" />
            <span>Active User / Supermarket</span>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            <span>Pharmacy Geofence</span>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
            <span>Home Geofence</span>
          </div>
        </div>

        {/* Selected Pin Bottom Sheet / Card */}
        {selectedPin && (
          <div className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-80 bg-slate-900/95 border border-emerald-500/50 p-4 rounded-2xl shadow-2xl backdrop-blur-md z-40 animate-float">
            {selectedPin.type === 'location' && (() => {
              const loc = selectedPin.data as typeof locations[0];
              const dist = locationService.calculateDistance(currentUser.coords, loc.coords);
              const inside = dist <= loc.defaultRadius;

              return (
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{loc.icon}</span>
                      <div>
                        <h3 className="text-sm font-bold text-white">{loc.name}</h3>
                        <p className="text-xs text-slate-400">{loc.address}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setSelectedPin(null)}
                      className="text-xs text-slate-400 hover:text-white"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="flex items-center justify-between text-xs bg-slate-950 p-2.5 rounded-xl font-mono">
                    <span className="text-slate-400">Distance:</span>
                    <span className="text-emerald-400 font-bold">
                      {locationService.formatDistance(dist)} ({inside ? 'Inside' : 'Outside'})
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-1/2 text-xs"
                      onClick={() => stepUserTowardsLocation(loc.id)}
                    >
                      Step Closer
                    </Button>
                    <Button
                      variant="neon"
                      size="sm"
                      className="w-1/2 text-xs"
                      onClick={() => {
                        jumpUserToGeofence(loc.id);
                        setSelectedPin(null);
                      }}
                    >
                      Enter Geofence
                    </Button>
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </div>
    </div>
  );
};
