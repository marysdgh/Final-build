import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Backpack,
  BookOpen,
  Coffee,
  Eye,
  Hand,
  Map as MapIcon,
  PersonStanding,
  Settings,
  Shirt,
  Snowflake,
  Sparkles,
  Users,
} from 'lucide-react';
import { EvermoreEngine } from './game/EvermoreEngine';
import {
  ActiveModal,
  AudioSettings,
  AvatarAppearance,
  CameraMode,
  CameraSettings,
  HudSnapshot,
  InteractableDef,
  InventoryItem,
  QuestState,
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
import { loadCameraSettings, saveCameraSettings } from './game/cameraLogic';
import { GameModals } from './components/GameModals';
import { MobileControls } from './components/MobileControls';

const AVATAR_KEY = 'evermore.avatar.v1';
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

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<EvermoreEngine | null>(null);

  const [cameraSettings, setCameraSettings] = useState<CameraSettings>(() => loadCameraSettings());
  const [audioSettings, setAudioSettings] = useState<AudioSettings>({
    musicVolume: 0.35,
    ambienceVolume: 0.32,
    sfxVolume: 0.5,
    muted: false,
  });
  const [weather, setWeather] = useState<WeatherMode>('gentle');
  const [appearance, setAppearance] = useState<AvatarAppearance>(() => loadAvatar());
  const [hud, setHud] = useState<HudSnapshot>(() => ({ ...INITIAL_HUD, cameraMode: loadCameraSettings().preferredMode }));
  const [modal, setModal] = useState<ActiveModal>(null);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [wishes, setWishes] = useState<WishEntry[]>([]);
  const [quests, setQuests] = useState<QuestState[]>(INITIAL_QUESTS);
  const [collectedIds, setCollectedIds] = useState<string[]>([]);
  const [chatMessages, setChatMessages] = useState<Array<{ id: string; sender: string; text: string; at: number }>>([]);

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

  const openModal = useCallback((next: ActiveModal) => {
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

    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  const handleOrderCafe = (menuId: string) => {
    const item = CAFE_MENU.find((m) => m.id === menuId);
    if (!item) return;
    if (!engineRef.current?.spendSnowflakes(item.price)) return;
    engineRef.current?.setHeldItem({
      type: item.heldType,
      name: item.name,
      color: item.color,
      accent: item.accent,
      sipsRemaining: 3,
    });
    setInventory((prev) => [
      { id: `cafe_${Date.now()}`, name: item.name, category: item.category, description: item.description, color: item.color, acquiredAt: new Date().toISOString() },
      ...prev,
    ]);
    engineRef.current?.showToast(`Enjoy your ${item.name}!`);
    completeQuest('q_cafe');
  };

  const handleCraftGift = (recipeId: string, paperColor: string, ribbonColor: string, tag: string) => {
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

  const handleSpinMystery = async (): Promise<InventoryItem | null> => {
    if (!engineRef.current?.spendSnowflakes(4)) return null;
    try {
      const res = await fetch('/api/machines/mystery', { method: 'POST' });
      const data = await res.json();
      if (data.ok && data.reward) {
        setInventory((prev) => [data.reward, ...prev]);
        engineRef.current?.showToast(`Received ${data.reward.name}!`);
        return data.reward;
      }
    } catch {
      engineRef.current?.showToast('Could not turn the Mystery Crank right now.');
    }
    return null;
  };

  const keyLabel = cameraSettings.toggleKey.replace(/^Key/, '').replace(/^Digit/, '');
  const canDrink = hud.heldItem?.type === 'hot_chocolate' || hud.heldItem?.type === 'cinnamon_latte';

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0e1420]">
      {/* Isolated Full-Viewport WebGL Canvas Mount */}
      <div ref={mountRef} data-testid="evermore-canvas-mount" className="absolute inset-0 h-full w-full" />

      {/* TITLE / EXTERIOR SNOW GLOBE SHOWCASE OVERLAY */}
      {hud.stage === 'globe' && (
        <div className="pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-between px-6 py-4 md:py-5">
          <div className="text-center">
            <h1
              className="font-display text-4xl font-semibold tracking-[0.18em] text-[#f5ecd9] md:text-6xl"
              style={{ textShadow: '0 6px 28px rgba(6, 10, 18, 0.92)' }}
            >
              EVERMORE
            </h1>
            <p
              className="mt-1 text-xs italic tracking-wide text-[#e5d5b6] md:text-sm"
              style={{ textShadow: '0 2px 14px rgba(6, 10, 18, 0.92)' }}
            >
              A Little World of Christmas Magic
            </p>
          </div>

          <div className="pointer-events-auto flex flex-col items-center gap-2">
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                data-start="true"
                onClick={() => engineRef.current?.enterVillage()}
                className="evermore-btn-burgundy rounded-md px-8 py-3 font-display text-xl font-semibold tracking-wider text-[#f7eedf]"
              >
                Enter Evermore
              </button>
              <button
                type="button"
                onClick={() => engineRef.current?.shakeGlobe()}
                className="evermore-dark-panel flex items-center gap-2 rounded-md px-5 py-3 text-sm font-medium text-[#f1e8d9] transition-colors hover:border-[#c99d5a]"
              >
                <Sparkles className="h-4 w-4 text-[#e8b45c]" />
                Shake Globe
              </button>
            </div>
            <div
              className="text-xs tracking-wide text-[#d8cbb2]"
              style={{ textShadow: '0 2px 10px rgba(6, 10, 18, 0.95)' }}
            >
              Drag to inspect · Scroll to zoom · Press {keyLabel} inside to switch FPP / TPP
            </div>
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

            {/* Top-Right Compact Controls + Desktop Perspective Toggle (mobile has thumb-zone button!) */}
            <div className="pointer-events-auto flex max-w-[44vw] flex-wrap items-center justify-end gap-1 md:max-w-none md:gap-1.5">
              <button
                type="button"
                data-testid="camera-toggle-btn"
                aria-label={`Switch perspective (${hud.cameraMode === 'FPP' ? 'First-Person' : 'Third-Person'})`}
                onClick={(e) => { e.currentTarget.blur(); engineRef.current?.togglePerspective(); }}
                className="hidden h-9 items-center gap-1.5 rounded-md px-3 text-xs font-semibold tracking-wide transition-colors md:flex"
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

              <HudIconBtn label="Village Map (M)" onClick={() => openModal('map')}><MapIcon className="h-4 w-4" /></HudIconBtn>
              <HudIconBtn label="Wardrobe" onClick={() => openModal('wardrobe')}><Shirt className="h-4 w-4" /></HudIconBtn>
              <HudIconBtn label="Journal (J)" onClick={() => openModal('journal')}><BookOpen className="h-4 w-4" /></HudIconBtn>
              <HudIconBtn label="Inventory (I)" onClick={() => openModal('inventory')}><Backpack className="h-4 w-4" /></HudIconBtn>
              <HudIconBtn label="Shared Hearth Room" onClick={() => openModal('hearthRoom')}><Users className="h-4 w-4" /></HudIconBtn>
              <HudIconBtn label="Settings" onClick={() => openModal('settings')}><Settings className="h-4 w-4" /></HudIconBtn>
            </div>
          </div>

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

          {/* Toast Feedback Banner */}
          {hud.toast && !modal && (
            <div className="absolute top-20 left-1/2 -translate-x-1/2 rounded-md px-4 py-1.5 text-xs font-medium tracking-wide text-[#f7eedf]"
              style={{ background: 'rgba(18, 25, 38, 0.88)', border: '1px solid rgba(201, 157, 90, 0.5)' }}>
              {hud.toast}
            </div>
          )}

          {/* Contextual Interaction Prompt (center-bottom on TPP, closer to eye line in FPP) */}
          {(hud.interaction || hud.isSeated || hud.isOnTrain || canDrink) && !modal && (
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
                  <span>{hud.interaction.label} · {hud.interaction.promptAction}</span>
                  <span className="hidden rounded bg-[#681d2a] px-1.5 py-0.5 font-mono text-[10px] md:inline">E</span>
                </button>
              )}

              {canDrink && (
                <button
                  type="button"
                  onClick={(e) => { e.currentTarget.blur(); engineRef.current?.takeSip(); }}
                  className="flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold text-[#f7eedf]"
                  style={{ background: 'rgba(104, 29, 42, 0.9)', border: '1px solid rgba(201, 157, 90, 0.65)' }}
                >
                  <Coffee className="h-3.5 w-3.5" />
                  <span>Sip {hud.heldItem?.name}</span>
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
                <button
                  type="button"
                  onClick={(e) => { e.currentTarget.blur(); engineRef.current?.leaveTrain(); }}
                  className="rounded-md px-3.5 py-2 text-xs font-semibold text-[#f7eedf]"
                  style={{ background: 'rgba(104, 29, 42, 0.9)', border: '1px solid rgba(201, 157, 90, 0.65)' }}
                >
                  Disembark Train (Space)
                </button>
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
        onSpinMystery={handleSpinMystery}
        onTeleport={(x, z, yaw, label) => engineRef.current?.teleportToLandmark(x, z, yaw, label)}
        onBoardTrain={() => engineRef.current?.boardTrain()}
        onLeaveTrain={() => engineRef.current?.leaveTrain()}
        getSchedule={() => engineRef.current?.getTrainScheduleNow() ?? []}
        onReturnToGlobe={() => engineRef.current?.returnToGlobe()}
        onJoinRoom={(id) => engineRef.current?.joinRoom(id)}
        chatMessages={chatMessages}
        onSendChat={(text) => engineRef.current?.sendChat(text)}
      />
    </div>
  );
}

const HudIconBtn: React.FC<{ label: string; onClick: () => void; children: React.ReactNode }> = ({
  label,
  onClick,
  children,
}) => (
  <button
    type="button"
    title={label}
    aria-label={label}
    onClick={(e) => { e.currentTarget.blur(); onClick(); }}
    className="flex h-9 w-9 items-center justify-center rounded-md text-[#f1e8d9] transition-colors hover:border-[#c99d5a]"
    style={{
      background: 'rgba(18, 25, 38, 0.78)',
      border: '1px solid rgba(201, 157, 90, 0.36)',
    }}
  >
    {children}
  </button>
);
