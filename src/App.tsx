import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Backpack,
  BookOpen,
  Coffee,
  Eye,
  Film,
  Hand,
  Map as MapIcon,
  Menu,
  Moon,
  Music,
  Pause,
  PersonStanding,
  Play,
  RotateCcw,
  Settings,
  Shirt,
  SkipForward,
  Smile,
  Snowflake,
  Sparkles,
  Sun,
  Users,
  Wind,
  X,
} from 'lucide-react';
import { EvermoreEngine } from './game/EvermoreEngine';
import {
  ActiveModal,
  AudioSettings,
  AvatarAppearance,
  CameraMode,
  CameraSettings,
  GiftShopWrapOptions,
  GiftSize,
  HudSnapshot,
  InteractableDef,
  InventoryItem,
  PhotoKeepsake,
  QuestState,
  SnowmanState,
  WeatherMode,
  WishEntry,
} from './game/types';
import {
  CAFE_MENU,
  COLLECTIBLES,
  CRAFT_RECIPES,
  DEFAULT_AVATAR,
  INITIAL_QUESTS,
  WISH_BANK,
} from './game/worldData';
import { DEFAULT_SNOWMAN, GIFT_SIZE_META } from './game/avatarLogic';
import { loadCameraSettings, saveCameraSettings } from './game/cameraLogic';
import { EmoteWheel } from './components/EmoteWheel';
import { GameModals } from './components/GameModals';
import { MobileControls } from './components/MobileControls';

const AVATAR_KEY = 'evermore.avatar.v1';
const SNOWMAN_KEY = 'evermore.snowman.v1';
const PHOTOS_KEY = 'evermore.photos.v1';
const WELCOMED_KEY = 'evermore.welcomed.v1';
const INITIAL_HUD: HudSnapshot = {
  stage: 'globe',
  cameraMode: 'TPP',
  zoneName: 'Grand Christmas Square',
  isSeated: false,
  isOnTrain: false,
  isOnIce: false,
  isRunning: false,
  isDrinking: false,
  interaction: null,
  heldItem: null,
  snowflakes: 18,
  collectedCount: 0,
  totalCollectibles: COLLECTIBLES.length,
  onlineCount: 1,
  roomId: 'village-1',
  trainStatusText: 'At Central Station',
  trainDoorsOpen: true,
  trainAtStationName: 'Central Station',
  fireplaceLit: true,
  treeLightsOn: true,
  santaPhase: 'flying',
  presentsRemaining: 5,
  radioChannel: 'jingle_bells',
  radioPlaying: true,
  timeOfDay: 'night',
  cafeOrder: null,
  speechBubble: null,
  playerX: 0,
  playerZ: 12.2,
  playerYaw: 0,
  toast: null,
  connected: false,
};

function loadAvatar(): AvatarAppearance {
  try {
    const raw = localStorage.getItem(AVATAR_KEY);
    if (!raw) return DEFAULT_AVATAR;
    return { ...DEFAULT_AVATAR, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_AVATAR;
  }
}

function loadSnowman(): SnowmanState {
  try {
    const raw = localStorage.getItem(SNOWMAN_KEY);
    if (!raw) return DEFAULT_SNOWMAN;
    return { ...DEFAULT_SNOWMAN, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SNOWMAN;
  }
}

function loadPhotos(): PhotoKeepsake[] {
  try {
    const raw = localStorage.getItem(PHOTOS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<EvermoreEngine | null>(null);

  const [cameraSettings, setCameraSettings] = useState<CameraSettings>(() => loadCameraSettings());
  const [audioSettings, setAudioSettings] = useState<AudioSettings>({
    masterVolume: 0.9,
    musicVolume: 0.35,
    ambienceVolume: 0.32,
    sfxVolume: 0.55,
    musicEnabled: true,
    ambienceEnabled: true,
    sfxEnabled: true,
    muted: false,
  });
  const [weather, setWeather] = useState<WeatherMode>('gentle');
  const [appearance, setAppearance] = useState<AvatarAppearance>(() => loadAvatar());
  const [snowman, setSnowman] = useState<SnowmanState>(() => loadSnowman());
  const [photos, setPhotos] = useState<PhotoKeepsake[]>(() => loadPhotos());
  const [emoteOpen, setEmoteOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [welcomed, setWelcomed] = useState<boolean>(() => {
    try { return localStorage.getItem(WELCOMED_KEY) === '1'; } catch { return false; }
  });
  const [openingGift, setOpeningGift] = useState<{ item: InventoryItem; step: 'ribbon' | 'paper' | 'lid' | 'reveal' } | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(() => ({ ...INITIAL_HUD, cameraMode: loadCameraSettings().preferredMode }));
  const [modal, setModal] = useState<ActiveModal>(null);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [wishes, setWishes] = useState<WishEntry[]>([]);
  const [quests, setQuests] = useState<QuestState[]>(INITIAL_QUESTS);
  const [collectedIds, setCollectedIds] = useState<string[]>([]);
  const [chatMessages, setChatMessages] = useState<Array<{ id: string; sender: string; text: string; at: number }>>([]);
  const giftTimersRef = useRef<number[]>([]);

  const completeQuest = useCallback((id: string) => {
    setQuests((prev) =>
      prev.map((q) => {
        if (q.id === id && !q.completed) {
          engineRef.current?.addSnowflakes(q.reward);
          engineRef.current?.showToast(`Quest Complete: ${q.title} (+${q.reward} SF)`);
          return { ...q, completed: true };
        }
        return q;
      })
    );
  }, []);

  const dismissWelcome = useCallback(() => {
    setWelcomed(true);
    try { localStorage.setItem(WELCOMED_KEY, '1'); } catch { /* ignore */ }
  }, []);

  const openModal = useCallback((next: ActiveModal) => {
    if (next) setEmoteOpen(false);
    setModal(next);
    engineRef.current?.setModalOpen(Boolean(next), next === 'map');
  }, []);

  // Mount isolated Three.js engine ONCE
  useEffect(() => {
    if (!mountRef.current) return;
    const autostart = new URLSearchParams(window.location.search).get('autostart') === '1';
    const initialCam = loadCameraSettings();
    const initialAv = loadAvatar();

    const engine = new EvermoreEngine(
      mountRef.current,
      initialCam,
      initialAv,
      audioSettings,
      autostart,
      {
        onHudUpdate: (snap) => setHud(snap),
        onInteract: (item: InteractableDef) => {
          if (item.kind === 'cafe_counter') openModal('cafe');
          else if (item.kind === 'post_office') openModal('postOffice');
          else if (item.kind === 'workshop_bench') openModal('workshop');
          else if (item.kind === 'santa') openModal('santa');
          else if (item.kind === 'christmas_tree') openModal('treeGift');
          else if (item.kind === 'wish_machine') openModal('wishMachine');
          else if (item.kind === 'mystery_machine') openModal('mysteryMachine');
          else if (item.kind === 'train_board') openModal('trainSchedule');
          else if (item.kind === 'radio') openModal('radio');
          else if (item.kind === 'hearth_room') openModal('hearthRoom');
          else if (item.kind === 'cinema') openModal('cinema');
          else if (item.kind === 'wish_wall') openModal('wishWall');
        },
        onCollect: (collectibleId: string) => {
          const def = COLLECTIBLES.find((c) => c.id === collectibleId);
          if (!def) return;
          setCollectedIds((prev) => {
            if (prev.includes(collectibleId)) return prev;
            const next = [...prev, collectibleId];
            if (next.length >= 3) completeQuest('q_bells');
            return next;
          });
          setInventory((prev) => [
            {
              id: `col_${collectibleId}`,
              name: def.name,
              category: 'collectible',
              description: def.note,
              color: def.color,
              acquiredAt: new Date().toISOString(),
            },
            ...prev,
          ]);
          engine.addSnowflakes(3);
          engine.showToast(`Found ${def.name} (+3 SF)`);
        },
        onPerspectiveSwitched: (mode: CameraMode) => {
          setCameraSettings((prev) => {
            const next = { ...prev, preferredMode: mode };
            saveCameraSettings(next);
            return next;
          });
          completeQuest('q_perspective');
        },
        onRoomChat: (msg) => {
          setChatMessages((prev) => [...prev.slice(-40), msg]);
        },
        onOpenModal: (next) => openModal(next),
      }
    );

    engine.setCafeOrderReadyHandler((item) => {
      setInventory((prev) => [
        {
          id: `cafe_${Date.now()}`,
          name: item.name,
          category: item.category === 'dessert' ? 'dessert' : 'drink',
          description: item.description,
          color: item.color,
          accent: item.accent,
          acquiredAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      completeQuest('q_cafe');
    });

    engine.setGiftShopOrderReadyHandler((reward, opts) => {
      setInventory((prev) => [
        {
          id: `gshop_${Date.now()}`,
          name: reward.name,
          category: 'gift',
          description: reward.description,
          color: opts.paperColor,
          accent: opts.ribbonColor,
          acquiredAt: new Date().toISOString(),
          giftTag: opts.message,
          ribbonColor: opts.ribbonColor,
          decoration: opts.hasBow ? `${opts.tagStyle} bow` : `${opts.tagStyle} tag`,
          giftSize: opts.size,
          opened: false,
          rewardName: reward.name,
          rewardDescription: reward.description,
          tier: reward.tier,
        },
        ...prev,
      ]);
      completeQuest('q_workshop');
    });

    engine.updateSnowman(loadSnowman());
    engineRef.current = engine;
    return () => {
      giftTimersRef.current.forEach((t) => window.clearTimeout(t));
      giftTimersRef.current = [];
      engine.dispose();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keyboard shortcut: G toggles Emote & Dance Wheel during active play
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (hud.stage !== 'playing' || modal) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'KeyG' && !e.repeat) {
        e.preventDefault();
        setEmoteOpen((prev) => !prev);
      } else if (e.code === 'Escape' && emoteOpen) {
        setEmoteOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hud.stage, modal, emoteOpen]);

  // Track Hearth seating quest
  useEffect(() => {
    if (hud.isSeated && hud.zoneName === 'The Hearth') {
      completeQuest('q_hearth');
    }
  }, [hud.isSeated, hud.zoneName, completeQuest]);

  const handleUpdateCameraSettings = (next: CameraSettings) => {
    setCameraSettings(next);
    saveCameraSettings(next);
    engineRef.current?.updateSettings(next);
    if (next.preferredMode !== hud.cameraMode) {
      engineRef.current?.togglePerspective();
    }
  };

  const handleUpdateAudio = (next: AudioSettings) => {
    setAudioSettings(next);
    engineRef.current?.updateAudioSettings(next);
  };

  const handleUpdateWeather = (next: WeatherMode) => {
    setWeather(next);
    engineRef.current?.updateWeather(next);
  };

  const handleUpdateAppearance = (next: AvatarAppearance) => {
    setAppearance(next);
    try { localStorage.setItem(AVATAR_KEY, JSON.stringify(next)); } catch { /* ignore */ }
    engineRef.current?.updateAppearance(next);
  };

  const handleOrderCafe = (menuId: string): boolean => {
    const item = CAFE_MENU.find((m) => m.id === menuId);
    if (!item) return false;
    return engineRef.current?.startCafeOrder(item) ?? false;
  };

  const handleCraftGift = (recipeId: string, paperColor: string, ribbonColor: string, tag: string, decoration?: string) => {
    const rec = CRAFT_RECIPES.find((r) => r.id === recipeId);
    if (!rec) return;
    engineRef.current?.setHeldItem({ type: 'gift_box', name: rec.name, color: paperColor, accent: ribbonColor });
    setInventory((prev) => [
      {
        id: `craft_${Date.now()}`,
        name: rec.name,
        category: 'craft',
        description: rec.description,
        color: paperColor,
        ribbonColor,
        decoration,
        giftTag: tag,
        acquiredAt: new Date().toISOString(),
      },
      ...prev,
    ]);
    engineRef.current?.showToast(`Wrapped ${rec.name}!`);
    completeQuest('q_workshop');
  };

  const handleDrawWish = () => {
    if (!engineRef.current?.spendSnowflakes(2)) return;
    const text = WISH_BANK[Math.floor(Math.random() * WISH_BANK.length)];
    setWishes((prev) => [{ id: `w_${Date.now()}`, text, date: new Date().toISOString() }, ...prev]);
    engineRef.current?.showToast('A wish has been added to your journal.');
  };

  const handleSpinMysterySize = async (size: GiftSize): Promise<InventoryItem | null> => {
    const cost = GIFT_SIZE_META[size].cost;
    if (!engineRef.current?.spendSnowflakes(cost)) return null;
    try {
      const res = await fetch('/api/machines/mystery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ size }),
      });
      const data = await res.json();
      if (res.ok && data.ok && data.reward) {
        engineRef.current?.playVendingDispenseSfx();
        setInventory((prev) => [data.reward, ...prev]);
        engineRef.current?.showToast(`Dispensed ${data.reward.name}!`);
        return data.reward;
      }
      engineRef.current?.addSnowflakes(cost);
      engineRef.current?.showToast(data.message || 'Could not dispense gift right now.');
    } catch {
      engineRef.current?.addSnowflakes(cost);
      engineRef.current?.showToast('Could not dispense gift right now.');
    }
    return null;
  };

  const handleStartGiftShopOrder = async (opts: GiftShopWrapOptions): Promise<boolean> => {
    const cost = GIFT_SIZE_META[opts.size].cost;
    if (!engineRef.current?.spendSnowflakes(cost)) return false;
    try {
      const res = await fetch('/api/machines/mystery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ size: opts.size }),
      });
      const data = await res.json();
      if (res.ok && data.ok && data.reward) {
        const started = engineRef.current?.startGiftShopOrder(opts, {
          name: data.reward.name,
          description: data.reward.description,
          tier: data.reward.tier || opts.size,
          color: opts.paperColor,
          accent: opts.ribbonColor,
        });
        if (!started) {
          engineRef.current?.addSnowflakes(cost);
          return false;
        }
        return true;
      }
      engineRef.current?.addSnowflakes(cost);
      engineRef.current?.showToast(data.message || 'Could not place gift order right now.');
    } catch {
      engineRef.current?.addSnowflakes(cost);
      engineRef.current?.showToast('Could not place gift order right now.');
    }
    return false;
  };

  const handleOpenGiftItem = (item: InventoryItem) => {
    if (item.opened) return;
    setInventory((prev) => prev.map((it) => (it.id === item.id ? { ...it, opened: true } : it)));
    giftTimersRef.current.forEach((t) => window.clearTimeout(t));
    giftTimersRef.current = [];
    setOpeningGift({ item, step: 'ribbon' });
    engineRef.current?.playGiftOpenSfx();
    giftTimersRef.current.push(window.setTimeout(() => setOpeningGift({ item, step: 'paper' }), 420));
    giftTimersRef.current.push(window.setTimeout(() => setOpeningGift({ item, step: 'lid' }), 860));
    giftTimersRef.current.push(window.setTimeout(() => setOpeningGift({ item, step: 'reveal' }), 1300));
  };

  const handleGiveGiftToNpc = (item: InventoryItem): boolean => {
    if (item.deliveredToNpc || item.placedUnderTree) return false;
    const npcName = engineRef.current?.giveGiftToNearestNpc();
    if (!npcName) {
      engineRef.current?.showToast('Move closer to a villager to give a gift.');
      return false;
    }
    setInventory((prev) => prev.map((it) => (it.id === item.id ? { ...it, deliveredToNpc: npcName } : it)));
    engineRef.current?.showToast(`Gifted ${item.name} to ${npcName}!`);
    return true;
  };

  const handlePlaceGiftUnderTree = (item: InventoryItem) => {
    if (item.placedUnderTree || item.deliveredToNpc) return;
    engineRef.current?.placeGiftUnderTree(item.color, item.ribbonColor || '#e8c47a', item.giftSize || 'medium');
    setInventory((prev) => prev.map((it) => (it.id === item.id ? { ...it, placedUnderTree: true } : it)));
  };

  const handleUpdateSnowman = (next: SnowmanState) => {
    setSnowman(next);
    try { localStorage.setItem(SNOWMAN_KEY, JSON.stringify(next)); } catch { /* ignore */ }
    engineRef.current?.updateSnowman(next);
  };

  const handleTakePhoto = (photo: PhotoKeepsake) => {
    engineRef.current?.playCameraShutterSfx();
    setPhotos((prev) => {
      const next = [photo, ...prev].slice(0, 12);
      try { localStorage.setItem(PHOTOS_KEY, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
    engineRef.current?.showToast('Postcard saved to your keepsake album!');
  };

  const keyLabel = cameraSettings.toggleKey.replace(/^Key/, '').replace(/^Digit/, '');
  const isFoodHeld =
    hud.heldItem?.type === 'yule_log' ||
    hud.heldItem?.type === 'gingerbread' ||
    hud.heldItem?.type === 'pastry';
  const canDrink =
    hud.heldItem?.type === 'hot_chocolate' ||
    hud.heldItem?.type === 'cinnamon_latte' ||
    hud.heldItem?.type === 'iced_drink';
  const canConsume = canDrink || isFoodHeld;

  const getDynamicPromptAction = (item: InteractableDef) => {
    if (item.kind === 'fireplace') return hud.fireplaceLit ? 'Bank Fire' : 'Light Fire';
    if (item.kind === 'tree_lights') return hud.treeLightsOn ? 'Dim Lights' : 'Turn On Lights';
    if (item.kind === 'train_board') return hud.trainDoorsOpen ? 'Board Train' : 'Doors Closed';
    if (item.kind === 'door' && item.doorId) {
      const isOpen = hud.doorStates?.[item.doorId] ?? true;
      return isOpen ? 'Close Door' : 'Open Door';
    }
    if (item.kind === 'cinema') {
      return hud.insideCinema ? 'Leave Cinema' : 'Enter Cinema';
    }
    if (item.kind === 'table_place' && item.tableId) {
      const onTable = hud.tableItems?.[item.tableId];
      if (onTable && !hud.heldItem) return `Pick up ${onTable}`;
      if (!onTable && hud.heldItem) return `Set down ${hud.heldItem.name}`;
      if (onTable) return `Holding ${onTable}`;
      return 'Empty Table';
    }
    return item.promptAction;
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0e1420]">
      {/* Isolated Full-Viewport WebGL Canvas Mount */}
      <div ref={mountRef} data-testid="evermore-canvas-mount" className="absolute inset-0 h-full w-full" />

      {/* TITLE / EXTERIOR SNOW GLOBE SHOWCASE OVERLAY */}
      {hud.stage === 'globe' && (
        <div
          className="pointer-events-none fixed inset-0 z-20 flex h-[100dvh] flex-col items-center justify-between px-5 sm:px-8"
          style={{
            paddingTop: 'max(1rem, env(safe-area-inset-top))',
            paddingBottom: 'max(1rem, env(safe-area-inset-bottom))',
            background:
              'radial-gradient(ellipse 68% 62% at 50% 52%, transparent 52%, rgba(7, 11, 20, 0.42) 100%)',
          }}
        >
          <header className="flex flex-col items-center text-center">
            <div className="mb-1 flex items-center gap-3 text-[#d9ba82]/80" aria-hidden="true">
              <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#d9ba82]/75 sm:w-12" />
              <span className="text-[11px] leading-none">✦</span>
              <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#d9ba82]/75 sm:w-12" />
            </div>
            <h1 className="evermore-title-champagne font-display text-4xl font-semibold leading-none tracking-[0.22em] sm:text-5xl md:text-6xl">
              EVERMORE
            </h1>
            <p
              className="mt-1.5 text-xs italic tracking-[0.06em] text-[#eadbc0] sm:text-[13px] md:text-sm"
              style={{ textShadow: '0 2px 14px rgba(5, 9, 18, 0.92)' }}
            >
              A Little World of Christmas Magic
            </p>
          </header>

          <div className="pointer-events-auto flex flex-col items-center gap-2">
            <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5">
              <button
                type="button"
                data-start="true"
                onClick={() => engineRef.current?.enterVillage()}
                className="evermore-btn-burgundy min-h-[46px] rounded-md px-8 py-2.5 font-display text-xl font-semibold tracking-[0.09em] text-[#faf2e3] sm:px-9 sm:py-3"
              >
                Enter Evermore
              </button>
              <button
                type="button"
                onClick={() => engineRef.current?.shakeGlobe()}
                className="evermore-btn-gold-ghost flex min-h-[40px] items-center gap-1.5 rounded-md px-4 py-2 text-xs font-medium tracking-[0.04em] sm:text-[13px]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#e4c078]" />
                <span>Shake Globe</span>
              </button>
            </div>
            <p
              className="text-center text-[11px] tracking-[0.03em] text-[#d8ccb5]/90 sm:text-xs"
              style={{ textShadow: '0 2px 10px rgba(5, 9, 18, 0.96)' }}
            >
              Drag to inspect · Scroll to zoom · Press {keyLabel} inside to switch FPP / TPP
            </p>
          </div>
        </div>
      )}

      {/* ACTIVE GAMEPLAY MINIMAL HUD */}
      {hud.stage === 'playing' && (
        <div className="pointer-events-none fixed inset-0 z-20">
          {/* Responsive Top HUD Bar (zero overlap on desktop & 390px mobile!) */}
          <div className="absolute top-3 right-3 left-3 flex items-start justify-between gap-2 md:top-4 md:right-4 md:left-4">
            {/* Top-Left Location & Snowflakes */}
            <div
              className="min-w-0 max-w-[54vw] rounded-md px-3 py-1.5 md:max-w-none md:px-3.5 md:py-2"
              style={{
                background: 'rgba(18, 25, 38, 0.78)',
                border: '1px solid rgba(201, 157, 90, 0.36)',
              }}
            >
              <div className="truncate font-display text-base font-semibold leading-tight text-[#f4ead6] md:text-lg">{hud.zoneName}</div>
              <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#d5c3a4] tabular-nums">
                <span className="flex items-center gap-1"><Snowflake className="h-3 w-3 text-[#c99d5a]" /> {hud.snowflakes}</span>
                <span aria-hidden="true">·</span>
                <span>{hud.collectedCount}/{hud.totalCollectibles}</span>
                <span className="hidden sm:inline" aria-hidden="true">·</span>
                <span className="hidden sm:inline">{hud.onlineCount} online</span>
              </div>
            </div>

            {/* Top-Right Responsive Navigation: Desktop Labeled Bar + Mobile/Tablet Quick Pills & Full Feature Drawer */}
            <div className="pointer-events-auto flex items-center justify-end gap-1.5">
              {/* Desktop Simplified 6-Control Bar */}
              <div className="hidden items-center gap-1.5 lg:flex">
                <button
                  type="button"
                  data-testid="camera-toggle-btn"
                  aria-label={`Switch perspective (${hud.cameraMode === 'FPP' ? 'First-Person' : 'Third-Person'})`}
                  onClick={(e) => { e.currentTarget.blur(); engineRef.current?.togglePerspective(); }}
                  className="flex h-9 items-center gap-1.5 rounded-md px-3 text-xs font-semibold tracking-wide transition-colors"
                  style={{
                    background: hud.cameraMode === 'FPP' ? 'rgba(104, 29, 42, 0.92)' : 'rgba(24, 59, 50, 0.92)',
                    color: '#f7eedf',
                    border: '1px solid rgba(201, 157, 90, 0.6)',
                  }}
                >
                  {hud.cameraMode === 'FPP' ? <Eye className="h-3.5 w-3.5" /> : <PersonStanding className="h-3.5 w-3.5" />}
                  <span>{hud.cameraMode}</span>
                  <span className="font-mono text-[10px] opacity-80">({keyLabel})</span>
                </button>
                <HudLabelBtn label="Map" title="Village Map (M)" onClick={() => { setMenuOpen(false); openModal('map'); }}>
                  <MapIcon className="h-3.5 w-3.5" />
                </HudLabelBtn>
                <HudLabelBtn label="Emotes" title="Emotes & Dances (G)" active={emoteOpen} onClick={() => { setMenuOpen(false); setEmoteOpen((prev) => !prev); }}>
                  <Smile className="h-3.5 w-3.5" />
                </HudLabelBtn>
                <HudLabelBtn label="Wardrobe" title="Wardrobe & Clothing" onClick={() => { setMenuOpen(false); openModal('wardrobe'); }}>
                  <Shirt className="h-3.5 w-3.5" />
                </HudLabelBtn>
                <HudLabelBtn label="Menu" title="Journal, Satchel, Memory Tree, Radio & More" active={menuOpen} onClick={() => { setEmoteOpen(false); setMenuOpen((prev) => !prev); }}>
                  {menuOpen ? <X className="h-3.5 w-3.5" /> : <Menu className="h-3.5 w-3.5" />}
                </HudLabelBtn>
                <HudLabelBtn label="Settings" title="World Atmosphere, Audio & Camera Settings" onClick={() => { setMenuOpen(false); openModal('settings'); }}>
                  <Settings className="h-3.5 w-3.5" />
                </HudLabelBtn>
              </div>

              {/* Mobile & Tablet Clean 3-Control Quick Bar */}
              <div className="flex items-center gap-1 lg:hidden">
                <button
                  type="button"
                  aria-label={`Switch perspective (${hud.cameraMode === 'FPP' ? 'First-Person' : 'Third-Person'})`}
                  onClick={(e) => { e.currentTarget.blur(); engineRef.current?.togglePerspective(); }}
                  className="flex h-10 items-center gap-1 rounded-md px-2.5 text-[11px] font-semibold text-[#f7eedf]"
                  style={{
                    background: hud.cameraMode === 'FPP' ? 'rgba(104, 29, 42, 0.92)' : 'rgba(24, 59, 50, 0.92)',
                    border: '1px solid rgba(201, 157, 90, 0.55)',
                  }}
                >
                  {hud.cameraMode === 'FPP' ? <Eye className="h-3.5 w-3.5" /> : <PersonStanding className="h-3.5 w-3.5" />}
                  <span>{hud.cameraMode}</span>
                </button>
                <button
                  type="button"
                  aria-label="Open Village Map"
                  onClick={(e) => { e.currentTarget.blur(); setMenuOpen(false); openModal('map'); }}
                  className="flex h-10 items-center gap-1 rounded-md px-2.5 text-[11px] font-semibold text-[#f1e8d9]"
                  style={{ background: 'rgba(18, 25, 38, 0.84)', border: '1px solid rgba(201, 157, 90, 0.4)' }}
                >
                  <MapIcon className="h-3.5 w-3.5 text-[#e8c47a]" />
                  <span className="hidden sm:inline">Map</span>
                </button>
                <button
                  type="button"
                  aria-label="Open full feature menu"
                  aria-expanded={menuOpen}
                  onClick={(e) => { e.currentTarget.blur(); setEmoteOpen(false); setMenuOpen((prev) => !prev); }}
                  className="flex h-10 items-center gap-1 rounded-md px-3 text-[11px] font-semibold text-[#f7eedf]"
                  style={{
                    background: menuOpen ? 'rgba(104, 29, 42, 0.92)' : 'rgba(18, 25, 38, 0.88)',
                    border: '1px solid rgba(201, 157, 90, 0.55)',
                  }}
                >
                  {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
                  <span>Menu</span>
                </button>
              </div>
            </div>
          </div>

          {/* Unified Full Feature Parity Drawer (Desktop + Mobile/Tablet — zero hidden or lost features!) */}
          {menuOpen && !modal && (
            <div
              className="pointer-events-auto fixed inset-0 z-40 flex items-start justify-end p-3 pt-16"
              style={{ background: 'rgba(8, 12, 22, 0.52)' }}
              onClick={() => setMenuOpen(false)}
            >
              <div
                className="evermore-dark-panel max-h-[calc(100dvh-5.5rem)] w-full max-w-[340px] overflow-y-auto rounded-lg p-3.5 shadow-2xl"
                style={{ border: '1px solid rgba(201, 157, 90, 0.55)' }}
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-label="Evermore Menu"
              >
                <div className="mb-2.5 flex items-center justify-between border-b border-[#c99d5a]/25 pb-2">
                  <div>
                    <div className="font-display text-lg font-semibold text-[#f5ecd9]">Evermore Menu</div>
                    <div className="text-[11px] text-[#d5c3a4]">{hud.zoneName} · {hud.onlineCount} online</div>
                  </div>
                  <button
                    type="button"
                    aria-label="Close menu"
                    onClick={() => setMenuOpen(false)}
                    className="flex h-10 w-10 items-center justify-center rounded-md text-[#f1e8d9] hover:bg-white/10"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <DrawerBtn icon={<MapIcon className="h-4 w-4 text-[#e8c47a]" />} label="Village Map" onClick={() => { setMenuOpen(false); openModal('map'); }} />
                  <DrawerBtn icon={<Shirt className="h-4 w-4 text-[#e8c47a]" />} label="Wardrobe" onClick={() => { setMenuOpen(false); openModal('wardrobe'); }} />
                  <DrawerBtn icon={<Smile className="h-4 w-4 text-[#e8c47a]" />} label="Emotes & Dance" onClick={() => { setMenuOpen(false); setEmoteOpen(true); }} />
                  <DrawerBtn icon={<Backpack className="h-4 w-4 text-[#e8c47a]" />} label="Satchel / Inventory" onClick={() => { setMenuOpen(false); openModal('inventory'); }} />
                  <DrawerBtn icon={<BookOpen className="h-4 w-4 text-[#e8c47a]" />} label="Journal" onClick={() => { setMenuOpen(false); openModal('journal'); }} />
                  <DrawerBtn icon={<Sparkles className="h-4 w-4 text-[#e8c47a]" />} label="Memory Tree" onClick={() => { setMenuOpen(false); openModal('treeGift'); }} />
                  <DrawerBtn icon={<Music className="h-4 w-4 text-[#e8c47a]" />} label="Radio Room" onClick={() => { setMenuOpen(false); openModal('radio'); }} />
                  <DrawerBtn
                    icon={<Film className="h-4 w-4 text-[#e8c47a]" />}
                    label={hud.insideCinema ? 'Leave Cinema' : '3D Cinema'}
                    active={Boolean(hud.insideCinema)}
                    onClick={() => {
                      setMenuOpen(false);
                      if (hud.insideCinema) engineRef.current?.leaveCinema();
                      else engineRef.current?.enterCinema();
                    }}
                  />
                  <DrawerBtn icon={<Users className="h-4 w-4 text-[#e8c47a]" />} label="Hearth Room" onClick={() => { setMenuOpen(false); openModal('hearthRoom'); }} />
                  <DrawerBtn icon={<Settings className="h-4 w-4 text-[#e8c47a]" />} label="Settings" onClick={() => { setMenuOpen(false); openModal('settings'); }} />
                  <DrawerBtn
                    icon={hud.cameraMode === 'FPP' ? <Eye className="h-4 w-4 text-[#e8c47a]" /> : <PersonStanding className="h-4 w-4 text-[#e8c47a]" />}
                    label={`View: ${hud.cameraMode}`}
                    onClick={() => { engineRef.current?.togglePerspective(); }}
                  />
                  <DrawerBtn
                    icon={(hud.timeOfDay ?? 'night') === 'night' ? <Sun className="h-4 w-4 text-[#f0c975]" /> : <Moon className="h-4 w-4 text-[#cfe0ff]" />}
                    label={(hud.timeOfDay ?? 'night') === 'night' ? 'Switch to Day' : 'Switch to Night'}
                    onClick={() => { engineRef.current?.toggleTimeOfDay(); }}
                  />
                  <DrawerBtn
                    icon={<Music className={`h-4 w-4 ${(audioSettings.musicEnabled ?? true) ? 'text-[#e8c47a]' : 'opacity-40'}`} />}
                    label={(audioSettings.musicEnabled ?? true) ? 'Music: On' : 'Music: Off'}
                    active={audioSettings.musicEnabled ?? true}
                    onClick={() => handleUpdateAudio({ ...audioSettings, musicEnabled: !(audioSettings.musicEnabled ?? true) })}
                  />
                  <DrawerBtn
                    icon={<Wind className={`h-4 w-4 ${(audioSettings.ambienceEnabled ?? true) ? 'text-[#e8c47a]' : 'opacity-40'}`} />}
                    label={(audioSettings.ambienceEnabled ?? true) ? 'Ambience: On' : 'Ambience: Off'}
                    active={audioSettings.ambienceEnabled ?? true}
                    onClick={() => handleUpdateAudio({ ...audioSettings, ambienceEnabled: !(audioSettings.ambienceEnabled ?? true) })}
                  />
                </div>

                <div className="mt-3 border-t border-[#c99d5a]/25 pt-2.5">
                  <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-[#d5c3a4]">Snow Weather</div>
                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                    {(['clear', 'gentle', 'heavy', 'blizzard'] as WeatherMode[]).map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() => handleUpdateWeather(w)}
                        className={`min-h-[40px] rounded-md border px-2 text-xs font-semibold capitalize transition ${
                          weather === w
                            ? 'border-[#e8c47a] bg-[#681d2a] text-[#f7eedf]'
                            : 'border-white/15 bg-white/5 text-[#e5d9c3] hover:bg-white/10'
                        }`}
                      >
                        {w}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Subtle Antique Brass Center Reticle (First-Person Perspective Only!) */}
          {hud.cameraMode === 'FPP' && !modal && (
            <div
              className="pointer-events-none fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
              aria-hidden="true"
            >
              <div
                className="rounded-full transition-transform duration-150"
                style={{
                  width: hud.interaction ? '10px' : '5px',
                  height: hud.interaction ? '10px' : '5px',
                  border: hud.interaction ? '1.5px solid #e8c47a' : '1px solid rgba(241, 232, 217, 0.72)',
                  background: hud.interaction ? 'rgba(232, 196, 122, 0.35)' : 'rgba(241, 232, 217, 0.5)',
                }}
              />
            </div>
          )}

          {/* Transient Projected NPC / Santa Speech Bubble */}
          {hud.speechBubble?.visible && !modal && (
            <div
              className="pointer-events-none fixed z-30 max-w-[240px] -translate-x-1/2 -translate-y-full rounded-md px-3 py-2 text-xs shadow-lg"
              style={{
                left: `clamp(132px, ${hud.speechBubble.screenX}px, calc(100vw - 132px))`,
                top: `clamp(96px, ${hud.speechBubble.screenY}px, calc(100vh - 120px))`,
                background: 'rgba(247, 238, 223, 0.96)',
                color: '#2b1d17',
                border: '1px solid rgba(167, 122, 69, 0.72)',
              }}
            >
              <div className="font-display text-[11px] font-semibold tracking-wide text-[#681d2a]">{hud.speechBubble.speaker}</div>
              <div className="mt-0.5 leading-snug">{hud.speechBubble.text}</div>
            </div>
          )}

          {/* Compact Live Café Order Indicator (only while Mina is preparing) */}
          {hud.cafeOrder && !modal && (
            <div
              className="pointer-events-none absolute top-20 left-3 z-20 w-52 rounded-md px-3 py-2 text-xs md:left-4"
              style={{ background: 'rgba(18, 25, 38, 0.88)', border: '1px solid rgba(201, 157, 90, 0.55)' }}
            >
              <div className="flex items-center justify-between gap-2 text-[#f7eedf]">
                <span className="truncate font-semibold">{hud.cafeOrder.itemName}</span>
                <span className="shrink-0 tabular-nums text-[10px] text-[#e8c47a]">{Math.round(hud.cafeOrder.progress * 100)}%</span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full transition-all duration-150"
                  style={{ width: `${Math.round(hud.cafeOrder.progress * 100)}%`, background: '#c99d5a' }}
                />
              </div>
            </div>
          )}

          {/* Compact Live Gift Shop Wrapping Progress (only while Greta is wrapping) */}
          {hud.giftShopOrder && !modal && (
            <div
              className="pointer-events-none absolute left-3 z-20 w-60 rounded-md px-3 py-2 text-xs md:left-4"
              style={{
                top: hud.cafeOrder ? '138px' : '80px',
                background: 'rgba(38, 20, 26, 0.9)',
                border: '1px solid rgba(201, 157, 90, 0.65)',
              }}
            >
              <div className="flex items-center justify-between gap-2 text-[#f7eedf]">
                <span className="truncate font-semibold">Greta · {hud.giftShopOrder.size} gift</span>
                <span className="shrink-0 tabular-nums text-[10px] text-[#e8c47a]">{Math.round(hud.giftShopOrder.progress * 100)}%</span>
              </div>
              <div className="mt-0.5 truncate text-[10px] text-[#e8d7be]">{hud.giftShopOrder.stageLabel}</div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full transition-all duration-150"
                  style={{ width: `${Math.round(hud.giftShopOrder.progress * 100)}%`, background: '#d4a359' }}
                />
              </div>
            </div>
          )}

          {/* Toast Feedback Banner */}
          {hud.toast && !modal && (
            <div className="absolute top-20 left-1/2 -translate-x-1/2 rounded-md px-4 py-1.5 text-xs font-medium tracking-wide text-[#f7eedf]"
              style={{ background: 'rgba(18, 25, 38, 0.88)', border: '1px solid rgba(201, 157, 90, 0.5)' }}>
              {hud.toast}
            </div>
          )}

          {/* First-Time Welcome Invitation (compact, non-blocking, persisted) */}
          {!welcomed && !modal && !emoteOpen && (
            <div
              className="evermore-parchment pointer-events-auto fixed bottom-16 left-3 z-30 w-[min(92vw,340px)] rounded-lg p-3.5 shadow-2xl md:bottom-12 md:left-4"
              role="region"
              aria-label="Welcome to Evermore"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#681d2a]">
                    Welcome to Evermore
                  </div>
                  <p className="mt-0.5 text-xs leading-snug text-[#462d24]">
                    Pick a cozy first stop or wander the square at your own pace.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={dismissWelcome}
                  className="shrink-0 rounded px-2 py-0.5 text-[11px] font-semibold text-[#5b3d30] hover:bg-black/10"
                >
                  Explore
                </button>
              </div>
              <div className="mt-2.5 grid grid-cols-2 gap-1.5 text-[11px]">
                {[
                  { label: 'Sugarplum Café', x: -6.4, z: 3.0, yaw: Math.PI / 2 },
                  { label: 'Gift Shop', x: -3.5, z: 8.6, yaw: 1.12 },
                  { label: 'Central Station', x: 21.8, z: -9.0, yaw: -Math.PI / 2 },
                  { label: 'Snowman Garden', x: -3.2, z: 14.1, yaw: Math.PI },
                ].map((dest) => (
                  <button
                    key={dest.label}
                    type="button"
                    onClick={() => {
                      engineRef.current?.teleportToLandmark(dest.x, dest.z, dest.yaw, dest.label);
                      dismissWelcome();
                    }}
                    className="rounded border border-[#a77a45]/45 bg-[#fbf5e9]/85 px-2.5 py-1.5 text-left font-medium text-[#391c22] transition-colors hover:border-[#681d2a] hover:bg-[#f2e2c6]"
                  >
                    {dest.label}
                  </button>
                ))}
              </div>
              <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-[#a77a45]/25 pt-2 text-[10px] text-[#5c4033]">
                <span><strong className="font-mono text-[#391c22]">WASD</strong> Move</span>
                <span><strong className="font-mono text-[#391c22]">E</strong> Interact</span>
                <span><strong className="font-mono text-[#391c22]">M</strong> Map</span>
                <span><strong className="font-mono text-[#391c22]">{keyLabel}</strong> View</span>
                <span><strong className="font-mono text-[#391c22]">G</strong> Emotes</span>
              </div>
            </div>
          )}

          {/* Compact 3D Cinema Auditorium Control Bar */}
          {hud.insideCinema && !modal && (
            <div
              className="pointer-events-auto fixed top-16 left-1/2 z-30 w-[min(94vw,480px)] -translate-x-1/2 rounded-lg px-3 py-2 text-xs text-[#f7eedf] shadow-xl md:top-16"
              style={{ background: 'rgba(18, 12, 16, 0.9)', border: '1px solid rgba(201, 157, 90, 0.6)' }}
              role="region"
              aria-label="Cinema playback controls"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="truncate font-display text-sm font-semibold text-[#f3dfb8]">
                    {hud.cinemaFilmTitle || 'Christmas Short Film'}
                  </div>
                  <div className="text-[10px] text-[#d5c3a4]">
                    Reel {(hud.cinemaFilmIndex ?? 0) + 1}/{hud.cinemaFilmCount ?? 3} · {hud.cinemaPlaying ? 'Now Playing' : 'Paused'}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    aria-label={hud.cinemaPlaying ? 'Pause film' : 'Play film'}
                    onClick={(e) => { e.currentTarget.blur(); engineRef.current?.toggleCinemaPlay(); }}
                    className="flex h-8 items-center gap-1 rounded border border-[#c99d5a]/50 bg-[#681d2a] px-2 text-[11px] font-semibold hover:bg-[#7c2534]"
                  >
                    {hud.cinemaPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    <span className="hidden sm:inline">{hud.cinemaPlaying ? 'Pause' : 'Play'}</span>
                  </button>
                  <button
                    type="button"
                    aria-label="Replay film"
                    onClick={(e) => { e.currentTarget.blur(); engineRef.current?.replayCinema(); }}
                    className="flex h-8 w-8 items-center justify-center rounded border border-[#c99d5a]/40 bg-white/10 hover:bg-white/20"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next film"
                    onClick={(e) => { e.currentTarget.blur(); engineRef.current?.nextCinemaFilm(); }}
                    className="flex h-8 items-center gap-1 rounded border border-[#c99d5a]/40 bg-white/10 px-2 text-[11px] font-semibold hover:bg-white/20"
                  >
                    <SkipForward className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Next</span>
                  </button>
                  <button
                    type="button"
                    aria-label="Leave Cinema"
                    onClick={(e) => { e.currentTarget.blur(); engineRef.current?.leaveCinema(); }}
                    className="flex h-8 items-center rounded border border-[#c99d5a]/50 bg-[#183b32] px-2 text-[11px] font-semibold hover:bg-[#225044]"
                  >
                    Exit
                  </button>
                </div>
              </div>
              <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full transition-all duration-150"
                  style={{ width: `${Math.round((hud.cinemaProgress ?? 0) * 100)}%`, background: '#e8c47a' }}
                />
              </div>
            </div>
          )}

          {/* Contextual Interaction Prompt (center-bottom on TPP, closer to eye line in FPP) */}
          {(hud.interaction || hud.isSeated || hud.isOnTrain || canConsume) && !modal && (
            <div
              className="pointer-events-auto absolute left-1/2 flex -translate-x-1/2 flex-wrap items-center justify-center gap-2"
              style={{ bottom: hud.cameraMode === 'FPP' ? '92px' : '52px' }}
            >
              {hud.interaction && (
                <button
                  type="button"
                  onClick={(e) => { e.currentTarget.blur(); engineRef.current?.triggerPrimaryInteract(); }}
                  className="flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold text-[#f7eedf] transition-transform hover:scale-[1.02]"
                  style={{ background: 'rgba(20, 29, 45, 0.88)', border: '1px solid rgba(201, 157, 90, 0.65)' }}
                >
                  <Hand className="h-3.5 w-3.5 text-[#e8b45c]" />
                  <span>{hud.interaction.label} · {getDynamicPromptAction(hud.interaction)}</span>
                  <span className="hidden rounded bg-[#681d2a] px-1.5 py-0.5 font-mono text-[10px] md:inline">E</span>
                </button>
              )}

              {canConsume && (
                <button
                  type="button"
                  disabled={hud.isDrinking}
                  onClick={(e) => { e.currentTarget.blur(); engineRef.current?.takeSip(); }}
                  className="flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold text-[#f7eedf] disabled:cursor-wait disabled:opacity-75"
                  style={{ background: 'rgba(104, 29, 42, 0.92)', border: '1px solid rgba(201, 157, 90, 0.65)' }}
                >
                  <Coffee className="h-3.5 w-3.5" />
                  <span>{isFoodHeld ? 'Eat' : 'Sip'} {hud.heldItem?.name}</span>
                  <span className="rounded bg-black/25 px-1.5 py-0.5 text-[10px] tabular-nums text-[#f3dfb8]">
                    {hud.consumeLabel ?? `${hud.heldItem?.sipsRemaining ?? 3}/3 left`}
                  </span>
                </button>
              )}

              {hud.isSeated && !hud.isOnTrain && (
                <button
                  type="button"
                  onClick={(e) => { e.currentTarget.blur(); engineRef.current?.standUp(); }}
                  className="rounded-md px-3.5 py-2 text-xs font-semibold text-[#f7eedf]"
                  style={{ background: 'rgba(24, 59, 50, 0.9)', border: '1px solid rgba(201, 157, 90, 0.5)' }}
                >
                  Stand Up (Space)
                </button>
              )}

              {hud.isOnTrain && (
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  <div
                    className="flex items-center gap-1 rounded-md p-1 text-[11px]"
                    style={{ background: 'rgba(20, 29, 45, 0.88)', border: '1px solid rgba(201, 157, 90, 0.45)' }}
                  >
                    {['Standard', 'Observation', 'Festive'].map((label, idx) => {
                      const active = (hud.activeCarriageIndex ?? 0) === idx;
                      return (
                        <button
                          key={label}
                          type="button"
                          onClick={(e) => { e.currentTarget.blur(); engineRef.current?.switchCarriage(idx); }}
                          className={`rounded px-2 py-1 font-medium transition ${
                            active ? 'bg-[#c99d5a] text-[#1c1410] font-semibold' : 'text-[#f0e4ce] hover:bg-white/10'
                          }`}
                        >
                          Car {idx + 1} · {label}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    disabled={!hud.trainDoorsOpen}
                    onClick={(e) => { e.currentTarget.blur(); engineRef.current?.leaveTrain(); }}
                    className="rounded-md px-3.5 py-2 text-xs font-semibold text-[#f7eedf] disabled:cursor-not-allowed disabled:opacity-55"
                    style={{
                      background: hud.trainDoorsOpen ? 'rgba(104, 29, 42, 0.9)' : 'rgba(20, 29, 45, 0.85)',
                      border: '1px solid rgba(201, 157, 90, 0.65)',
                    }}
                  >
                    {hud.trainDoorsOpen
                      ? `Disembark at ${hud.trainAtStationName ?? 'Station'} (Space)`
                      : `Next: ${hud.trainNextStationName ?? 'Station'}`}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Subtle Desktop Control Hint Strip with readable dark backing */}
          <div
            className="pointer-events-none absolute bottom-3 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-md px-3.5 py-1 text-[11px] tracking-wide text-[#f0e4ce] md:block"
            style={{ background: 'rgba(14, 20, 32, 0.72)', border: '1px solid rgba(201, 157, 90, 0.25)' }}
          >
            WASD Move · Shift Run · Space Jump · Drag Look · {keyLabel} Switch FPP/TPP · E Interact · M Map · Esc Settings
          </div>

          {/* Mobile Responsive Touch Controls */}
          {!modal && (
            <MobileControls
              hud={hud}
              settings={cameraSettings}
              onMove={(f, r, run) => engineRef.current?.setTouchMove(f, r, run)}
              onLook={(dx, dy) => engineRef.current?.applyLookDelta(dx, dy)}
              onToggleCamera={() => engineRef.current?.togglePerspective()}
              onJump={() => engineRef.current?.triggerJump()}
              onInteract={() => engineRef.current?.triggerPrimaryInteract()}
              onSip={() => engineRef.current?.takeSip()}
            />
          )}
        </div>
      )}

      {/* EMOTE & DANCE WHEEL */}
      <EmoteWheel
        open={hud.stage === 'playing' && !modal && emoteOpen}
        activeEmote={hud.activeEmote ?? null}
        onSelect={(id) => engineRef.current?.triggerEmote(id)}
        onStop={() => engineRef.current?.stopEmote()}
        onClose={() => setEmoteOpen(false)}
      />

      {/* STEPPED GIFT UNWRAPPING REVEAL OVERLAY */}
      {openingGift && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(10, 14, 24, 0.62)' }}
        >
          <div className="evermore-parchment w-full max-w-sm rounded-lg p-6 text-center shadow-2xl">
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#681d2a]">
              {openingGift.step === 'ribbon' && 'Untying silk ribbon…'}
              {openingGift.step === 'paper' && 'Peeling festive paper…'}
              {openingGift.step === 'lid' && 'Lifting the lid…'}
              {openingGift.step === 'reveal' && (openingGift.item.tier || 'Holiday Keepsake')}
            </div>
            <div className="mx-auto my-4 flex h-24 w-24 items-center justify-center">
              <svg
                viewBox="0 0 100 100"
                className={`h-24 w-24 transition-transform duration-300 ${
                  openingGift.step === 'reveal' ? 'scale-110' : 'scale-100'
                }`}
              >
                <rect x="18" y="38" width="64" height="48" rx="4" fill={openingGift.item.color} stroke="#2b1d17" strokeWidth="2" />
                <g
                  style={{
                    transform:
                      openingGift.step === 'lid' || openingGift.step === 'reveal'
                        ? 'translateY(-16px) rotate(-8deg)'
                        : 'translateY(0)',
                    transformOrigin: '50px 32px',
                    transition: 'transform 320ms ease',
                  }}
                >
                  <rect x="14" y="26" width="72" height="16" rx="3" fill={openingGift.item.color} stroke="#2b1d17" strokeWidth="2" />
                </g>
                {openingGift.step === 'ribbon' && (
                  <>
                    <rect x="44" y="26" width="12" height="60" fill={openingGift.item.ribbonColor || '#e8c47a'} />
                    <rect x="18" y="56" width="64" height="10" fill={openingGift.item.ribbonColor || '#e8c47a'} />
                  </>
                )}
              </svg>
            </div>
            {openingGift.step === 'reveal' ? (
              <>
                <h3 className="font-display text-2xl font-semibold text-[#391c22]">
                  {openingGift.item.rewardName || openingGift.item.name}
                </h3>
                <p className="mt-2 text-sm text-[#573c30]">
                  {openingGift.item.rewardDescription || openingGift.item.description}
                </p>
                <button
                  type="button"
                  onClick={() => setOpeningGift(null)}
                  className="evermore-btn-forest mt-5 w-full rounded-md py-2 text-sm font-semibold"
                >
                  Keep in Satchel
                </button>
              </>
            ) : (
              <div className="font-display text-xl italic text-[#391c22]">A surprise from Evermore…</div>
            )}
          </div>
        </div>
      )}

      {/* VICTORIAN PARCHMENT MODALS */}
      <GameModals
        modal={modal}
        onClose={() => openModal(null)}
        hud={hud}
        cameraSettings={cameraSettings}
        onUpdateCameraSettings={handleUpdateCameraSettings}
        audioSettings={audioSettings}
        onUpdateAudioSettings={handleUpdateAudio}
        weather={weather}
        onUpdateWeather={handleUpdateWeather}
        appearance={appearance}
        onUpdateAppearance={handleUpdateAppearance}
        inventory={inventory}
        onAddInventory={(it) => setInventory((prev) => [it, ...prev])}
        wishes={wishes}
        onAddWish={(text) => setWishes((prev) => [{ id: `w_${Date.now()}`, text, date: new Date().toISOString() }, ...prev])}
        quests={quests}
        onCompleteQuest={completeQuest}
        collectedIds={collectedIds}
        onOrderCafe={handleOrderCafe}
        onCraftGift={handleCraftGift}
        onDrawWish={handleDrawWish}
        onSpinMysterySize={handleSpinMysterySize}
        onOpenGiftItem={handleOpenGiftItem}
        onGiveGiftToNpc={handleGiveGiftToNpc}
        onPlaceGiftUnderTree={handlePlaceGiftUnderTree}
        snowman={snowman}
        onUpdateSnowman={handleUpdateSnowman}
        photos={photos}
        onTakePhoto={handleTakePhoto}
        onCaptureSnapshot={(cap, pose) => engineRef.current?.capturePostcardDataUrl(cap, pose)}
        onStartGiftShopOrder={handleStartGiftShopOrder}
        onTriggerEmote={(em) => engineRef.current?.triggerEmote(em)}
        onTeleport={(x, z, yaw, label) => engineRef.current?.teleportToLandmark(x, z, yaw, label)}
        onBoardTrain={() => engineRef.current?.boardTrain(false) ?? false}
        onLeaveTrain={() => engineRef.current?.leaveTrain()}
        getSchedule={() => engineRef.current?.getTrainScheduleNow() ?? []}
        onReturnToGlobe={() => engineRef.current?.returnToGlobe()}
        onJoinRoom={(id) => engineRef.current?.joinRoom(id)}
        chatMessages={chatMessages}
        onSendChat={(text) => engineRef.current?.sendChat(text)}
        onSetRadioChannel={(ch, play) => {
          engineRef.current?.playRadioTuneSfx();
          engineRef.current?.setRadioChannel(ch);
          if (play && !hud.radioPlaying) engineRef.current?.toggleRadioPlaying();
        }}
        onToggleRadio={() => engineRef.current?.toggleRadioPlaying()}
        onTriggerWrapSound={(step) => engineRef.current?.triggerGiftWrapSound(step)}
        onToggleTimeOfDay={() => engineRef.current?.toggleTimeOfDay()}
        onCinemaScreeningChange={(active) => engineRef.current?.setCinemaScreening(active)}
        onWishPinned={(text) => {
          setWishes((prev) => [{ id: `ny_${Date.now()}`, text, date: new Date().toISOString() }, ...prev]);
          engineRef.current?.showToast('Wish pinned to Evermore Old Hall!');
        }}
      />
    </div>
  );
}

const HudLabelBtn: React.FC<{
  label: string;
  title: string;
  onClick: () => void;
  active?: boolean;
  children: React.ReactNode;
}> = ({ label, title, onClick, active, children }) => (
  <button
    type="button"
    title={title}
    aria-label={title}
    aria-pressed={active}
    onClick={(e) => { e.currentTarget.blur(); onClick(); }}
    className="flex h-9 items-center gap-1 rounded-md px-2 text-[11px] font-medium text-[#f1e8d9] transition-colors hover:border-[#c99d5a]"
    style={{
      background: active === true ? 'rgba(104, 29, 42, 0.9)' : active === false ? 'rgba(18, 25, 38, 0.58)' : 'rgba(18, 25, 38, 0.8)',
      border: active === true ? '1px solid rgba(232, 196, 122, 0.72)' : active === false ? '1px solid rgba(201, 157, 90, 0.22)' : '1px solid rgba(201, 157, 90, 0.36)',
    }}
  >
    {children}
    <span className="hidden xl:inline">{label}</span>
  </button>
);

const DrawerBtn: React.FC<{
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick: () => void;
}> = ({ icon, label, active, onClick }) => (
  <button
    type="button"
    onClick={(e) => { e.currentTarget.blur(); onClick(); }}
    className="flex min-h-[44px] items-center gap-2 rounded-md border px-2.5 py-2 text-left text-xs font-semibold text-[#f5ecd9] transition hover:border-[#e8c47a]"
    style={{
      background: active ? 'rgba(104, 29, 42, 0.85)' : 'rgba(255, 255, 255, 0.06)',
      borderColor: active ? 'rgba(232, 196, 122, 0.7)' : 'rgba(201, 157, 90, 0.28)',
    }}
  >
    <span className="shrink-0">{icon}</span>
    <span className="truncate">{label}</span>
  </button>
);

