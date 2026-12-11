import React, { useState } from 'react';
import { useRadar } from '../../stores/RadarStore';
import { 
  Sliders, 
  X, 
  MapPin, 
  User as UserIcon, 
  Footprints, 
  Car, 
  Pause, 
  Compass, 
  Sparkles,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { locationService } from '../../services/location/LocationService';

export const LocationSimulatorPanel: React.FC = () => {
  const {
    isSimulatorOpen,
    toggleSimulator,
    currentUser,
    users,
    setCurrentUser,
    locations,
    updateUserCoords,
    stepUserTowardsLocation,
    jumpUserToGeofence,
  } = useRadar();

  const [selectedTargetLocationId, setSelectedTargetLocationId] = useState<string>(locations[0]?.id || '');
  const [customLat, setCustomLat] = useState<string>(currentUser.coords.lat.toString());
  const [customLng, setCustomLng] = useState<string>(currentUser.coords.lng.toString());

  if (!isSimulatorOpen) return null;

  const targetLocation = locations.find((l) => l.id === selectedTargetLocationId) || locations[0];
  const distanceToTarget = locationService.calculateDistance(currentUser.coords, targetLocation.coords);
  const isInside = distanceToTarget <= targetLocation.defaultRadius;

  const handleApplyCustomCoords = () => {
    const lat = parseFloat(customLat);
    const lng = parseFloat(customLng);
    if (!isNaN(lat) && !isNaN(lng)) {
      updateUserCoords({ lat, lng }, currentUser.speedKmH);
    }
  };

  const handleSpeedPreset = (speed: number) => {
    updateUserCoords(currentUser.coords, speed);
  };

  return (
    <div className="fixed bottom-20 right-4 sm:bottom-6 sm:right-6 w-96 max-w-[calc(100vw-32px)] bg-slate-900/95 border border-emerald-500/50 rounded-3xl p-5 shadow-2xl backdrop-blur-xl z-50 animate-float">
      {/* Simulator Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              Location Simulator
              <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-mono">
                DEV/DEMO
              </span>
            </h3>
            <p className="text-[10px] text-slate-400">Real-time geospatial mock engine</p>
          </div>
        </div>

        <button
          onClick={() => toggleSimulator(false)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-4 text-xs">
        {/* User Selector */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1">
            <UserIcon className="w-3 h-3 text-emerald-400" /> Active Subject
          </label>
          <div className="grid grid-cols-4 gap-1">
            {users.map((u) => (
              <button
                key={u.id}
                onClick={() => {
                  setCurrentUser(u.id);
                  setCustomLat(u.coords.lat.toString());
                  setCustomLng(u.coords.lng.toString());
                }}
                className={`p-1.5 rounded-xl border text-center transition-all ${
                  currentUser.id === u.id
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 font-bold shadow-neon-sm'
                    : 'bg-slate-800/60 border-slate-700/80 text-slate-400 hover:text-slate-200'
                }`}
              >
                <img src={u.avatar} alt="" className="w-5 h-5 rounded-full mx-auto mb-1" />
                <span className="block truncate text-[10px]">{u.name.split(' ')[0]}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Speed Controls */}
        <div>
          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
            <span>Movement Speed</span>
            <span className="text-emerald-400 font-mono font-bold">
              {currentUser.speedKmH.toFixed(1)} km/h
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            <button
              onClick={() => handleSpeedPreset(0)}
              className={`py-1.5 px-2 rounded-xl border flex items-center justify-center gap-1 text-[11px] ${
                currentUser.speedKmH === 0
                  ? 'bg-slate-700 border-slate-500 text-white font-bold'
                  : 'bg-slate-800/60 border-slate-700 text-slate-400'
              }`}
            >
              <Pause className="w-3 h-3" /> Stop
            </button>
            <button
              onClick={() => handleSpeedPreset(4.8)}
              className={`py-1.5 px-2 rounded-xl border flex items-center justify-center gap-1 text-[11px] ${
                currentUser.speedKmH > 0 && currentUser.speedKmH <= 15
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 font-bold shadow-neon-sm'
                  : 'bg-slate-800/60 border-slate-700 text-slate-400'
              }`}
            >
              <Footprints className="w-3 h-3" /> Walk (4.8k)
            </button>
            <button
              onClick={() => handleSpeedPreset(35.0)}
              className={`py-1.5 px-2 rounded-xl border flex items-center justify-center gap-1 text-[11px] ${
                currentUser.speedKmH > 20
                  ? 'bg-sky-500/20 border-sky-400 text-sky-300 font-bold'
                  : 'bg-slate-800/60 border-slate-700 text-slate-400'
              }`}
            >
              <Car className="w-3 h-3" /> Drive (35k)
            </button>
          </div>
        </div>

        {/* Target Destination & Geofence Actions */}
        <div className="p-3 bg-slate-950/80 border border-slate-800 rounded-2xl space-y-2.5">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
            <MapPin className="w-3 h-3 text-emerald-400" /> Target Geofence Zone
          </label>

          <select
            value={selectedTargetLocationId}
            onChange={(e) => setSelectedTargetLocationId(e.target.value)}
            className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white"
          >
            {locations.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {loc.icon} {loc.name}
              </option>
            ))}
          </select>

          {/* Distance Counter Card */}
          <div className="flex items-center justify-between bg-slate-900 p-2.5 rounded-xl border border-slate-800 font-mono">
            <span className="text-slate-400 text-[11px]">Distance to Zone:</span>
            <span className={`font-bold ${isInside ? 'text-emerald-400' : 'text-amber-400'}`}>
              {locationService.formatDistance(distanceToTarget)}
              {isInside ? ' (INSIDE)' : ''}
            </span>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => stepUserTowardsLocation(targetLocation.id)}
              className="text-xs"
            >
              <Sparkles className="w-3 h-3 text-emerald-400" />
              Move closer
            </Button>
            <Button
              variant="neon"
              size="sm"
              onClick={() => jumpUserToGeofence(targetLocation.id)}
              className="text-xs"
            >
              <ArrowRight className="w-3 h-3" />
              Enter geofence
            </Button>
          </div>
        </div>

        {/* Manual Latitude / Longitude Coordinator */}
        <div className="pt-2 border-t border-slate-800">
          <p className="text-[10px] text-slate-500 font-mono mb-1">
            Current Coords: {currentUser.coords.lat.toFixed(5)}, {currentUser.coords.lng.toFixed(5)}
          </p>
        </div>
      </div>
    </div>
  );
};
