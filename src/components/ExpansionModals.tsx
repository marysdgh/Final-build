import React, { useState } from 'react';
import { Camera, Gift, Music, Snowflake, Sparkles } from 'lucide-react';
import {
  ActiveModal,
  AvatarAppearance,
  EmoteId,
  GiftShopWrapOptions,
  GiftSize,
  InventoryItem,
  PhotoKeepsake,
  QuestState,
  RadioChannelId,
  SnowmanState,
} from '../game/types';
import {
  DEFAULT_SNOWMAN,
  getNextSnowmanHint,
  GIFT_SIZE_META,
  PHOTO_BACKDROPS,
} from '../game/avatarLogic';
import { RIBBON_COLORS, WRAPPING_PAPERS } from '../game/worldData';

interface ExpansionModalsProps {
  modal: ActiveModal;
  snowflakes: number;
  appearance: AvatarAppearance;
  snowman: SnowmanState;
  onUpdateSnowman: (next: SnowmanState) => void;
  photos: PhotoKeepsake[];
  onTakePhoto: (photo: PhotoKeepsake) => void;
  onCaptureSnapshot?: (caption: string, pose: string) => string | undefined;
  quests?: QuestState[];
  onStartGiftShopOrder?: (opts: GiftShopWrapOptions) => Promise<boolean>;
  giftShopBusy?: boolean;
  onTriggerEmote: (emote: EmoteId) => void;
  onSelectChannel: (ch: RadioChannelId, play?: boolean) => void;
  onSpinMysterySize: (size: GiftSize) => Promise<InventoryItem | null>;
  onOpenGiftItem: (item: InventoryItem) => void;
  onGiveGiftToNpc: (item: InventoryItem) => boolean;
  onPlaceGiftUnderTree: (item: InventoryItem) => void;
  onCompleteQuest: (id: string) => void;
  onClose: () => void;
}

const SCARF_OPTIONS = [
  { label: 'None', color: '' },
  { label: 'Burgundy', color: '#8c2230' },
  { label: 'Forest', color: '#183b32' },
  { label: 'Gold', color: '#c99d5a' },
  { label: 'Navy', color: '#263850' },
];

const HAT_OPTIONS: Array<{ id: SnowmanState['hatStyle']; label: string }> = [
  { id: 'none', label: 'No Hat' },
  { id: 'tophat', label: 'Top Hat' },
  { id: 'beanie', label: 'Knit Beanie' },
  { id: 'bucket', label: 'Tin Bucket' },
];

export const ExpansionModals: React.FC<ExpansionModalsProps> = ({
  modal,
  snowflakes,
  appearance,
  snowman,
  onUpdateSnowman,
  photos,
  onTakePhoto,
  onCaptureSnapshot,
  quests = [],
  onStartGiftShopOrder,
  giftShopBusy = false,
  onTriggerEmote,
  onSelectChannel,
  onSpinMysterySize,
  onOpenGiftItem,
  onGiveGiftToNpc,
  onPlaceGiftUnderTree,
  onClose,
}) => {
  const [selectedSize, setSelectedSize] = useState<GiftSize>('medium');
  const [spinning, setSpinning] = useState(false);
  const [dispensedGift, setDispensedGift] = useState<InventoryItem | null>(null);
  const [shopSize, setShopSize] = useState<GiftSize>('medium');
  const [shopPaper, setShopPaper] = useState(WRAPPING_PAPERS[0].color);
  const [shopRibbon, setShopRibbon] = useState(RIBBON_COLORS[0].color);
  const [shopBow, setShopBow] = useState(true);
  const [shopTagStyle, setShopTagStyle] = useState<'classic' | 'holly' | 'gold'>('classic');
  const [shopMessage, setShopMessage] = useState('Merry Christmas from Evermore!');
  const [shopSubmitting, setShopSubmitting] = useState(false);
  const [backdrop, setBackdrop] = useState<PhotoKeepsake['backdrop']>('tree');
  const [pose, setPose] = useState('Friendly Wave');
  const [caption, setCaption] = useState('Warm wishes from Evermore!');
  const [flash, setFlash] = useState(false);

  if (modal === 'mysteryMachine') {
    const meta = GIFT_SIZE_META[selectedSize];
    const canAfford = snowflakes >= meta.cost;
    return (
      <div>
        <h2 className="font-display text-3xl font-semibold text-[#391c22]">Wish & Wonder Gift Machine</h2>
        <p className="mt-1 text-sm text-[#664b3d]">
          Choose a wrapped box size. Odds are transparent and dispensed gifts go straight into your satchel ({snowflakes} SF available).
        </p>
        <div className="evermore-ornament-rule my-4" />
        <div className="grid gap-2.5 sm:grid-cols-3">
          {(['small', 'medium', 'large'] as GiftSize[]).map((sz) => {
            const m = GIFT_SIZE_META[sz];
            const active = selectedSize === sz;
            return (
              <button
                key={sz}
                type="button"
                onClick={() => setSelectedSize(sz)}
                className={`rounded-md border p-3 text-left transition ${
                  active
                    ? 'border-[#a77a45] bg-[#681d2a] text-[#f7eedf] shadow-md'
                    : 'border-[#a77a45]/45 bg-[#fbf5e9] text-[#391c22] hover:bg-[#efe3cd]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <Gift className="h-4 w-4" />
                  <span className="text-xs font-bold tabular-nums">{m.cost} SF</span>
                </div>
                <div className="mt-1.5 font-display text-lg font-semibold leading-tight">{m.label}</div>
                <p className={`mt-1 text-[11px] leading-snug ${active ? 'text-[#f1e4ce]' : 'text-[#664b3d]'}`}>{m.desc}</p>
              </button>
            );
          })}
        </div>
        <div className="mt-3 rounded border border-[#a77a45]/40 bg-[#f7eedf] px-3 py-2 text-xs text-[#4b3328]">
          <strong>{meta.label} Odds:</strong> {meta.odds}
        </div>
        <button
          type="button"
          disabled={!canAfford || spinning}
          onClick={async () => {
            setSpinning(true);
            try {
              const item = await onSpinMysterySize(selectedSize);
              if (item) setDispensedGift(item);
            } finally {
              setSpinning(false);
            }
          }}
          className="evermore-btn-forest mt-4 w-full rounded-md py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
        >
          {spinning ? 'Dispensing wrapped parcel…' : canAfford ? `Dispense ${meta.label} (${meta.cost} SF)` : `Need ${meta.cost} Snowflakes`}
        </button>

        {dispensedGift && (
          <div className="mt-4 rounded-md border border-[#a77a45]/60 bg-[#fbf5e9] p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="font-semibold text-[#681d2a]">{dispensedGift.name} dispensed!</div>
                <div className="text-xs text-[#573c30]">Wrapped in {selectedSize} box — keep it, open it, place it under the Grand Tree, or gift it to a villager.</div>
              </div>
              <span className="h-5 w-5 shrink-0 rounded border border-black/15" style={{ backgroundColor: dispensedGift.color }} />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  onOpenGiftItem(dispensedGift);
                  setDispensedGift(null);
                  onClose();
                }}
                className="evermore-btn-burgundy rounded px-3 py-1.5 text-xs font-semibold"
              >
                Open Now
              </button>
              <button
                type="button"
                onClick={() => {
                  if (onGiveGiftToNpc(dispensedGift)) {
                    setDispensedGift(null);
                    onClose();
                  }
                }}
                className="rounded border border-[#183b32]/40 bg-[#f7eedf] px-3 py-1.5 text-xs font-semibold text-[#183b32] hover:bg-[#eadbc0]"
              >
                Give to Nearby NPC
              </button>
              <button
                type="button"
                onClick={() => {
                  onPlaceGiftUnderTree(dispensedGift);
                  setDispensedGift(null);
                  onClose();
                }}
                className="rounded border border-[#a77a45]/50 bg-[#f7eedf] px-3 py-1.5 text-xs font-semibold text-[#391c22] hover:bg-[#eadbc0]"
              >
                Place Under Grand Tree
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (modal === 'snowman') {
    const hint = getNextSnowmanHint(snowman);
    return (
      <div>
        <h2 className="flex items-center gap-2 font-display text-3xl font-semibold text-[#391c22]">
          <Snowflake className="h-6 w-6 text-[#355a7d]" /> Snowman-Making Garden
        </h2>
        <p className="mt-1 text-sm text-[#664b3d]">Next step: <strong>{hint}</strong> — watch your 3D snowman update live in the snow!</p>
        <div className="evermore-ornament-rule my-4" />

        <div className="space-y-4">
          <div>
            <div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-[#681d2a]">1. Snowball Stack ({snowman.snowballs}/3)</div>
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => onUpdateSnowman({ ...snowman, snowballs: n })}
                  className={`rounded border px-3 py-1.5 text-xs font-semibold ${
                    snowman.snowballs >= n ? 'border-[#183b32] bg-[#183b32] text-[#f7eedf]' : 'border-[#a77a45]/40 bg-[#fbf5e9] text-[#391c22]'
                  }`}
                >
                  {n === 1 ? 'Base Snowball' : n === 2 ? 'Torso Snowball' : 'Head Snowball'}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-[#681d2a]">2. Face & Arms</div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  disabled={snowman.snowballs < 3}
                  onClick={() => onUpdateSnowman({ ...snowman, eyes: !snowman.eyes })}
                  className={`rounded border px-2.5 py-1 text-xs font-medium disabled:opacity-45 ${snowman.eyes ? 'bg-[#681d2a] text-white' : 'bg-[#fbf5e9]'}`}
                >
                  Coal Eyes
                </button>
                <button
                  type="button"
                  disabled={snowman.snowballs < 3}
                  onClick={() => onUpdateSnowman({ ...snowman, nose: snowman.nose === 'carrot' ? 'button' : snowman.nose === 'button' ? 'none' : 'carrot' })}
                  className={`rounded border px-2.5 py-1 text-xs font-medium disabled:opacity-45 ${snowman.nose !== 'none' ? 'bg-[#681d2a] text-white' : 'bg-[#fbf5e9]'}`}
                >
                  Nose: {snowman.nose}
                </button>
                <button
                  type="button"
                  disabled={snowman.snowballs < 3}
                  onClick={() => onUpdateSnowman({ ...snowman, mouth: !snowman.mouth })}
                  className={`rounded border px-2.5 py-1 text-xs font-medium disabled:opacity-45 ${snowman.mouth ? 'bg-[#681d2a] text-white' : 'bg-[#fbf5e9]'}`}
                >
                  Smile
                </button>
                <button
                  type="button"
                  disabled={snowman.snowballs < 2}
                  onClick={() => onUpdateSnowman({ ...snowman, arms: !snowman.arms })}
                  className={`rounded border px-2.5 py-1 text-xs font-medium disabled:opacity-45 ${snowman.arms ? 'bg-[#681d2a] text-white' : 'bg-[#fbf5e9]'}`}
                >
                  Twig Arms
                </button>
              </div>
            </div>

            <div>
              <div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-[#681d2a]">3. Winter Scarf</div>
              <div className="flex flex-wrap gap-1.5">
                {SCARF_OPTIONS.map((sc) => (
                  <button
                    key={sc.label}
                    type="button"
                    disabled={snowman.snowballs < 2}
                    onClick={() => onUpdateSnowman({ ...snowman, scarfColor: sc.color })}
                    className={`rounded border px-2.5 py-1 text-xs font-medium disabled:opacity-45 ${
                      snowman.scarfColor === sc.color ? 'border-[#a77a45] bg-[#183b32] text-white' : 'border-[#a77a45]/40 bg-[#fbf5e9]'
                    }`}
                  >
                    {sc.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-[#681d2a]">4. Crown with a Hat</div>
            <div className="flex flex-wrap gap-1.5">
              {HAT_OPTIONS.map((ht) => (
                <button
                  key={ht.id}
                  type="button"
                  disabled={snowman.snowballs < 3}
                  onClick={() => onUpdateSnowman({ ...snowman, hatStyle: ht.id })}
                  className={`rounded border px-3 py-1 text-xs font-medium disabled:opacity-45 ${
                    snowman.hatStyle === ht.id ? 'border-[#a77a45] bg-[#681d2a] text-white' : 'border-[#a77a45]/40 bg-[#fbf5e9]'
                  }`}
                >
                  {ht.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => onUpdateSnowman({ ...DEFAULT_SNOWMAN })}
              className="rounded border border-[#a77a45]/45 px-3 py-1.5 text-xs text-[#664b3d] hover:bg-[#efe3cd]"
            >
              Start Fresh
            </button>
            <button
              type="button"
              onClick={() => {
                onTriggerEmote('cheer');
                onClose();
              }}
              className="evermore-btn-forest rounded px-4 py-1.5 text-xs font-semibold"
            >
              Admire Snowman
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (modal === 'danceHall') {
    return (
      <div>
        <h2 className="flex items-center gap-2 font-display text-3xl font-semibold text-[#391c22]">
          <Music className="h-6 w-6 text-[#681d2a]" /> Evergreen Dance Hall
        </h2>
        <p className="mt-1 text-sm text-[#664b3d]">Pick a cozy dance move or switch the hall phonograph — the panel closes right away so you can watch!</p>
        <div className="evermore-ornament-rule my-4" />
        <div className="grid gap-2.5 sm:grid-cols-3">
          {([
            { id: 'dance_sway' as const, label: 'Cozy Sway', desc: 'Gentle side-to-side waltz' },
            { id: 'dance_bounce' as const, label: 'Happy Bounce', desc: 'Cheerful village step' },
            { id: 'dance_twirl' as const, label: 'Snow Twirl', desc: 'Graceful spinning twirl' },
          ]).map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => {
                onTriggerEmote(d.id);
                onClose();
              }}
              className="rounded-md border border-[#a77a45]/50 bg-[#fbf5e9] p-3 text-left transition hover:bg-[#eadbc0]"
            >
              <div className="font-display text-lg font-semibold text-[#391c22]">{d.label}</div>
              <div className="text-xs text-[#664b3d]">{d.desc}</div>
            </button>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onSelectChannel('dance_swing', true)}
            className="evermore-btn-forest rounded px-3.5 py-1.5 text-xs font-semibold"
          >
            Play Evergreen Swing
          </button>
          <button
            type="button"
            onClick={() => onSelectChannel('jingle_bells', true)}
            className="evermore-btn-burgundy rounded px-3.5 py-1.5 text-xs font-semibold"
          >
            Play Jingle Bells
          </button>
        </div>
      </div>
    );
  }

  if (modal === 'conservatory') {
    return (
      <div>
        <h2 className="flex items-center gap-2 font-display text-3xl font-semibold text-[#183b32]">
          <Sparkles className="h-6 w-6 text-[#183b32]" /> Winter Conservatory
        </h2>
        <p className="mt-1 text-sm text-[#664b3d]">Beneath frosted glass panes, evergreen ferns, holly berries, and lantern light shelter from the snow.</p>
        <div className="evermore-ornament-rule my-4" />
        <div className="grid gap-2.5 sm:grid-cols-2 text-xs text-[#391c22]">
          <div className="rounded border border-[#183b32]/30 bg-[#fbf5e9] p-3">
            <div className="font-semibold text-[#183b32]">Silver Frost Ferns</div>
            <p className="mt-1 text-[#664b3d]">Warm condensation beads on the iron-ribbed glass while gentle snowflakes drift overhead.</p>
          </div>
          <div className="rounded border border-[#681d2a]/30 bg-[#fbf5e9] p-3">
            <div className="font-semibold text-[#681d2a]">Crimson Winterberries</div>
            <p className="mt-1 text-[#664b3d]">Harvested each December for garlands across the Square, Café, and Central Station.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            onTriggerEmote('thank_you');
            onClose();
          }}
          className="evermore-btn-forest mt-4 w-full rounded py-2 text-sm font-semibold"
        >
          Take a Quiet Moment
        </button>
      </div>
    );
  }

  if (modal === 'photoBooth') {
    const activeBg = PHOTO_BACKDROPS.find((b) => b.id === backdrop) ?? PHOTO_BACKDROPS[0];
    return (
      <div>
        <h2 className="flex items-center gap-2 font-display text-3xl font-semibold text-[#391c22]">
          <Camera className="h-6 w-6 text-[#681d2a]" /> Photo Atelier Postcard Booth
        </h2>
        <p className="mt-1 text-sm text-[#664b3d]">Saved locally as an in-game keepsake postcard (no external upload).</p>
        <div className="evermore-ornament-rule my-4" />

        <div
          className={`relative overflow-hidden rounded-md border-4 border-[#e8d8be] p-5 text-center shadow-inner transition ${flash ? 'brightness-150' : ''}`}
          style={{ background: activeBg.bg }}
        >
          <div className="text-xs uppercase tracking-[0.2em]" style={{ color: activeBg.accent }}>
            Greetings from Evermore
          </div>
          <div className="mt-2 font-display text-2xl font-semibold text-[#fbf5e9]">
            {appearance.name || 'Traveler'} · {pose}
          </div>
          <div className="mt-1 text-xs italic text-[#efe3cd]">“{caption}”</div>
          <div className="mt-3 text-[10px] text-[#e8dcc4]/80">{activeBg.label}</div>
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <div>
            <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-[#681d2a]">Backdrop</div>
            <div className="flex flex-wrap gap-1.5">
              {PHOTO_BACKDROPS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBackdrop(b.id)}
                  className={`rounded border px-2 py-1 text-[11px] font-medium ${
                    backdrop === b.id ? 'bg-[#681d2a] text-white border-[#a77a45]' : 'bg-[#fbf5e9] border-[#a77a45]/40'
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-[#681d2a]">Pose</div>
            <div className="flex flex-wrap gap-1.5">
              {['Friendly Wave', 'Heart Gesture', 'Happy Cheer', 'Polite Bow'].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPose(p)}
                  className={`rounded border px-2 py-1 text-[11px] font-medium ${
                    pose === p ? 'bg-[#183b32] text-white border-[#a77a45]' : 'bg-[#fbf5e9] border-[#a77a45]/40'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>

        <input
          value={caption}
          onChange={(e) => setCaption(e.target.value.slice(0, 60))}
          className="mt-3 w-full rounded border border-[#a77a45]/45 bg-[#fbf5e9] px-3 py-1.5 text-sm"
          placeholder="Postcard caption…"
        />

        <button
          type="button"
          onClick={() => {
            setFlash(true);
            window.setTimeout(() => setFlash(false), 260);
            const cleanCaption = caption.trim() || 'Merry Christmas from Evermore!';
            const dataUrl = onCaptureSnapshot?.(cleanCaption, pose);
            onTakePhoto({
              id: `photo_${Date.now()}`,
              backdrop,
              pose,
              caption: cleanCaption,
              createdAt: new Date().toLocaleDateString(),
              dataUrl,
            });
          }}
          className="evermore-btn-burgundy mt-3 inline-flex w-full items-center justify-center gap-2 rounded py-2 text-sm font-semibold"
        >
          <Camera className="h-4 w-4" /> Snap Postcard Keepsake
        </button>

        {photos.length > 0 && (
          <div className="mt-4">
            <div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-[#681d2a]">Saved Postcards ({photos.length})</div>
            <div className="grid gap-2 sm:grid-cols-2">
              {photos.slice(0, 4).map((ph) => (
                <div key={ph.id} className="overflow-hidden rounded border border-[#a77a45]/35 bg-[#f7eedf] text-xs">
                  {ph.dataUrl && (
                    <img src={ph.dataUrl} alt={ph.caption} className="h-24 w-full object-cover border-b border-[#a77a45]/25" />
                  )}
                  <div className="px-2.5 py-1.5">
                    <div className="font-semibold text-[#391c22]">{ph.pose}</div>
                    <div className="truncate italic text-[#664b3d]">“{ph.caption}”</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (modal === 'giftShop') {
    const meta = GIFT_SIZE_META[shopSize];
    const canAfford = snowflakes >= meta.cost;
    return (
      <div>
        <h2 className="flex items-center gap-2 font-display text-3xl font-semibold text-[#391c22]">
          <Gift className="h-6 w-6 text-[#681d2a]" /> Evermore Gift Shop Counter
        </h2>
        <p className="mt-1 text-sm text-[#664b3d]">
          Customize your parcel below. Once confirmed, this menu closes so you can watch Greta pick your box off the shelf, wrap it by hand, and hand it across the counter ({snowflakes} SF available).
        </p>
        <div className="evermore-ornament-rule my-4" />

        <div className="space-y-3.5">
          <div>
            <div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-[#681d2a]">1. Box Size</div>
            <div className="grid gap-2 sm:grid-cols-3">
              {(['small', 'medium', 'large'] as GiftSize[]).map((sz) => {
                const m = GIFT_SIZE_META[sz];
                const active = shopSize === sz;
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setShopSize(sz)}
                    className={`rounded-md border p-2.5 text-left transition ${
                      active ? 'border-[#a77a45] bg-[#681d2a] text-[#f7eedf] shadow' : 'border-[#a77a45]/45 bg-[#fbf5e9] text-[#391c22] hover:bg-[#efe3cd]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-base font-semibold capitalize">{sz}</span>
                      <span className="text-xs font-bold tabular-nums">{m.cost} SF</span>
                    </div>
                    <div className={`mt-0.5 text-[11px] leading-snug ${active ? 'text-[#f1e4ce]' : 'text-[#664b3d]'}`}>{m.odds}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-[#681d2a]">2. Wrapping Paper</div>
              <div className="flex flex-wrap gap-1.5">
                {WRAPPING_PAPERS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setShopPaper(p.color)}
                    className={`flex items-center gap-1.5 rounded border px-2 py-1 text-[11px] font-medium ${
                      shopPaper === p.color ? 'border-[#681d2a] bg-[#eadbc0] font-semibold' : 'border-[#a77a45]/35 bg-[#fbf5e9]'
                    }`}
                  >
                    <span className="h-3 w-3 rounded-sm border border-black/20" style={{ backgroundColor: p.color }} />
                    {p.name}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-[#681d2a]">3. Silk Ribbon & Bow</div>
              <div className="flex flex-wrap gap-1.5">
                {RIBBON_COLORS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setShopRibbon(r.color)}
                    className={`flex items-center gap-1.5 rounded border px-2 py-1 text-[11px] font-medium ${
                      shopRibbon === r.color ? 'border-[#183b32] bg-[#eadbc0] font-semibold' : 'border-[#a77a45]/35 bg-[#fbf5e9]'
                    }`}
                  >
                    <span className="h-3 w-3 rounded-full border border-black/20" style={{ backgroundColor: r.color }} />
                    {r.name}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setShopBow((b) => !b)}
                  className={`rounded border px-2.5 py-1 text-[11px] font-semibold ${
                    shopBow ? 'border-[#183b32] bg-[#183b32] text-[#f7eedf]' : 'border-[#a77a45]/40 bg-[#fbf5e9] text-[#391c22]'
                  }`}
                >
                  {shopBow ? 'Bow: Included' : 'Bow: None'}
                </button>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-[#681d2a]">4. Tag Style</div>
              <div className="flex flex-wrap gap-1.5">
                {(['classic', 'holly', 'gold'] as const).map((ts) => (
                  <button
                    key={ts}
                    type="button"
                    onClick={() => setShopTagStyle(ts)}
                    className={`rounded border px-2.5 py-1 text-[11px] font-medium capitalize ${
                      shopTagStyle === ts ? 'border-[#a77a45] bg-[#681d2a] text-white' : 'border-[#a77a45]/40 bg-[#fbf5e9]'
                    }`}
                  >
                    {ts} Tag
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-[#681d2a]">5. Gift Note</div>
              <input
                value={shopMessage}
                onChange={(e) => setShopMessage(e.target.value.slice(0, 64))}
                className="w-full rounded border border-[#a77a45]/45 bg-[#fbf5e9] px-2.5 py-1.5 text-xs"
                placeholder="Write a note for the tag…"
              />
            </div>
          </div>

          <div className="rounded border border-[#a77a45]/45 bg-[#f7eedf] px-3 py-2 text-xs text-[#4b3328]">
            <strong>Order Summary:</strong> <span className="capitalize">{shopSize}</span> Box ({meta.cost} SF) · {shopBow ? 'Silk Bow' : 'No Bow'} · <span className="capitalize">{shopTagStyle}</span> Tag · “{shopMessage.trim() || 'With holiday cheer'}”
          </div>

          <button
            type="button"
            disabled={!canAfford || giftShopBusy || shopSubmitting || !onStartGiftShopOrder}
            onClick={async () => {
              if (!onStartGiftShopOrder) return;
              setShopSubmitting(true);
              try {
                const ok = await onStartGiftShopOrder({
                  size: shopSize,
                  paperColor: shopPaper,
                  ribbonColor: shopRibbon,
                  hasBow: shopBow,
                  tagStyle: shopTagStyle,
                  message: shopMessage.trim() || 'With holiday cheer!',
                });
                if (ok) onClose();
              } finally {
                setShopSubmitting(false);
              }
            }}
            className="evermore-btn-forest w-full rounded-md py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
          >
            {giftShopBusy
              ? 'Greta is wrapping your current parcel…'
              : shopSubmitting
                ? 'Handing order to Greta…'
                : canAfford
                  ? `Confirm & Watch Greta Wrap (${meta.cost} SF)`
                  : `Need ${meta.cost} Snowflakes`}
          </button>
        </div>
      </div>
    );
  }

  if (modal === 'noticeBoard') {
    const doneCount = quests.filter((q) => q.completed).length;
    return (
      <div>
        <h2 className="flex items-center gap-2 font-display text-3xl font-semibold text-[#391c22]">
          <Sparkles className="h-6 w-6 text-[#a77a45]" /> Village Notice Board
        </h2>
        <p className="mt-1 text-sm text-[#664b3d]">
          Community bulletins, seasonal announcements, and live winter quest progress ({doneCount}/{quests.length} completed).
        </p>
        <div className="evermore-ornament-rule my-4" />

        <div className="space-y-2.5">
          <div className="rounded-md border border-[#a77a45]/45 bg-[#fbf5e9] p-3 text-xs text-[#4b3328]">
            <div className="font-display text-base font-semibold text-[#681d2a]">Alpine Express Service Notice</div>
            <p className="mt-0.5">Three heated carriages now run the village loop: <strong>Car 1 Standard</strong>, <strong>Car 2 Scenic Observation</strong>, and <strong>Car 3 Festive Family</strong>. Switch carriages freely while aboard!</p>
          </div>
          <div className="rounded-md border border-[#183b32]/35 bg-[#f7eedf] p-3 text-xs text-[#391c22]">
            <div className="font-display text-base font-semibold text-[#183b32]">Evermore Gift Shop Reopened</div>
            <p className="mt-0.5">Visit Greta on the south edge of the Square to choose box size, paper, ribbon, bow, and tag — and watch your parcel wrapped live on the marble counter.</p>
          </div>
        </div>

        <div className="mt-4">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#681d2a]">Active Winter Tasks</div>
          <div className="grid gap-1.5 sm:grid-cols-2">
            {quests.map((q) => (
              <div
                key={q.id}
                className={`rounded border px-3 py-2 text-xs ${
                  q.completed ? 'border-[#183b32]/40 bg-[#e7efe9] text-[#183b32]' : 'border-[#a77a45]/35 bg-[#fbf5e9] text-[#391c22]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 font-semibold">
                  <span>{q.title}</span>
                  <span>{q.completed ? 'Done' : `+${q.reward} SF`}</span>
                </div>
                <div className="mt-0.5 text-[11px] opacity-85">{q.description}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return null;
};
