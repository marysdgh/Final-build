import React, { useCallback, useEffect, useRef, useState } from 'react';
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

const DEAD_ZONE = 0.12;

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
  const [isActive, setIsActive] = useState(false);
  const [running, setRunning] = useState(false);
  const runningRef = useRef(false);
  const lastVecRef = useRef<{ forward: number; right: number }>({ forward: 0, right: 0 });
  const joyOrigin = useRef<{ x: number; y: number; id: number; maxR: number } | null>(null);
  const joyElRef = useRef<HTMLDivElement | null>(null);
  const lookLast = useRef<{ x: number; y: number; id: number } | null>(null);

  const scale = settings.mobileButtonScale;
  const bottomPx = 18 + settings.mobileButtonOffsetY;
  const padSize = Math.round(118 * scale);
  const maxR = Math.round(40 * scale);
  const canDrink =
    hud.heldItem?.type === 'hot_chocolate' ||
    hud.heldItem?.type === 'cinnamon_latte' ||
    hud.heldItem?.type === 'iced_drink' ||
    hud.heldItem?.type === 'yule_log' ||
    hud.heldItem?.type === 'gingerbread' ||
    hud.heldItem?.type === 'pastry';

  const resetJoystick = useCallback(() => {
    const activeId = joyOrigin.current?.id;
    joyOrigin.current = null;
    lastVecRef.current = { forward: 0, right: 0 };
    setIsActive(false);
    setKnob({ x: 0, y: 0 });
    onMove(0, 0, runningRef.current);
    if (activeId !== undefined && joyElRef.current?.hasPointerCapture?.(activeId)) {
      try {
        joyElRef.current.releasePointerCapture(activeId);
      } catch {
        // ignore if already released
      }
    }
  }, [onMove]);

  // Safety reset on viewport rotation, resize, window blur, or stray touch cancellation
  useEffect(() => {
    const onGlobalCancel = (e: PointerEvent) => {
      if (joyOrigin.current && e.pointerId === joyOrigin.current.id) resetJoystick();
      if (lookLast.current && e.pointerId === lookLast.current.id) lookLast.current = null;
    };
    const onBlurOrResize = () => {
      if (joyOrigin.current) resetJoystick();
      lookLast.current = null;
    };
    window.addEventListener('pointerup', onGlobalCancel);
    window.addEventListener('pointercancel', onGlobalCancel);
    window.addEventListener('blur', onBlurOrResize);
    window.addEventListener('resize', onBlurOrResize);
    window.addEventListener('orientationchange', onBlurOrResize);
    return () => {
      window.removeEventListener('pointerup', onGlobalCancel);
      window.removeEventListener('pointercancel', onGlobalCancel);
      window.removeEventListener('blur', onBlurOrResize);
      window.removeEventListener('resize', onBlurOrResize);
      window.removeEventListener('orientationchange', onBlurOrResize);
      lastVecRef.current = { forward: 0, right: 0 };
      onMove(0, 0, false);
    };
  }, [resetJoystick, onMove]);

  const applyStickPosition = (clientX: number, clientY: number) => {
    const origin = joyOrigin.current;
    if (!origin) return;
    const dx = clientX - origin.x;
    const dy = clientY - origin.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(origin.maxR, dist);
    const nx = dist > 0.5 ? (dx / dist) * (clamped / origin.maxR) : 0;
    const ny = dist > 0.5 ? (dy / dist) * (clamped / origin.maxR) : 0;
    setKnob({ x: nx * origin.maxR, y: ny * origin.maxR });

    const mag = Math.hypot(nx, ny);
    if (mag < DEAD_ZONE) {
      lastVecRef.current = { forward: 0, right: 0 };
      onMove(0, 0, runningRef.current);
      return;
    }

    // Smooth analog remap from dead-zone to 1.0, clamped to unit circle so diagonals are never faster
    const scaledMag = Math.min(1, (mag - DEAD_ZONE) / (1 - DEAD_ZONE));
    const ux = nx / mag;
    const uy = ny / mag;
    const forward = -uy * scaledMag;
    const right = ux * scaledMag;
    lastVecRef.current = { forward, right };
    onMove(forward, right, runningRef.current);
  };

  const handleJoyStart = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (joyOrigin.current && joyOrigin.current.id !== e.pointerId) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // safe fallback: window listeners still track release
    }
    const rect = e.currentTarget.getBoundingClientRect();
    joyOrigin.current = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
      id: e.pointerId,
      maxR,
    };
    setIsActive(true);
    applyStickPosition(e.clientX, e.clientY);
  };

  const handleJoyMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!joyOrigin.current || joyOrigin.current.id !== e.pointerId) return;
    e.preventDefault();
    e.stopPropagation();
    applyStickPosition(e.clientX, e.clientY);
  };

  const handleJoyEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!joyOrigin.current || joyOrigin.current.id !== e.pointerId) return;
    e.preventDefault();
    e.stopPropagation();
    resetJoystick();
  };

  const handleLookStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    lookLast.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
  };

  const handleLookMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!lookLast.current || lookLast.current.id !== e.pointerId) return;
    e.preventDefault();
    const dx = e.clientX - lookLast.current.x;
    const dy = e.clientY - lookLast.current.y;
    lookLast.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
    onLook(dx * 1.4, dy * 1.4);
  };

  const handleLookEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (lookLast.current?.id === e.pointerId) lookLast.current = null;
  };

  const modeLabel: CameraMode = hud.cameraMode;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 select-none md:hidden">
      {/* Right-side invisible touch camera drag region above buttons (touch-none prevents browser panning) */}
      <div
        className="pointer-events-auto touch-none absolute top-16 right-0 bottom-44 left-1/2"
        onPointerDown={handleLookStart}
        onPointerMove={handleLookMove}
        onPointerUp={handleLookEnd}
        onPointerCancel={handleLookEnd}
        aria-label="Camera look area"
      />

      {/* Left Virtual Movement Joystick — Evermore Frosted Parchment & Antique Gold */}
      <div
        ref={joyElRef}
        data-testid="mobile-joystick"
        role="application"
        aria-label="Movement joystick"
        className="pointer-events-auto touch-none absolute flex items-center justify-center rounded-full transition-shadow duration-150"
        style={{
          left: `max(16px, env(safe-area-inset-left))`,
          bottom: `calc(${bottomPx}px + env(safe-area-inset-bottom))`,
          width: `${padSize}px`,
          height: `${padSize}px`,
          background: isActive
            ? 'radial-gradient(circle, rgba(247, 238, 223, 0.28) 0%, rgba(28, 34, 48, 0.62) 100%)'
            : 'radial-gradient(circle, rgba(247, 238, 223, 0.2) 0%, rgba(20, 26, 40, 0.48) 100%)',
          border: isActive
            ? '2px solid rgba(232, 196, 122, 0.88)'
            : '1.5px solid rgba(214, 178, 112, 0.56)',
          boxShadow: isActive
            ? '0 0 0 4px rgba(232, 196, 122, 0.16), 0 8px 22px rgba(0, 0, 0, 0.38)'
            : 'inset 0 1px 0 rgba(255, 248, 235, 0.28), 0 6px 18px rgba(0, 0, 0, 0.32)',
        }}
        onPointerDown={handleJoyStart}
        onPointerMove={handleJoyMove}
        onPointerUp={handleJoyEnd}
        onPointerCancel={handleJoyEnd}
        onLostPointerCapture={() => {
          if (joyOrigin.current) resetJoystick();
        }}
      >
        {/* Subtle cardinal direction ticks */}
        <span className="pointer-events-none absolute top-2.5 h-1.5 w-1.5 rounded-full bg-[#f3e4c3]/60" />
        <span className="pointer-events-none absolute bottom-2.5 h-1.5 w-1.5 rounded-full bg-[#f3e4c3]/60" />
        <span className="pointer-events-none absolute left-2.5 h-1.5 w-1.5 rounded-full bg-[#f3e4c3]/60" />
        <span className="pointer-events-none absolute right-2.5 h-1.5 w-1.5 rounded-full bg-[#f3e4c3]/60" />

        {/* Subtle inner neutral ring */}
        <span
          className="pointer-events-none absolute rounded-full border border-[#f5e7cb]/25"
          style={{ width: `${Math.round(padSize * 0.44)}px`, height: `${Math.round(padSize * 0.44)}px` }}
        />

        {/* Circular Thumb Knob (pointer-events-none prevents hit-test stealing) */}
        <div
          className="pointer-events-none rounded-full transition-transform duration-75"
          style={{
            width: `${Math.round(44 * scale)}px`,
            height: `${Math.round(44 * scale)}px`,
            transform: `translate(${knob.x}px, ${knob.y}px) scale(${isActive ? 1.06 : 1})`,
            background: 'radial-gradient(circle at 35% 30%, #f5e6c8 0%, #c99d5a 55%, #8a642e 100%)',
            border: '2px solid rgba(251, 245, 233, 0.92)',
            boxShadow: isActive
              ? '0 6px 18px rgba(0, 0, 0, 0.52), 0 0 12px rgba(232, 196, 122, 0.4)'
              : '0 4px 12px rgba(0, 0, 0, 0.42)',
          }}
        />
      </div>

      {/* Right Action Cluster — Non-overlapping Touch Controls + Dedicated Camera Switch */}
      <div
        className="pointer-events-auto touch-none absolute flex flex-col items-end gap-2.5"
        style={{
          right: `max(16px, env(safe-area-inset-right))`,
          bottom: `calc(${bottomPx}px + env(safe-area-inset-bottom))`,
          transform: `scale(${scale})`,
          transformOrigin: 'bottom right',
        }}
      >
        <div className="flex items-center gap-2.5">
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
              const next = !runningRef.current;
              runningRef.current = next;
              setRunning(next);
              // Keep active joystick vector intact when toggling Run mid-walk!
              onMove(lastVecRef.current.forward, lastVecRef.current.right, next);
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
              aria-label="Enjoy held treat or beverage"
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
