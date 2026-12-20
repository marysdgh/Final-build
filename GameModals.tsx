import React, { useEffect, useState } from 'react';
import { X, MapPin, Gift, Mail, Lock, Sparkles, TrainFront, Volume2, RotateCcw, Eye, PersonStanding, Send, Check } from 'lucide-react';
import {
  ActiveModal,
  AudioSettings,
  AvatarAppearance,
  CameraSettings,
  GiftCodeInfo,
  HudSnapshot,
  InventoryItem,
  OwnerSubmission,
  QuestState,
  WeatherMode,
  WishEntry,
} from '../game/types';
import {
  AVATAR_PRESETS,
  CAFE_MENU,
  COLLECTIBLES,
  CRAFT_RECIPES,
  RIBBON_COLORS,
  TRAIN_STATIONS,
  WRAPPING_PAPERS,
} from '../game/worldData';

interface GameModalsProps {
  modal: ActiveModal;
  onClose: () => void;
  hud: HudSnapshot;
  cameraSettings: CameraSettings;
  onUpdateCameraSettings: (s: CameraSettings) => void;
  audioSettings: AudioSettings;
  onUpdateAudioSettings: (s: AudioSettings) => void;
  weather: WeatherMode;
  onUpdateWeather: (w: WeatherMode) => void;
  appearance: AvatarAppearance;
  onUpdateAppearance: (a: AvatarAppearance) => void;
  inventory: InventoryItem[];
  onAddInventory: (item: InventoryItem) => void;
  wishes: WishEntry[];
  onAddWish: (text: string) => void;
  quests: QuestState[];
  onCompleteQuest: (id: string) => void;
  collectedIds: string[];
  onOrderCafe: (menuId: string) => void;
  onCraftGift: (recipeId: string, paperColor: string, ribbonColor: string, tag: string) => void;
  onDrawWish: () => void;
  onSpinMystery: () => Promise<InventoryItem | null>;
  onTeleport: (x: number, z: number, yaw: number, label: string) => void;
  onBoardTrain: () => void;
  onLeaveTrain: () => void;
  getSchedule: () => Array<{ station: { id: string; name: string }; etaSeconds: number; isCurrent: boolean }>;
  onReturnToGlobe: () => void;
  onJoinRoom: (roomId: string) => void;
  chatMessages: Array<{ id: string; sender: string; text: string; at: number }>;
  onSendChat: (text: string) => void;
}

const formatKey = (code: string) => code.replace(/^Key/, '').replace(/^Digit/, '');

const MAP_LANDMARKS = [
  { id: 'square', name: 'Grand Tree Square', x: 0, z: 7.2, yaw: 0, desc: 'Central plaza & tree' },
  { id: 'cafe', name: 'Sugarplum Café', x: -6.8, z: 3.0, yaw: Math.PI / 2, desc: 'Drinks & pastries' },
  { id: 'hearth', name: 'The Hearth', x: -5.4, z: 14.5, yaw: Math.PI / 2, desc: 'Fireplace & radio' },
  { id: 'post', name: 'Secret Post Office', x: -8.6, z: -9.8, yaw: Math.PI / 2, desc: 'Letters & owner mail' },
  { id: 'workshop', name: "Santa's Workshop", x: 1.4, z: -11.4, yaw: 0, desc: 'Craft & wrap gifts' },
  { id: 'station', name: 'Central Station', x: 21.8, z: -9.0, yaw: -Math.PI / 2, desc: 'Board Alpine Express' },
  { id: 'pond', name: 'Frostbell Pond', x: 4.8, z: 13.4, yaw: -Math.PI / 2, desc: 'Frozen skating pond' },
  { id: 'overlook', name: 'Starlight Overlook', x: -22.8, z: 6.0, yaw: -Math.PI / 2, desc: 'Scenic village view' },
];

export const GameModals: React.FC<GameModalsProps> = ({
  modal,
  onClose,
  hud,
  cameraSettings,
  onUpdateCameraSettings,
  audioSettings,
  onUpdateAudioSettings,
  weather,
  onUpdateWeather,
  appearance,
  onUpdateAppearance,
  inventory,
  onAddInventory,
  wishes,
  quests,
  onCompleteQuest,
  collectedIds,
  onOrderCafe,
  onCraftGift,
  onDrawWish,
  onSpinMystery,
  onTeleport,
  onBoardTrain,
  onLeaveTrain,
  getSchedule,
  onReturnToGlobe,
  onJoinRoom,
  chatMessages,
  onSendChat,
}) => {
  // Local form states
  const [rebinding, setRebinding] = useState(false);
  const [giftCode, setGiftCode] = useState('');
  const [giftResult, setGiftResult] = useState<{ ok: boolean; msg: string; giftName?: string; letterText?: string } | null>(null);
  const [craftRecipe, setCraftRecipe] = useState(CRAFT_RECIPES[0].id);
  const [craftPaper, setCraftPaper] = useState(WRAPPING_PAPERS[0].color);
  const [craftRibbon, setCraftRibbon] = useState(RIBBON_COLORS[0].color);
  const [craftTag, setCraftTag] = useState('With love from Evermore');
  const [mysteryReward, setMysteryReward] = useState<InventoryItem | null>(null);
  const [postSubject, setPostSubject] = useState('');
  const [postMessage, setPostMessage] = useState('');
  const [postAnon, setPostAnon] = useState(false);
  const [postStatus, setPostStatus] = useState<string | null>(null);
  const [ownerPass, setOwnerPass] = useState('');
  const [ownerToken, setOwnerToken] = useState<string | null>(null);
  const [ownerMail, setOwnerMail] = useState<OwnerSubmission[]>([]);
  const [ownerCodes, setOwnerCodes] = useState<GiftCodeInfo[]>([]);
  const [ownerErr, setOwnerErr] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [newCodeText, setNewCodeText] = useState('');
  const [newCodeGift, setNewCodeGift] = useState('');
  const [newCodeType, setNewCodeType] = useState<'santa' | 'tree'>('santa');

  useEffect(() => {
    if (!rebinding) return;
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.code === 'Escape') {
        setRebinding(false);
        return;
      }
      onUpdateCameraSettings({ ...cameraSettings, toggleKey: e.code });
      setRebinding(false);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [rebinding, cameraSettings, onUpdateCameraSettings]);

  if (!modal) return null;

  const redeemGiftCode = async (type: 'santa' | 'tree') => {
    setGiftResult(null);
    try {
      const res = await fetch('/api/gift/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: giftCode, type, playerName: appearance.name }),
      });
      const data = await res.json();
      if (!data.ok) {
        setGiftResult({ ok: false, msg: data.message || 'Could not redeem code.' });
        return;
      }
      const d = data.delivery;
      setGiftResult({ ok: true, msg: `Delivered: ${d.giftName}`, giftName: d.giftName, letterText: d.letterText });
      onAddInventory({
        id: d.id,
        name: d.giftName,
        category: 'gift',
        description: d.giftDescription,
        color: d.giftColor,
        accent: d.ribbonColor,
        acquiredAt: d.acquiredAt,
        giftTag: d.letterText,
      });
    } catch {
      setGiftResult({ ok: false, msg: 'Could not reach the village delivery office.' });
    }
  };

  const submitPostLetter = async () => {
    setPostStatus(null);
    try {
      const res = await fetch('/api/post-office/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderName: appearance.name,
          anonymous: postAnon,
          kind: 'letter',
          subject: postSubject || 'Winter Greeting',
          message: postMessage,
        }),
      });
      const data = await res.json();
      if (data.ok) {
        setPostStatus(data.message);
        setPostSubject('');
        setPostMessage('');
      } else {
        setPostStatus(data.message);
      }
    } catch {
      setPostStatus('Postal owl could not reach the server.');
    }
  };

  const fetchOwnerInbox = async (token: string) => {
    const res = await fetch('/api/owner/inbox', {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (data.ok) {
      setOwnerMail(data.submissions);
      setOwnerCodes(data.codes);
    }
  };

  const loginOwner = async () => {
    setOwnerErr(null);
    const res = await fetch('/api/owner/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode: ownerPass }),
    });
    const data = await res.json();
    if (!data.ok) {
      setOwnerErr(data.message || 'Invalid passcode');
      return;
    }
    setOwnerToken(data.token);
    await fetchOwnerInbox(data.token);
  };

  const createOwnerCode = async () => {
    if (!ownerToken || !newCodeText.trim() || !newCodeGift.trim()) return;
    await fetch('/api/owner/codes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
      body: JSON.stringify({
        code: newCodeText,
        type: newCodeType,
        giftName: newCodeGift,
        recipientName: 'Dear Guest',
        singleUse: true,
      }),
    });
    setNewCodeText('');
    setNewCodeGift('');
    await fetchOwnerInbox(ownerToken);
  };

  const updateMailStatus = async (id: string, status: 'accepted' | 'archived' | 'delete') => {
    if (!ownerToken) return;
    await fetch('/api/owner/inbox/status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
      body: JSON.stringify({ id, status }),
    });
    await fetchOwnerInbox(ownerToken);
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4" style={{ background: 'rgba(10, 14, 24, 0.56)' }}>
      <div
        role="dialog"
        aria-modal="true"
        className="evermore-parchment relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-lg p-6 md:p-7"
      >
        <button
          type="button"
          aria-label="Close dialog"
          onClick={onClose}
          className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full text-[#4d352a] transition-colors hover:bg-[#681d2a]/10"
        >
          <X className="h-5 w-5" />
        </button>

        {/* SETTINGS & DUAL CAMERA CONFIGURATION */}
        {modal === 'settings' && (
          <div>
            <h2 className="font-display text-3xl font-semibold text-[#391c22]">Settings & Perspective</h2>
            <p className="mt-1 text-sm text-[#664b3d]">Tune both first-person and third-person cameras, comfort, audio, and atmosphere.</p>
            <div className="evermore-ornament-rule my-4" />

            {/* Perspective selector */}
            <div className="mb-5">
              <div className="mb-2 text-xs font-semibold tracking-wider text-[#681d2a] uppercase">Active Camera Mode</div>
              <div className="grid grid-cols-2 gap-2.5">
                {(['TPP', 'FPP'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => onUpdateCameraSettings({ ...cameraSettings, preferredMode: m })}
                    className={`flex items-center justify-center gap-2 rounded-md border px-4 py-2.5 text-sm font-semibold transition-colors ${
                      hud.cameraMode === m
                        ? 'border-[#a77a45] bg-[#681d2a] text-[#f7eedf]'
                        : 'border-[#a77a45]/40 bg-[#f6ecda] text-[#3a251c] hover:bg-[#eedfc4]'
                    }`}
                  >
                    {m === 'FPP' ? <Eye className="h-4 w-4" /> : <PersonStanding className="h-4 w-4" />}
                    <span>{m === 'FPP' ? 'First-Person (FPP)' : 'Third-Person (TPP)'}</span>
                  </button>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between text-sm">
                <span>Desktop Toggle Shortcut</span>
                <button
                  type="button"
                  onClick={() => setRebinding(true)}
                  className="rounded border border-[#a77a45]/60 bg-[#f7eedf] px-3 py-1 font-mono text-xs font-semibold text-[#4e212a]"
                >
                  {rebinding ? 'Press any key…' : formatKey(cameraSettings.toggleKey)}
                </button>
              </div>
            </div>

            <div className="grid gap-3.5 md:grid-cols-2">
              <SliderRow label="Field of View (FOV)" value={cameraSettings.fov} min={55} max={88} step={1} unit="°"
                onChange={(v) => onUpdateCameraSettings({ ...cameraSettings, fov: v })} />
              <SliderRow label="TPP Camera Distance" value={cameraSettings.tppDistance} min={2.6} max={7.5} step={0.1} unit="m"
                onChange={(v) => onUpdateCameraSettings({ ...cameraSettings, tppDistance: v })} />
              <SliderRow label="Mouse Sensitivity" value={cameraSettings.mouseSensitivity} min={0.2} max={2.5} step={0.1}
                onChange={(v) => onUpdateCameraSettings({ ...cameraSettings, mouseSensitivity: v })} />
              <SliderRow label="Mobile Sensitivity" value={cameraSettings.mobileSensitivity} min={0.2} max={2.5} step={0.1}
                onChange={(v) => onUpdateCameraSettings({ ...cameraSettings, mobileSensitivity: v })} />
              <SliderRow label="Head Bob Intensity" value={cameraSettings.headBobIntensity} min={0} max={1} step={0.05}
                onChange={(v) => onUpdateCameraSettings({ ...cameraSettings, headBobIntensity: v })} />
              <SliderRow label="Motion Comfort Scale" value={cameraSettings.motionIntensity} min={0} max={1} step={0.05}
                onChange={(v) => onUpdateCameraSettings({ ...cameraSettings, motionIntensity: v })} />
              <SliderRow label="Mobile Button Size" value={cameraSettings.mobileButtonScale} min={0.8} max={1.3} step={0.05}
                onChange={(v) => onUpdateCameraSettings({ ...cameraSettings, mobileButtonScale: v })} />
              <SliderRow label="Mobile Vertical Offset" value={cameraSettings.mobileButtonOffsetY} min={0} max={60} step={2} unit="px"
                onChange={(v) => onUpdateCameraSettings({ ...cameraSettings, mobileButtonOffsetY: v })} />
            </div>

            <label className="mt-3 flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={cameraSettings.invertY}
                onChange={(e) => onUpdateCameraSettings({ ...cameraSettings, invertY: e.target.checked })}
              />
              Invert Vertical Camera Look
            </label>

            <div className="evermore-ornament-rule my-4" />

            {/* Weather & Audio */}
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <div className="mb-2 text-xs font-semibold tracking-wider text-[#681d2a] uppercase">Snowfall Atmosphere</div>
                <div className="flex gap-2">
                  {(['gentle', 'heavy', 'clear'] as const).map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => onUpdateWeather(w)}
                      className={`rounded border px-3 py-1.5 text-xs font-medium capitalize ${
                        weather === w ? 'border-[#a77a45] bg-[#183b32] text-[#f1e8d9]' : 'border-[#a77a45]/40 bg-[#f6ecda] text-[#3a251c]'
                      }`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold tracking-wider text-[#681d2a] uppercase">
                  <span className="flex items-center gap-1"><Volume2 className="h-3.5 w-3.5" /> Sound</span>
                  <button type="button" onClick={() => onUpdateAudioSettings({ ...audioSettings, muted: !audioSettings.muted })} className="underline">
                    {audioSettings.muted ? 'Unmute' : 'Mute'}
                  </button>
                </div>
                <SliderRow label="Music Box" value={audioSettings.musicVolume} min={0} max={1} step={0.05}
                  onChange={(v) => onUpdateAudioSettings({ ...audioSettings, musicVolume: v })} />
                <SliderRow label="Ambience" value={audioSettings.ambienceVolume} min={0} max={1} step={0.05}
                  onChange={(v) => onUpdateAudioSettings({ ...audioSettings, ambienceVolume: v })} />
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#a77a45]/30 pt-4">
              <button
                type="button"
                onClick={() => { onReturnToGlobe(); onClose(); }}
                className="flex items-center gap-2 rounded-md border border-[#681d2a]/40 px-4 py-2 text-xs font-semibold text-[#681d2a] hover:bg-[#681d2a]/10"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Return to Exterior Snow Globe
              </button>
              <button type="button" onClick={onClose} className="evermore-btn-burgundy rounded-md px-5 py-2 text-sm font-semibold">
                Save & Resume
              </button>
            </div>
          </div>
        )}

        {/* FOLDABLE ILLUSTRATED PAPER MAP */}
        {modal === 'map' && (
          <div>
            <h2 className="font-display text-3xl font-semibold text-[#391c22]">Evermore Village Map</h2>
            <p className="mt-1 text-sm text-[#664b3d]">Currently in {hud.zoneName} · Alpine Express: {hud.trainStatusText}</p>
            <div className="evermore-ornament-rule my-4" />
            <div className="grid gap-4 md:grid-cols-2">
              <div className="relative aspect-square overflow-hidden rounded border border-[#a77a45]/60 bg-[#e6d6b8] p-2">
                <svg viewBox="-36 -36 72 72" className="h-full w-full">
                  <circle cx="0" cy="0" r="34" fill="#d9c6a3" stroke="#7c552d" strokeWidth="0.9" />
                  {/* Pond */}
                  <ellipse cx="11.2" cy="13.6" rx="7.4" ry="5.3" fill="#89a9c2" stroke="#58748b" strokeWidth="0.5" />
                  {/* Central Square */}
                  <circle cx="0" cy="0" r="10.2" fill="#e8dcc4" stroke="#8a6c4b" strokeWidth="0.6" />
                  <circle cx="0" cy="0" r="2.2" fill="#183b32" />
                  {/* Train loop dashed */}
                  <circle cx="0" cy="-1" r="28" fill="none" stroke="#681d2a" strokeWidth="0.6" strokeDasharray="1.8 1.4" />
                  {MAP_LANDMARKS.map((lm) => (
                    <g key={lm.id} transform={`translate(${lm.x}, ${lm.z})`}>
                      <circle r="1.5" fill="#681d2a" />
                      <text y="-2.2" textAnchor="middle" fontSize="2.3" fill="#2b1d17" fontFamily="Georgia, serif">{lm.name.split(' ')[0]}</text>
                    </g>
                  ))}
                  {/* Live player marker */}
                  <g transform={`translate(${hud.playerX}, ${hud.playerZ}) rotate(${(-hud.playerYaw * 180) / Math.PI})`}>
                    <polygon points="0,-2.6 1.6,1.6 0,0.6 -1.6,1.6" fill="#c99d5a" stroke="#2b1d17" strokeWidth="0.4" />
                  </g>
                </svg>
              </div>
              <div className="space-y-1.5">
                {MAP_LANDMARKS.map((lm) => (
                  <button
                    key={lm.id}
                    type="button"
                    onClick={() => { onTeleport(lm.x, lm.z, lm.yaw, lm.name); onClose(); }}
                    className="flex w-full items-center justify-between rounded border border-[#a77a45]/35 bg-[#f6ecda] px-3 py-2 text-left text-sm transition-colors hover:bg-[#ebdbb9]"
                  >
                    <span>
                      <span className="font-semibold text-[#3a201b]">{lm.name}</span>
                      <span className="block text-xs text-[#6e5242]">{lm.desc}</span>
                    </span>
                    <MapPin className="h-4 w-4 text-[#681d2a]" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SUGARPLUM CAFÉ */}
        {modal === 'cafe' && (
          <div>
            <h2 className="font-display text-3xl font-semibold text-[#391c22]">Sugarplum Café Menu</h2>
            <p className="mt-1 text-sm text-[#664b3d]">Orders are placed right into your character’s hands — visible in both FPP and TPP. Snowflakes: {hud.snowflakes}</p>
            <div className="evermore-ornament-rule my-4" />
            <div className="grid gap-3 md:grid-cols-2">
              {CAFE_MENU.map((item) => (
                <div key={item.id} className="flex flex-col justify-between rounded border border-[#a77a45]/40 bg-[#f7eedf] p-3.5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-[#391c22]">{item.name}</h3>
                      <span className="tabular-nums text-xs font-semibold text-[#681d2a]">{item.price} SF</span>
                    </div>
                    <p className="mt-1 text-xs text-[#664b3d]">{item.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => { onOrderCafe(item.id); onClose(); }}
                    className="evermore-btn-burgundy mt-3 rounded px-3 py-1.5 text-xs font-semibold"
                  >
                    Order {item.category === 'drink' ? 'Drink' : 'Pastry'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SANTA'S WORKSHOP */}
        {modal === 'workshop' && (
          <div>
            <h2 className="font-display text-3xl font-semibold text-[#391c22]">Santa’s Workshop</h2>
            <p className="mt-1 text-sm text-[#664b3d]">Assemble a handcrafted keepsake, choose wrapping paper and ribbon, and hold it in your hands.</p>
            <div className="evermore-ornament-rule my-4" />
            <div className="space-y-4">
              <div>
                <div className="mb-1.5 text-xs font-semibold tracking-wider text-[#681d2a] uppercase">1. Choose Toy</div>
                <div className="grid gap-2 md:grid-cols-2">
                  {CRAFT_RECIPES.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setCraftRecipe(r.id)}
                      className={`rounded border p-2.5 text-left text-sm ${craftRecipe === r.id ? 'border-[#681d2a] bg-[#eadbc0]' : 'border-[#a77a45]/35 bg-[#f7eedf]'}`}
                    >
                      <div className="font-semibold">{r.name}</div>
                      <div className="text-xs text-[#664b3d]">{r.description}</div>
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <div className="mb-1.5 text-xs font-semibold tracking-wider text-[#681d2a] uppercase">2. Wrapping Paper</div>
                  <div className="flex flex-wrap gap-2">
                    {WRAPPING_PAPERS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setCraftPaper(p.color)}
                        className={`flex items-center gap-2 rounded border px-2.5 py-1.5 text-xs ${craftPaper === p.color ? 'border-[#391c22] ring-1 ring-[#681d2a]' : 'border-[#a77a45]/40'}`}
                      >
                        <span className="h-3.5 w-3.5 rounded-full border border-black/20" style={{ backgroundColor: p.color }} />
                        <span>{p.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="mb-1.5 text-xs font-semibold tracking-wider text-[#681d2a] uppercase">3. Silk Ribbon</div>
                  <div className="flex flex-wrap gap-2">
                    {RIBBON_COLORS.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setCraftRibbon(r.color)}
                        className={`flex items-center gap-2 rounded border px-2.5 py-1.5 text-xs ${craftRibbon === r.color ? 'border-[#391c22] ring-1 ring-[#681d2a]' : 'border-[#a77a45]/40'}`}
                      >
                        <span className="h-3.5 w-3.5 rounded-full border border-black/20" style={{ backgroundColor: r.color }} />
                        <span>{r.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold tracking-wider text-[#681d2a] uppercase">4. Gift Tag Message</label>
                <input
                  value={craftTag}
                  onChange={(e) => setCraftTag(e.target.value)}
                  maxLength={60}
                  className="w-full rounded border border-[#a77a45]/50 bg-[#fbf5e9] px-3 py-2 text-sm text-[#2b1d17]"
                />
              </div>
              <button
                type="button"
                onClick={() => { onCraftGift(craftRecipe, craftPaper, craftRibbon, craftTag); onClose(); }}
                className="evermore-btn-forest flex w-full items-center justify-center gap-2 rounded-md py-2.5 text-sm font-semibold"
              >
                <Gift className="h-4 w-4" />
                Wrap & Hold Gift Box
              </button>
            </div>
          </div>
        )}

        {/* SANTA & TREE GIFT CODE REDEMPTION */}
        {(modal === 'santa' || modal === 'treeGift') && (
          <div>
            <h2 className="font-display text-3xl font-semibold text-[#391c22]">
              {modal === 'santa' ? 'Santa’s Personal Delivery' : 'Gifts Beneath the Grand Tree'}
            </h2>
            <p className="mt-1 text-sm text-[#664b3d]">
              Enter your personal delivery code. Codes are verified securely on the server so private gifts stay private.
            </p>
            <div className="evermore-ornament-rule my-4" />
            <div className="flex gap-2">
              <input
                value={giftCode}
                onChange={(e) => setGiftCode(e.target.value.toUpperCase())}
                placeholder={modal === 'santa' ? 'Try SANTA-2026' : 'Try EVERMORE-TREE'}
                className="flex-1 rounded border border-[#a77a45]/60 bg-[#fbf5e9] px-3 py-2.5 font-mono text-sm text-[#2b1d17]"
              />
              <button
                type="button"
                onClick={() => void redeemGiftCode(modal === 'santa' ? 'santa' : 'tree')}
                className="evermore-btn-burgundy rounded px-5 py-2 text-sm font-semibold"
              >
                Redeem
              </button>
            </div>
            {giftResult && (
              <div className={`mt-4 rounded border p-4 text-sm ${giftResult.ok ? 'border-[#183b32]/40 bg-[#e2ece7] text-[#14332a]' : 'border-[#7c202e]/40 bg-[#f6e4e6] text-[#5e1822]'}`}>
                <div className="font-semibold">{giftResult.msg}</div>
                {giftResult.letterText && <p className="mt-2 italic">“{giftResult.letterText}”</p>}
              </div>
            )}
          </div>
        )}

        {/* SECRET POST OFFICE & OWNER INBOX */}
        {(modal === 'postOffice' || modal === 'ownerInbox') && (
          <div>
            <h2 className="font-display text-3xl font-semibold text-[#391c22]">Secret Post Office</h2>
            <p className="mt-1 text-sm text-[#664b3d]">Send a sealed letter to the project owner, or open the owner-only private mailbox.</p>
            <div className="evermore-ornament-rule my-4" />
            <div className="grid gap-5 md:grid-cols-2">
              {/* Public member submission */}
              <div className="space-y-2.5">
                <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[#681d2a]"><Mail className="h-4 w-4" /> Send Private Letter to Owner</h3>
                <input
                  value={postSubject}
                  onChange={(e) => setPostSubject(e.target.value)}
                  placeholder="Subject"
                  className="w-full rounded border border-[#a77a45]/50 bg-[#fbf5e9] px-3 py-2 text-sm"
                />
                <textarea
                  value={postMessage}
                  onChange={(e) => setPostMessage(e.target.value)}
                  placeholder="Write your holiday message…"
                  rows={4}
                  className="w-full rounded border border-[#a77a45]/50 bg-[#fbf5e9] px-3 py-2 text-sm"
                />
                <label className="flex items-center gap-2 text-xs">
                  <input type="checkbox" checked={postAnon} onChange={(e) => setPostAnon(e.target.checked)} />
                  Send anonymously
                </label>
                <button type="button" onClick={() => void submitPostLetter()} className="evermore-btn-burgundy flex w-full items-center justify-center gap-2 rounded py-2 text-xs font-semibold">
                  <Send className="h-3.5 w-3.5" /> Seal & Deliver Letter
                </button>
                {postStatus && <div className="rounded bg-[#e2ece7] p-2 text-xs text-[#183b32]">{postStatus}</div>}
              </div>

              {/* Owner-Only Protected Inbox */}
              <div className="space-y-2.5 border-t border-[#a77a45]/30 pt-4 md:border-t-0 md:border-l md:pt-0 md:pl-5">
                <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[#183b32]"><Lock className="h-4 w-4" /> Owner Private Inbox</h3>
                {!ownerToken ? (
                  <div className="space-y-2">
                    <p className="text-xs text-[#664b3d]">Protected by server-side authorization. Normal members cannot read private mail.</p>
                    <input
                      type="password"
                      value={ownerPass}
                      onChange={(e) => setOwnerPass(e.target.value)}
                      placeholder="Owner passcode (default: EVERMORE-OWNER)"
                      className="w-full rounded border border-[#a77a45]/50 bg-[#fbf5e9] px-3 py-2 text-sm"
                    />
                    <button type="button" onClick={() => void loginOwner()} className="evermore-btn-forest w-full rounded py-2 text-xs font-semibold">
                      Unlock Private Mailbox
                    </button>
                    {ownerErr && <div className="text-xs text-[#7c202e]">{ownerErr}</div>}
                  </div>
                ) : (
                  <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                    {ownerMail.map((m) => (
                      <div key={m.id} className="rounded border border-[#a77a45]/40 bg-[#fbf5e9] p-2.5 text-xs">
                        <div className="font-semibold text-[#391c22]">{m.subject}</div>
                        <div className="text-[#664b3d]">From {m.senderName} · {m.status}</div>
                        <p className="mt-1">{m.message}</p>
                        <div className="mt-2 flex gap-2">
                          <button type="button" onClick={() => void updateMailStatus(m.id, 'accepted')} className="underline text-[#183b32]">Accept</button>
                          <button type="button" onClick={() => void updateMailStatus(m.id, 'archived')} className="underline text-[#664b3d]">Archive</button>
                          <button type="button" onClick={() => void updateMailStatus(m.id, 'delete')} className="underline text-[#7c202e]">Delete</button>
                        </div>
                      </div>
                    ))}
                    <div className="border-t border-[#a77a45]/30 pt-2">
                      <div className="mb-1 font-semibold text-xs">Issue New Delivery Code</div>
                      <div className="flex gap-1.5">
                        <input value={newCodeText} onChange={(e) => setNewCodeText(e.target.value)} placeholder="CODE" className="w-24 rounded border border-[#a77a45]/40 px-2 py-1 text-xs" />
                        <input value={newCodeGift} onChange={(e) => setNewCodeGift(e.target.value)} placeholder="Gift name" className="flex-1 rounded border border-[#a77a45]/40 px-2 py-1 text-xs" />
                        <select value={newCodeType} onChange={(e) => setNewCodeType(e.target.value as 'santa' | 'tree')} className="rounded border border-[#a77a45]/40 text-xs">
                          <option value="santa">Santa</option>
                          <option value="tree">Tree</option>
                        </select>
                      </div>
                      <button type="button" onClick={() => void createOwnerCode()} className="mt-1.5 w-full rounded bg-[#681d2a] py-1 text-xs font-semibold text-[#f7eedf]">Add Code</button>
                      <div className="mt-2 text-[11px] text-[#664b3d]">{ownerCodes.length} active code(s) registered.</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* WISH MACHINE */}
        {modal === 'wishMachine' && (
          <div className="text-center">
            <h2 className="font-display text-3xl font-semibold text-[#391c22]">Antique Wishing Machine</h2>
            <p className="mt-1 text-sm text-[#664b3d]">Turn the brass crank to draw a gentle New Year wish for your journal. Cost: 2 Snowflakes (you have {hud.snowflakes}).</p>
            <div className="evermore-ornament-rule my-4" />
            <button type="button" onClick={onDrawWish} className="evermore-btn-burgundy inline-flex items-center gap-2 rounded-md px-6 py-2.5 text-sm font-semibold">
              <Sparkles className="h-4 w-4" /> Draw a Wish
            </button>
            {wishes.length > 0 && (
              <div className="mt-5 rounded border border-[#a77a45]/50 bg-[#fbf5e9] p-4 italic text-[#391c22]">
                “{wishes[0].text}”
              </div>
            )}
          </div>
        )}

        {/* MYSTERY GIFT MACHINE */}
        {modal === 'mysteryMachine' && (
          <div>
            <h2 className="font-display text-3xl font-semibold text-[#391c22]">Mystery Gift Machine</h2>
            <p className="mt-1 text-sm text-[#664b3d]">Cost: 4 earned Snowflakes (you have {hud.snowflakes}). Transparent odds: 75% Little Surprise · 18% Lovely Gift · 7% Grand Surprise.</p>
            <div className="evermore-ornament-rule my-4" />
            <button
              type="button"
              onClick={async () => {
                const r = await onSpinMystery();
                if (r) setMysteryReward(r);
              }}
              className="evermore-btn-forest w-full rounded-md py-2.5 text-sm font-semibold"
            >
              Turn Brass Crank (4 Snowflakes)
            </button>
            {mysteryReward && (
              <div className="mt-4 rounded border border-[#a77a45]/50 bg-[#fbf5e9] p-4">
                <div className="font-semibold text-[#681d2a]">{mysteryReward.name}</div>
                <p className="mt-1 text-sm text-[#573c30]">{mysteryReward.description}</p>
              </div>
            )}
          </div>
        )}

        {/* WARDROBE (Live Avatar & FPP Sleeve/Glove Customization) */}
        {modal === 'wardrobe' && (
          <div>
            <h2 className="font-display text-3xl font-semibold text-[#391c22]">Avatar Wardrobe</h2>
            <p className="mt-1 text-sm text-[#664b3d]">Changes update both your third-person avatar and your first-person sleeves and mittens immediately.</p>
            <div className="evermore-ornament-rule my-4" />
            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#681d2a]">Character Name</label>
                <input
                  value={appearance.name}
                  onChange={(e) => onUpdateAppearance({ ...appearance, name: e.target.value.slice(0, 20) })}
                  className="mt-1 w-full max-w-xs rounded border border-[#a77a45]/50 bg-[#fbf5e9] px-3 py-1.5 text-sm"
                />
              </div>
              <SwatchRow label="Coat Color (also updates FPP sleeves)" colors={AVATAR_PRESETS.coatColors} value={appearance.coatColor}
                onChange={(c) => onUpdateAppearance({ ...appearance, coatColor: c })} />
              <SwatchRow label="Scarf Color" colors={AVATAR_PRESETS.scarfColors} value={appearance.scarfColor}
                onChange={(c) => onUpdateAppearance({ ...appearance, scarfColor: c })} />
              <SwatchRow label="Skin Tone" colors={AVATAR_PRESETS.skinTones} value={appearance.skinTone}
                onChange={(c) => onUpdateAppearance({ ...appearance, skinTone: c })} />
              <SwatchRow label="Hair Color" colors={AVATAR_PRESETS.hairColors} value={appearance.hairColor}
                onChange={(c) => onUpdateAppearance({ ...appearance, hairColor: c })} />
              <div>
                <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-[#681d2a]">Winter Hat</div>
                <div className="flex flex-wrap gap-2">
                  {(['beret', 'beanie', 'earmuffs', 'none'] as const).map((h) => (
                    <button key={h} type="button" onClick={() => onUpdateAppearance({ ...appearance, hatStyle: h })}
                      className={`rounded border px-3 py-1 text-xs capitalize ${appearance.hatStyle === h ? 'bg-[#681d2a] text-[#f7eedf] border-[#a77a45]' : 'bg-[#f7eedf] border-[#a77a45]/40'}`}>
                      {h}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* JOURNAL & INVENTORY */}
        {(modal === 'journal' || modal === 'inventory') && (
          <div>
            <h2 className="font-display text-3xl font-semibold text-[#391c22]">
              {modal === 'journal' ? 'Village Journal & Wishes' : 'Keepsakes & Inventory'}
            </h2>
            <p className="mt-1 text-sm text-[#664b3d]">Discoveries: {collectedIds.length}/{COLLECTIBLES.length} · Snowflakes: {hud.snowflakes}</p>
            <div className="evermore-ornament-rule my-4" />
            {modal === 'journal' ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  {quests.map((q) => (
                    <div key={q.id} className="flex items-start justify-between gap-3 rounded border border-[#a77a45]/35 bg-[#f7eedf] p-3 text-sm">
                      <div>
                        <div className={`font-semibold ${q.completed ? 'text-[#183b32]' : 'text-[#391c22]'}`}>
                          {q.completed ? '✓ ' : ''}{q.title}
                        </div>
                        <div className="text-xs text-[#664b3d]">{q.description}</div>
                      </div>
                      <span className="tabular-nums text-xs font-semibold text-[#681d2a]">+{q.reward} SF</span>
                    </div>
                  ))}
                </div>
                {wishes.length > 0 && (
                  <div>
                    <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-[#681d2a]">Saved Wishes</div>
                    <ul className="space-y-1.5 text-sm italic">
                      {wishes.map((w) => <li key={w.id} className="rounded bg-[#fbf5e9] p-2.5">“{w.text}”</li>)}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <div>
                {inventory.length === 0 ? (
                  <p className="text-sm text-[#664b3d]">Your satchel is empty. Visit Sugarplum Café, Santa’s Workshop, or explore the square for hidden keepsakes!</p>
                ) : (
                  <div className="grid gap-2.5 md:grid-cols-2">
                    {inventory.map((it) => (
                      <div key={it.id} className="rounded border border-[#a77a45]/40 bg-[#f7eedf] p-3">
                        <div className="flex items-center gap-2 font-semibold text-[#391c22]">
                          <span className="h-3 w-3 rounded-full border border-black/15" style={{ backgroundColor: it.color }} />
                          <span>{it.name}</span>
                        </div>
                        <div className="mt-1 text-xs text-[#664b3d]">{it.description}</div>
                        {it.giftTag && <div className="mt-1 text-xs italic text-[#681d2a]">“{it.giftTag}”</div>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TRAIN TIMETABLE & BOARDING */}
        {modal === 'trainSchedule' && (
          <div>
            <h2 className="font-display text-3xl font-semibold text-[#391c22]">Alpine Express Timetable</h2>
            <p className="mt-1 text-sm text-[#664b3d]">Board the carriage to watch the entire snow-covered Alpine village glide past your window in FPP or TPP.</p>
            <div className="evermore-ornament-rule my-4" />
            <div className="space-y-2">
              {getSchedule().map((s) => (
                <div key={s.station.id} className="flex items-center justify-between rounded border border-[#a77a45]/35 bg-[#f7eedf] px-3.5 py-2.5 text-sm">
                  <span className="flex items-center gap-2 font-semibold"><TrainFront className="h-4 w-4 text-[#681d2a]" /> {s.station.name}</span>
                  <span className="tabular-nums text-xs font-semibold text-[#183b32]">{s.isCurrent ? 'Now Boarding' : `Arriving in ${s.etaSeconds}s`}</span>
                </div>
              ))}
            </div>
            <div className="mt-5 flex justify-end gap-2">
              {hud.isOnTrain ? (
                <button type="button" onClick={() => { onLeaveTrain(); onClose(); }} className="evermore-btn-burgundy rounded px-5 py-2 text-sm font-semibold">
                  Disembark at Station
                </button>
              ) : (
                <button type="button" onClick={() => { onBoardTrain(); onCompleteQuest('q_train'); onClose(); }} className="evermore-btn-forest rounded px-5 py-2 text-sm font-semibold">
                  Board Passenger Carriage
                </button>
              )}
            </div>
          </div>
        )}

        {/* SHARED HEARTH GATHERING & ROOM CHAT */}
        {modal === 'hearthRoom' && (
          <div>
            <h2 className="font-display text-3xl font-semibold text-[#391c22]">The Hearth Shared Room</h2>
            <p className="mt-1 text-sm text-[#664b3d]">Active room: <strong className="font-mono">{hud.roomId}</strong> · {hud.onlineCount} guest(s) present. Public chat only; private mail is never broadcast.</p>
            <div className="evermore-ornament-rule my-4" />
            <div className="mb-3 flex gap-2">
              <button type="button" onClick={() => onJoinRoom('village-1')} className={`rounded border px-3 py-1.5 text-xs font-semibold ${hud.roomId === 'village-1' ? 'bg-[#183b32] text-[#f1e8d9]' : 'bg-[#f7eedf]'}`}>Village Square 1</button>
              <button type="button" onClick={() => onJoinRoom('hearth-shared')} className={`rounded border px-3 py-1.5 text-xs font-semibold ${hud.roomId === 'hearth-shared' ? 'bg-[#681d2a] text-[#f1e8d9]' : 'bg-[#f7eedf]'}`}>Shared Hearth</button>
            </div>
            <div className="max-h-48 space-y-1.5 overflow-y-auto rounded border border-[#a77a45]/40 bg-[#fbf5e9] p-3 text-sm">
              {chatMessages.length === 0 ? (
                <div className="text-xs italic text-[#664b3d]">Say hello to guests beside the fireplace…</div>
              ) : (
                chatMessages.map((m) => (
                  <div key={m.id}><strong className="text-[#681d2a]">{m.sender}:</strong> {m.text}</div>
                ))
              )}
            </div>
            <div className="mt-3 flex gap-2">
              <input value={chatInput} onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { onSendChat(chatInput); setChatInput(''); } }}
                placeholder="Write a warm greeting…" className="flex-1 rounded border border-[#a77a45]/50 bg-[#fbf5e9] px-3 py-2 text-sm" />
              <button type="button" onClick={() => { onSendChat(chatInput); setChatInput(''); }} className="evermore-btn-burgundy rounded px-4 py-2 text-xs font-semibold">Send</button>
            </div>
          </div>
        )}

        {/* HOLLY RADIO */}
        {modal === 'radio' && (
          <div className="text-center">
            <h2 className="font-display text-3xl font-semibold text-[#391c22]">The Holly Gramophone</h2>
            <p className="mt-1 text-sm text-[#664b3d]">Playing Evermore’s original celesta winter waltz.</p>
            <div className="evermore-ornament-rule my-4" />
            <div className="flex justify-center gap-3">
              <button type="button" onClick={() => onUpdateAudioSettings({ ...audioSettings, muted: !audioSettings.muted })}
                className="evermore-btn-burgundy flex items-center gap-2 rounded px-5 py-2 text-sm font-semibold">
                <Check className="h-4 w-4" /> {audioSettings.muted ? 'Resume Music' : 'Mute Music'}
              </button>
            </div>
            <div className="mx-auto mt-4 max-w-xs">
              <SliderRow label="Music Box Volume" value={audioSettings.musicVolume} min={0} max={1} step={0.05}
                onChange={(v) => onUpdateAudioSettings({ ...audioSettings, musicVolume: v })} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const SliderRow: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  onChange: (v: number) => void;
}> = ({ label, value, min, max, step, unit = '', onChange }) => (
  <label className="block text-xs">
    <div className="mb-1 flex items-center justify-between text-[#4c3429]">
      <span>{label}</span>
      <span className="tabular-nums font-mono">{Number.isInteger(step) ? value : value.toFixed(2)}{unit}</span>
    </div>
    <input
      type="range"
      className="evermore-range w-full"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
    />
  </label>
);

const SwatchRow: React.FC<{
  label: string;
  colors: string[];
  value: string;
  onChange: (c: string) => void;
}> = ({ label, colors, value, onChange }) => (
  <div>
    <div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-[#681d2a]">{label}</div>
    <div className="flex flex-wrap gap-2">
      {colors.map((c) => (
        <button
          key={c}
          type="button"
          aria-label={`${label} ${c}`}
          onClick={() => onChange(c)}
          className={`h-7 w-7 rounded-full border-2 transition-transform hover:scale-105 ${value === c ? 'border-[#391c22] scale-110' : 'border-white/70'}`}
          style={{ backgroundColor: c }}
        />
      ))}
    </div>
  </div>
);

export { TRAIN_STATIONS };
