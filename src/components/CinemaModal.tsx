import React, { useEffect, useRef, useState } from 'react';
import { Film, Pause, Play, RotateCcw, Sparkles, Ticket, Volume2, VolumeX } from 'lucide-react';

interface ShortFilmDef {
  id: 'robin' | 'parcel' | 'lanterns';
  title: string;
  durationSec: number;
  tagline: string;
  badge: string;
  cost: number;
  posterColor: string;
  accent: string;
  captions: Array<{ at: number; text: string }>;
}

const SHORT_FILMS: ShortFilmDef[] = [
  {
    id: 'robin',
    title: "Pip's Warm Window",
    durationSec: 36,
    tagline: 'A tiny red-breasted robin follows golden candlelight across snowy roofs on Christmas Eve.',
    badge: 'Original Animated Short',
    cost: 0,
    posterColor: '#1a2f46',
    accent: '#e8b45c',
    captions: [
      { at: 0, text: 'On the quietest evening of December, a little robin searched for a warm window…' },
      { at: 0.25, text: 'Snowflakes drifted softly over the gables of Evermore Village.' },
      { at: 0.52, text: 'At last, an amber lantern flickered beside a wreath-hung sill.' },
      { at: 0.78, text: 'Inside, a teacup steamed, a fire crackled, and Pip was home for Christmas.' },
    ],
  },
  {
    id: 'parcel',
    title: 'The Midnight Parcel',
    durationSec: 36,
    tagline: 'A ribboned gift travels aboard the Alpine Express to reach a friend before sunrise.',
    badge: 'Original Animated Short',
    cost: 0,
    posterColor: '#3f1822',
    accent: '#f1cf88',
    captions: [
      { at: 0, text: 'One crimson parcel remained on the snowy platform as the station clock struck eleven.' },
      { at: 0.28, text: 'The Alpine Express whistled softly and carried it beneath a ribbon of stars.' },
      { at: 0.56, text: 'Across the pine valley, every cottage window glowed a warm welcome.' },
      { at: 0.8, text: 'Some gifts carry more than ribbons—they carry someone thinking of you.' },
    ],
  },
  {
    id: 'lanterns',
    title: 'Lanterns of New Year',
    durationSec: 36,
    tagline: 'Villagers gather beside Frostbell Pond to lift golden wishes into a hopeful new year.',
    badge: 'New Year Special Short',
    cost: 0,
    posterColor: '#183630',
    accent: '#ffd884',
    captions: [
      { at: 0, text: 'When the old year grew quiet, everyone carried a folded note down to the pond.' },
      { at: 0.27, text: 'On each paper square: a small hope, a kind wish, a new beginning.' },
      { at: 0.55, text: 'One by one, the golden lanterns rose to join the winter stars.' },
      { at: 0.8, text: 'May the year ahead be gentle, bright, and full of warmth. Happy New Year!' },
    ],
  },
];

const SEATS = [
  { id: 'A1', row: 'Front', label: 'A1' },
  { id: 'A2', row: 'Front', label: 'A2' },
  { id: 'A3', row: 'Front', label: 'A3' },
  { id: 'B1', row: 'Royal Center', label: 'B1' },
  { id: 'B2', row: 'Royal Center', label: 'B2' },
  { id: 'B3', row: 'Royal Center', label: 'B3' },
  { id: 'C1', row: 'Balcony', label: 'C1' },
  { id: 'C2', row: 'Balcony', label: 'C2' },
  { id: 'C3', row: 'Balcony', label: 'C3' },
];

interface CinemaModalProps {
  onScreeningChange: (active: boolean) => void;
  onClose: () => void;
}

export const CinemaModal: React.FC<CinemaModalProps> = ({ onScreeningChange, onClose }) => {
  const [step, setStep] = useState<'foyer' | 'seats' | 'playing'>('foyer');
  const [film, setFilm] = useState<ShortFilmDef>(SHORT_FILMS[0]);
  const [seatId, setSeatId] = useState('B2');
  const [snack, setSnack] = useState<'none' | 'popcorn' | 'cocoa'>('popcorn');
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(0); // 0..1
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressRef = useRef(0);
  const playingRef = useRef(true);

  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  useEffect(() => {
    onScreeningChange(step === 'playing' && playing);
    return () => onScreeningChange(false);
  }, [step, playing, onScreeningChange]);

  // Original copyright-free procedural animated canvas screening
  useEffect(() => {
    if (step !== 'playing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let lastTs = performance.now();
    const stars = Array.from({ length: 48 }, (_, i) => ({
      x: ((i * 97) % 640),
      y: ((i * 53) % 185),
      r: (i % 3 === 0 ? 1.8 : 1.0),
      tw: i * 0.7,
    }));
    const flakes = Array.from({ length: 55 }, (_, i) => ({
      x: ((i * 73) % 640),
      y: ((i * 41) % 360),
      sp: 18 + (i % 5) * 9,
      sz: 1.5 + (i % 3) * 0.9,
      ph: i * 0.9,
    }));

    const draw = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (playingRef.current) {
        progressRef.current = Math.min(1, progressRef.current + dt / film.durationSec);
        setProgress(progressRef.current);
      }
      const p = progressRef.current;
      const t = ts / 1000;
      const W = 640;
      const H = 360;

      // Sky gradient shifts subtly warmer toward finale
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      if (film.id === 'robin') {
        sky.addColorStop(0, p > 0.7 ? '#1d2b4e' : '#0f1830');
        sky.addColorStop(1, p > 0.7 ? '#3b3c58' : '#1f2c48');
      } else if (film.id === 'parcel') {
        sky.addColorStop(0, '#12182d');
        sky.addColorStop(1, '#2b243f');
      } else {
        sky.addColorStop(0, '#0d1c2e');
        sky.addColorStop(1, p > 0.6 ? '#2d3a4b' : '#162d38');
      }
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Twinkling stars
      stars.forEach((s) => {
        ctx.fillStyle = `rgba(255, 240, 200, ${0.4 + Math.sin(t * 2 + s.tw) * 0.35})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Soft snowy moon
      ctx.fillStyle = 'rgba(255, 244, 214, 0.9)';
      ctx.beginPath();
      ctx.arc(530, 74, 28, 0, Math.PI * 2);
      ctx.fill();

      // Rolling winter hills
      ctx.fillStyle = '#d9e5f0';
      ctx.beginPath();
      ctx.moveTo(0, 290);
      ctx.quadraticCurveTo(170, 245, 340, 285);
      ctx.quadraticCurveTo(500, 315, W, 265);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      // Film-specific storytelling scene
      if (film.id === 'robin') {
        // Cozy cottage + glowing window
        ctx.fillStyle = '#5a362a';
        ctx.fillRect(380, 175, 165, 125);
        ctx.fillStyle = '#f2ede4';
        ctx.beginPath();
        ctx.moveTo(360, 178);
        ctx.lineTo(462, 118);
        ctx.lineTo(565, 178);
        ctx.closePath();
        ctx.fill();
        // Warm window glow
        const wg = ctx.createRadialGradient(462, 232, 8, 462, 232, 74);
        wg.addColorStop(0, 'rgba(255, 214, 120, 0.95)');
        wg.addColorStop(1, 'rgba(255, 170, 60, 0)');
        ctx.fillStyle = wg;
        ctx.beginPath();
        ctx.arc(462, 232, 74, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffdf92';
        ctx.fillRect(438, 206, 48, 52);
        ctx.strokeStyle = '#4a291e';
        ctx.lineWidth = 4;
        ctx.strokeRect(438, 206, 48, 52);

        // Pip the flying robin travelling toward the sill!
        const rx = 85 + Math.min(1, p / 0.78) * 355;
        const ry = 165 - Math.sin(p * Math.PI * 2) * 26 + (p > 0.78 ? 62 : Math.sin(t * 7) * 6);
        ctx.fillStyle = '#6b4d37';
        ctx.beginPath();
        ctx.ellipse(rx, ry, 15, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#cf4c30';
        ctx.beginPath();
        ctx.arc(rx + 6, ry + 2, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f5b841';
        ctx.beginPath();
        ctx.moveTo(rx + 14, ry - 2);
        ctx.lineTo(rx + 23, ry + 1);
        ctx.lineTo(rx + 14, ry + 4);
        ctx.closePath();
        ctx.fill();
      } else if (film.id === 'parcel') {
        // Wooden railway trestle + Alpine Express moving left to right
        ctx.strokeStyle = '#3d2820';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(0, 265);
        ctx.lineTo(W, 265);
        ctx.stroke();
        const tx = -180 + p * 820;
        // Loco + 2 carriages
        for (let c = 0; c < 3; c++) {
          const cx = tx + c * 92;
          ctx.fillStyle = c === 2 ? '#1a4236' : '#6e1e2c';
          ctx.fillRect(cx, 224, 78, 38);
          ctx.fillStyle = '#ffdf92';
          ctx.fillRect(cx + 12, 232, 16, 14);
          ctx.fillRect(cx + 38, 232, 16, 14);
          ctx.fillStyle = '#1b1e24';
          ctx.beginPath();
          ctx.arc(cx + 18, 264, 7, 0, Math.PI * 2);
          ctx.arc(cx + 58, 264, 7, 0, Math.PI * 2);
          ctx.fill();
        }
        // Soft steam puffs
        for (let s = 0; s < 4; s++) {
          ctx.fillStyle = `rgba(240, 245, 255, ${0.35 - s * 0.07})`;
          ctx.beginPath();
          ctx.arc(tx + 245 - s * 18, 204 - s * 12 - Math.sin(t * 2 + s) * 3, 10 + s * 4, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Golden New Year lanterns rising over Frostbell Pond
        ctx.fillStyle = 'rgba(130, 178, 214, 0.55)';
        ctx.beginPath();
        ctx.ellipse(320, 304, 185, 26, 0, 0, Math.PI * 2);
        ctx.fill();
        for (let i = 0; i < 16; i++) {
          const lx = 110 + ((i * 61) % 420) + Math.sin(t * 0.9 + i) * 14;
          const rise = (p * 260 + i * 24) % 280;
          const ly = 290 - rise;
          const lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, 22);
          lg.addColorStop(0, 'rgba(255, 230, 140, 0.95)');
          lg.addColorStop(1, 'rgba(255, 166, 52, 0)');
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.arc(lx, ly, 22, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffe59c';
          ctx.fillRect(lx - 5, ly - 7, 10, 13);
        }
      }

      // Gentle falling snow across film frame
      ctx.fillStyle = 'rgba(255, 252, 245, 0.85)';
      flakes.forEach((f) => {
        const fx = (f.x + Math.sin(t * 0.9 + f.ph) * 18 + W) % W;
        const fy = (f.y + t * f.sp) % H;
        ctx.beginPath();
        ctx.arc(fx, fy, f.sz, 0, Math.PI * 2);
        ctx.fill();
      });

      // Cinema curtain vignette + caption bar
      ctx.fillStyle = 'rgba(10, 14, 24, 0.35)';
      ctx.fillRect(0, 0, 16, H);
      ctx.fillRect(W - 16, 0, 16, H);

      const activeCaption = [...film.captions].reverse().find((c) => p >= c.at)?.text ?? film.captions[0].text;
      ctx.fillStyle = 'rgba(12, 16, 26, 0.72)';
      ctx.fillRect(40, H - 52, W - 80, 36);
      ctx.font = 'italic 14px Georgia, serif';
      ctx.fillStyle = '#f9efe0';
      ctx.textAlign = 'center';
      ctx.fillText(activeCaption, W / 2, H - 29);

      if (p >= 1) {
        ctx.fillStyle = 'rgba(12, 16, 26, 0.6)';
        ctx.fillRect(0, 0, W, H);
        ctx.font = 'bold 28px Georgia, serif';
        ctx.fillStyle = '#f5d78e';
        ctx.fillText('The End — Happy New Year', W / 2, H / 2 - 6);
        ctx.font = '15px Georgia, serif';
        ctx.fillStyle = '#f3e7d2';
        ctx.fillText('Evermore Picture House', W / 2, H / 2 + 24);
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [step, film]);

  const startFilm = () => {
    progressRef.current = 0;
    setProgress(0);
    setPlaying(true);
    setStep('playing');
  };

  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-display text-3xl font-semibold text-[#391c22]">
            <Film className="h-6 w-6 text-[#681d2a]" /> Evermore Christmas Cinema
          </h2>
          <p className="mt-1 text-sm text-[#664b3d]">
            {step === 'foyer' && 'Welcome to the Old English Picture House — pick a festive short film for tonight’s screening.'}
            {step === 'seats' && `Choose your velvet seat for "${film.title}" in the warm lantern-lit auditorium.`}
            {step === 'playing' && `Seated in ${seatId} · "${film.title}"${snack !== 'none' ? ` with warm ${snack}` : ''}`}
          </p>
        </div>
      </div>
      <div className="evermore-ornament-rule my-3.5" />

      {step === 'foyer' && (
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-3">
            {SHORT_FILMS.map((f) => {
              const selected = film.id === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilm(f)}
                  className={`rounded-md border p-3 text-left transition ${
                    selected
                      ? 'border-[#681d2a] bg-[#f4e6cf] shadow-md ring-1 ring-[#a77a45]'
                      : 'border-[#a77a45]/40 bg-[#fbf5e9] hover:bg-[#f2e5cf]'
                  }`}
                >
                  <div
                    className="mb-2 flex h-20 items-center justify-center rounded border border-[#a77a45]/50 text-center"
                    style={{ background: f.posterColor, color: f.accent }}
                  >
                    <div className="px-2">
                      <Sparkles className="mx-auto mb-1 h-4 w-4" />
                      <div className="font-display text-sm font-semibold leading-tight">{f.title}</div>
                    </div>
                  </div>
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#681d2a]">{f.badge}</div>
                  <p className="mt-1 text-xs leading-snug text-[#4e3429]">{f.tagline}</p>
                  <div className="mt-2 flex items-center justify-between text-[11px] font-medium text-[#183b32]">
                    <span>Admission: Free</span>
                    <span>{f.durationSec}s short</span>
                  </div>
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#a77a45]/35 bg-[#fbf5e9] px-3 py-2 text-xs text-[#4b3328]">
            <span>Concessions pairing:</span>
            <div className="flex gap-1.5">
              {(['none', 'popcorn', 'cocoa'] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setSnack(opt)}
                  className={`rounded px-2.5 py-1 font-medium capitalize ${
                    snack === opt ? 'bg-[#183b32] text-[#f7eedf]' : 'bg-[#eee2cb] text-[#391c22]'
                  }`}
                >
                  {opt === 'none' ? 'Just the Film' : opt === 'popcorn' ? 'Buttered Popcorn' : 'Hot Cocoa'}
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setStep('seats')}
            className="evermore-btn-burgundy flex w-full items-center justify-center gap-2 rounded-md py-2.5 text-sm font-semibold"
          >
            <Ticket className="h-4 w-4" /> Pick Seat & Enter Auditorium
          </button>
        </div>
      )}

      {step === 'seats' && (
        <div className="space-y-4">
          <div className="rounded-md bg-[#1f1820] px-4 py-2 text-center font-display text-sm tracking-[0.22em] text-[#f4d48b]">
            PROJECTION SCREEN · {film.title.toUpperCase()}
          </div>
          <div className="mx-auto grid max-w-sm grid-cols-3 gap-2">
            {SEATS.map((s) => {
              const active = seatId === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSeatId(s.id)}
                  className={`rounded-t-lg border px-3 py-2.5 text-xs font-semibold transition ${
                    active
                      ? 'border-[#e8c47a] bg-[#7c1f2e] text-[#f7eedf] shadow'
                      : 'border-[#a77a45]/40 bg-[#fbf5e9] text-[#391c22] hover:bg-[#ecdcc0]'
                  }`}
                >
                  {s.label}
                  <div className={`text-[10px] font-normal ${active ? 'text-[#f2dfc0]' : 'text-[#6e5243]'}`}>{s.row}</div>
                </button>
              );
            })}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setStep('foyer')}
              className="rounded-md border border-[#a77a45]/50 px-4 py-2 text-xs font-semibold text-[#391c22] hover:bg-[#efe3cd]"
            >
              Back to Foyer
            </button>
            <button
              type="button"
              onClick={startFilm}
              className="evermore-btn-forest flex flex-1 items-center justify-center gap-2 rounded-md py-2 text-sm font-semibold"
            >
              <Play className="h-4 w-4" /> Take Seat {seatId} & Watch Film
            </button>
          </div>
        </div>
      )}

      {step === 'playing' && (
        <div className="space-y-3">
          <div className="overflow-hidden rounded-md border-2 border-[#a77a45] bg-[#0c1220] shadow-xl">
            <canvas ref={canvasRef} width={640} height={360} className="block aspect-video w-full" />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="flex items-center gap-1.5 rounded bg-[#681d2a] px-3 py-1.5 text-xs font-semibold text-[#f7eedf]"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {playing ? 'Pause' : 'Resume'}
            </button>
            <button
              type="button"
              onClick={() => { progressRef.current = 0; setProgress(0); setPlaying(true); }}
              className="flex items-center gap-1 rounded border border-[#a77a45]/50 bg-[#fbf5e9] px-2.5 py-1.5 text-xs font-medium text-[#391c22]"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Replay
            </button>
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              className="flex items-center gap-1 rounded border border-[#a77a45]/50 bg-[#fbf5e9] px-2.5 py-1.5 text-xs font-medium text-[#391c22]"
              aria-label={muted ? 'Unmute film captions audio' : 'Mute film audio'}
            >
              {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            </button>
            <div className="h-2 min-w-[100px] flex-1 overflow-hidden rounded-full bg-[#391c22]/20">
              <div className="h-full bg-[#681d2a] transition-all duration-100" style={{ width: `${Math.round(progress * 100)}%` }} />
            </div>
            <button
              type="button"
              onClick={() => {
                onScreeningChange(false);
                onClose();
              }}
              className="rounded border border-[#183b32]/50 bg-[#183b32] px-3 py-1.5 text-xs font-semibold text-[#f7eedf]"
            >
              Stand Up & Leave
            </button>
          </div>
          <p className="text-[11px] italic text-[#6c4f41]">
            Village soundtrack gently pauses during screenings. All Evermore films are original copyright-free animated stories.
          </p>
        </div>
      )}
    </div>
  );
};

const WISH_WALL_KEY = 'evermore.newyear.wishes.v1';

const SEED_WISHES = [
  { id: 'seed1', author: 'Clara (Shopkeeper)', text: 'May everyone find a warm table and a good cup of cocoa this winter.' },
  { id: 'seed2', author: 'Arthur (Stationmaster)', text: 'Wishing safe journeys home and bright mornings in the new year.' },
  { id: 'seed3', author: 'Mina (Sugarplum Café)', text: 'Here is to quiet snowfalls, old songs, and new friendships.' },
];

export const WishWallModal: React.FC<{ onWishPinned: (text: string) => void; onClose: () => void }> = ({
  onWishPinned,
  onClose,
}) => {
  const [notes, setNotes] = useState<Array<{ id: string; author: string; text: string }>>(() => {
    try {
      const raw = localStorage.getItem(WISH_WALL_KEY);
      const saved = raw ? JSON.parse(raw) : [];
      return Array.isArray(saved) ? [...saved, ...SEED_WISHES] : SEED_WISHES;
    } catch {
      return SEED_WISHES;
    }
  });
  const [draft, setDraft] = useState('');

  const addWish = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const entry = { id: `ny_${Date.now()}`, author: 'Your Private Wish', text };
    const next = [entry, ...notes];
    setNotes(next);
    try {
      const mine = next.filter((n) => !n.id.startsWith('seed'));
      localStorage.setItem(WISH_WALL_KEY, JSON.stringify(mine));
    } catch {
      // ignore storage errors
    }
    setDraft('');
    onWishPinned(text);
  };

  return (
    <div>
      <h2 className="flex items-center gap-2 font-display text-3xl font-semibold text-[#391c22]">
        <Sparkles className="h-6 w-6 text-[#a77a45]" /> Evermore Old Hall — New Year Wish Wall
      </h2>
      <p className="mt-1 text-sm text-[#664b3d]">
        A historic stone gallery of hope, memories, and new beginnings. Your personal notes stay saved privately on this device.
      </p>
      <div className="evermore-ornament-rule my-4" />

      <form onSubmit={addWish} className="mb-4 flex gap-2">
        <input
          type="text"
          maxLength={140}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Write a hope or wish for the new year…"
          className="min-w-0 flex-1 rounded border border-[#a77a45]/55 bg-[#fbf5e9] px-3 py-2 text-sm text-[#2b1d17] placeholder:text-[#8c7060]"
        />
        <button type="submit" className="evermore-btn-burgundy shrink-0 rounded px-4 py-2 text-xs font-semibold">
          Pin Wish
        </button>
      </form>

      <div className="grid max-h-60 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
        {notes.map((n) => (
          <div
            key={n.id}
            className="rounded border border-[#a77a45]/45 bg-[#fbf5e9] p-3 shadow-sm"
          >
            <p className="font-display text-base italic leading-snug text-[#391c22]">“{n.text}”</p>
            <div className="mt-1.5 text-[11px] font-semibold text-[#681d2a]">— {n.author}</div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={onClose}
        className="evermore-btn-forest mt-4 w-full rounded-md py-2 text-xs font-semibold"
      >
        Return to Evermore
      </button>
    </div>
  );
};
