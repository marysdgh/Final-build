import React, { useRef, useState } from 'react';
import { ArrowUp, Coffee, Eye, Hand, PersonStanding } from 'lucide-react';
import { CameraMode, CameraSettings, HudSnapshot } from '../game/types';

interface MobileControlsProps {
  hud: HudSnapshot;
  settings: CameraSettings;
  onMove: (forward: number, right: number, run: boolean) => void;
  onLook: (dx: number, dy: number) => void;
  onToggleCamera: () => void;
  onJump: () => void;
  onInteract: () => void;
  onSip: () => void;
}

export const MobileControls: React.FC<MobileControlsProps> = ({
  hud,
  settings,
  onMove,
  onLook,
  onToggleCamera,
  onJump,
  onInteract,
  onSip,
}) => {
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const [running, setRunning] = useState(false);
  const joyOrigin = useRef<{ x: number; y: number; id: number } | null>(null);
  const lookLast = useRef<{ x: number; y: number; id: number } | null>(null);

  const scale = settings.mobileButtonScale;
  const bottomOffset = 18 + settings.mobileButtonOffsetY;
  const canDrink = hud.heldItem?.type === 'hot_chocolate' || hud.heldItem?.type === 'cinnamon_latte';

  const handleJoyStart = (e: React.PointerEvent) => {
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    joyOrigin.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, id: e.pointerId };
  };

  const handleJoyMove = (e: React.PointerEvent) => {
    if (!joyOrigin.current || joyOrigin.current.id !== e.pointerId) return;
    e.stopPropagation();
    const maxR = 42;
    const dx = e.clientX - joyOrigin.current.x;
    const dy = e.clientY - joyOrigin.current.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(maxR, dist);
    const nx = dist > 1 ? (dx / dist) * (clamped / maxR) : 0;
    const ny = dist > 1 ? (dy / dist) * (clamped / maxR) : 0;
    setKnob({ x: nx * maxR, y: ny * maxR });
    onMove(-ny, nx, running);
  };

  const handleJoyEnd = (e: React.PointerEvent) => {
    if (joyOrigin.current?.id !== e.pointerId) return;
    joyOrigin.current = null;
    setKnob({ x: 0, y: 0 });
    onMove(0, 0, running);
  };

  const handleLookStart = (e: React.PointerEvent) => {
    if (e.target !== e.currentTarget) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    lookLast.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
  };

  const handleLookMove = (e: React.PointerEvent) => {
    if (!lookLast.current || lookLast.current.id !== e.pointerId) return;
    const dx = e.clientX - lookLast.current.x;
    const dy = e.clientY - lookLast.current.y;
    lookLast.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
    onLook(dx * 1.4, dy * 1.4);
  };

  const handleLookEnd = (e: React.PointerEvent) => {
    if (lookLast.current?.id === e.pointerId) lookLast.current = null;
  };

  const modeLabel: CameraMode = hud.cameraMode;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 md:hidden select-none">
      {/* Right-side invisible touch camera drag region above buttons */}
      <div
        className="pointer-events-auto absolute top-16 right-0 bottom-44 left-1/2"
        onPointerDown={handleLookStart}
        onPointerMove={handleLookMove}
        onPointerUp={handleLookEnd}
        onPointerCancel={handleLookEnd}
        aria-label="Camera look area"
      />

      {/* Left Virtual Movement Joystick */}
      <div
        className="pointer-events-auto absolute left-4 flex items-center justify-center rounded-full"
        style={{
          bottom: `${bottomOffset}px`,
          width: `${112 * scale}px`,
          height: `${112 * scale}px`,
          background: 'rgba(18, 25, 38, 0.56)',
          border: '1.5px solid rgba(201, 157, 90, 0.5)',
        }}
        onPointerDown={handleJoyStart}
        onPointerMove={handleJoyMove}
        onPointerUp={handleJoyEnd}
        onPointerCancel={handleJoyEnd}
      >
        <div
          className="h-11 w-11 rounded-full"
          style={{
            transform: `translate(${knob.x}px, ${knob.y}px)`,
            background: 'linear-gradient(145deg, #c99d5a, #7d5b2b)',
            border: '2px solid rgba(241, 232, 217, 0.85)',
            boxShadow: '0 4px 12px rgba(0,0,0,0.45)',
          }}
        />
      </div>

      {/* Right Action Cluster — Non-overlapping Touch Controls + Dedicated Camera Switch */}
      <div
        className="pointer-events-auto absolute right-4 flex flex-col items-end gap-2.5"
        style={{
          bottom: `${bottomOffset}px`,
          transform: `scale(${scale})`,
          transformOrigin: 'bottom right',
        }}
      >
        <div className="flex items-center gap-2.5">
          {/* Dedicated PUBG-style perspective toggle button */}
          <button
            type="button"
            data-testid="mobile-camera-toggle"
            aria-label={`Switch camera mode (currently ${modeLabel === 'FPP' ? 'First Person' : 'Third Person'})`}
            onClick={(e) => { e.stopPropagation(); onToggleCamera(); }}
            className="flex h-12 min-w-[74px] items-center justify-center gap-1.5 rounded-full px-3 text-xs font-semibold tracking-wide transition-transform active:scale-95"
            style={{
              background: modeLabel === 'FPP' ? 'rgba(104, 29, 42, 0.92)' : 'rgba(24, 59, 50, 0.92)',
              color: '#f7eedf',
              border: '1.5px solid rgba(201, 157, 90, 0.72)',
              boxShadow: '0 4px 14px rgba(0,0,0,0.4)',
            }}
          >
            {modeLabel === 'FPP' ? <Eye className="h-3.5 w-3.5" /> : <PersonStanding className="h-3.5 w-3.5" />}
            <span>{modeLabel}</span>
          </button>

          <button
            type="button"
            aria-label={running ? 'Switch to walk' : 'Switch to run'}
            onClick={(e) => {
              e.stopPropagation();
              const next = !running;
              setRunning(next);
              onMove(0, 0, next);
            }}
            className="flex h-12 w-12 items-center justify-center rounded-full text-[11px] font-semibold active:scale-95"
            style={{
              background: running ? 'rgba(201, 157, 90, 0.92)' : 'rgba(20, 29, 45, 0.84)',
              color: running ? '#1c1410' : '#f1e8d9',
              border: '1.5px solid rgba(201, 157, 90, 0.5)',
            }}
          >
            Run
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          {canDrink && (
            <button
              type="button"
              aria-label="Drink hot beverage"
              onClick={(e) => { e.stopPropagation(); onSip(); }}
              className="flex h-12 w-12 items-center justify-center rounded-full active:scale-95"
              style={{
                background: 'rgba(104, 29, 42, 0.9)',
                color: '#f7eedf',
                border: '1.5px solid rgba(201, 157, 90, 0.7)',
              }}
            >
              <Coffee className="h-5 w-5" />
            </button>
          )}

          {(hud.interaction || hud.isSeated || hud.isOnTrain) && (
            <button
              type="button"
              aria-label={hud.interaction?.promptAction || 'Interact'}
              onClick={(e) => { e.stopPropagation(); onInteract(); }}
              className="flex h-14 w-14 items-center justify-center rounded-full active:scale-95"
              style={{
                background: 'rgba(167, 122, 69, 0.94)',
                color: '#1f1510',
                border: '2px solid #f7eedf',
                boxShadow: '0 4px 16px rgba(0,0,0,0.45)',
              }}
            >
              <Hand className="h-6 w-6" />
            </button>
          )}

          <button
            type="button"
            aria-label="Jump"
            onClick={(e) => { e.stopPropagation(); onJump(); }}
            className="flex h-14 w-14 items-center justify-center rounded-full active:scale-95"
            style={{
              background: 'rgba(20, 29, 45, 0.86)',
              color: '#f1e8d9',
              border: '1.5px solid rgba(201, 157, 90, 0.6)',
            }}
          >
            <ArrowUp className="h-6 w-6" />
          </button>
        </div>
      </div>
    </div>
  );
};
