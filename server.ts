import crypto from 'node:crypto';
import http from 'node:http';
import path from 'node:path';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { WebSocket, WebSocketServer } from 'ws';

const PORT = Number(process.env.PORT || 3000);
const OWNER_PASSCODE = process.env.OWNER_ADMIN_PASSCODE || 'EVERMORE-OWNER';
const hashCode = (raw: string) => crypto.createHash('sha256').update(raw.trim().toUpperCase()).digest('hex');

// --- Authoritative Server State (In-Memory Persistent Session Store) ---
interface StoredGiftCode {
  id: string;
  codeHash: string;
  codePreview: string;
  type: 'santa' | 'tree';
  recipientName: string;
  giftName: string;
  giftDescription: string;
  giftColor: string;
  ribbonColor: string;
  letterText: string;
  singleUse: boolean;
  redeemed: boolean;
  redeemedAt?: string;
  redeemedBy?: string;
  expiresAt?: string;
  revoked: boolean;
}

interface StoredSubmission {
  id: string;
  senderName: string;
  anonymous: boolean;
  kind: 'letter' | 'wish' | 'gift' | 'keepsake';
  subject: string;
  message: string;
  itemName?: string;
  status: 'unread' | 'accepted' | 'archived';
  createdAt: string;
}

// Seeded example delivery codes (only hashes stored!)
const giftCodes: StoredGiftCode[] = [
  {
    id: 'seed_santa_1',
    codeHash: hashCode('SANTA-2026'),
    codePreview: 'SANTA-••••',
    type: 'santa',
    recipientName: 'Dear Guest',
    giftName: 'Gilded Alpine Music Box',
    giftDescription: 'An heirloom brass music box crafted in the North Wing of Evermore.',
    giftColor: '#7a222f',
    ribbonColor: '#c99d5a',
    letterText: 'Ho ho ho! May your lantern stay bright, your cocoa stay warm, and your heart stay at home in Evermore.',
    singleUse: false,
    redeemed: false,
    revoked: false,
  },
  {
    id: 'seed_tree_1',
    codeHash: hashCode('EVERMORE-TREE'),
    codePreview: 'EVERM-••••',
    type: 'tree',
    recipientName: 'Dear Guest',
    giftName: 'Antique Glass Star Ornament',
    giftDescription: 'A blown-glass heirloom ornament from beneath the Grand Christmas Tree.',
    giftColor: '#183b32',
    ribbonColor: '#e8c47a',
    letterText: 'A quiet keepsake tucked beneath the boughs for your winter collection.',
    singleUse: false,
    redeemed: false,
    revoked: false,
  },
];

// Private owner-only mailbox (NEVER sent via WebSocket or public APIs!)
const ownerSubmissions: StoredSubmission[] = [
  {
    id: 'sub_welcome_1',
    senderName: 'PostmasterPip',
    anonymous: false,
    kind: 'letter',
    subject: 'Welcome to the Secret Post Office',
    message: 'Your private mailbox is sealed with burgundy wax. Only the owner account may open letters and keepsakes placed here.',
    status: 'unread',
    createdAt: new Date().toISOString(),
  },
];

// Simple sliding-window rate limiter for gift code attempts
const codeAttempts = new Map<string, number[]>();
function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const list = (codeAttempts.get(ip) || []).filter((t) => now - t < 60_000);
  codeAttempts.set(ip, list);
  if (list.length >= 10) return true;
  list.push(now);
  return false;
}

// Mystery Gift Machine transparent probabilities across Small, Medium & Large gift boxes
export const MYSTERY_TIERS = {
  small: {
    size: 'small' as const,
    label: 'Small Gift Box',
    costSnowflakes: 3,
    items: [
      { tier: 'Little Surprise', probability: 0.55, name: 'Spiced Pine Candle', description: 'A tiny dipped beeswax candle scented with cedar and clove.', color: '#e6d8be', accent: '#c99d5a' },
      { tier: 'Little Surprise', probability: 0.30, name: 'Velvet Ribbon Bookmark', description: 'Burgundy silk ribbon tipped with an antique brass snowflake.', color: '#681d2a', accent: '#e8c47a' },
      { tier: 'Lovely Gift', probability: 0.15, name: 'Honeycomb Wax Seal', description: 'A crimson stamp embossed with the Evermore crest.', color: '#8f2232', accent: '#d4ad62' },
    ],
  },
  medium: {
    size: 'medium' as const,
    label: 'Medium Gift Box',
    costSnowflakes: 5,
    items: [
      { tier: 'Little Surprise', probability: 0.40, name: 'Evermore Tea Tin', description: 'Cinnamon-orange winter tea packed in embossed brass.', color: '#183b32', accent: '#e8c47a' },
      { tier: 'Lovely Gift', probability: 0.42, name: 'Silver Sleigh Bell', description: 'A sweet ringing bell polished at Toymaker’s Court.', color: '#c8d3e0', accent: '#8fa6bf' },
      { tier: 'Grand Surprise', probability: 0.18, name: 'Knit Alpine Scarf', description: 'Soft burgundy wool scarf woven by village artisans.', color: '#7a1f2d', accent: '#efe3cd' },
    ],
  },
  large: {
    size: 'large' as const,
    label: 'Large Gift Box',
    costSnowflakes: 8,
    items: [
      { tier: 'Lovely Gift', probability: 0.45, name: 'Porcelain Cocoa Set', description: 'Hand-painted winter mug and saucer trimmed in warm gold.', color: '#efe6d5', accent: '#c99d5a' },
      { tier: 'Grand Surprise', probability: 0.35, name: 'Heirloom Snow Globe Pin', description: 'A tiny enamelled lapel pin capturing Evermore under glass.', color: '#183b32', accent: '#e8a64c' },
      { tier: 'Heirloom', probability: 0.20, name: 'Gilded Star Music Box', description: 'A miniature wind-up box that chimes softly in the parlor.', color: '#681d2a', accent: '#f3d185' },
    ],
  },
};

// Owner session tokens
const ownerTokens = new Set<string>();
function verifyOwnerAuth(req: express.Request): boolean {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  return Boolean(token && ownerTokens.has(token));
}

// --- Express App & APIs ---
const app = express();
app.use(express.json({ limit: '128kb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'evermore', time: Date.now() });
});

// Transparent Mystery Gift odds (supports ?size=small|medium|large + full tiers list)
app.get('/api/machines/mystery/odds', (_req, res) => {
  res.json({
    costSnowflakes: MYSTERY_TIERS.small.costSnowflakes,
    items: MYSTERY_TIERS.medium.items.map(({ tier, probability, name }) => ({ tier, probability, name })),
    tiers: Object.values(MYSTERY_TIERS).map((t) => ({
      size: t.size,
      label: t.label,
      costSnowflakes: t.costSnowflakes,
      items: t.items.map(({ tier, probability, name }) => ({ tier, probability, name })),
    })),
  });
});

app.post('/api/machines/mystery', (req, res) => {
  const requested = req.body?.size;
  const sizeKey: 'small' | 'medium' | 'large' =
    requested === 'small' || requested === 'medium' || requested === 'large' ? requested : 'medium';
  const tierConfig = MYSTERY_TIERS[sizeKey];
  const r = Math.random();
  let acc = 0;
  let picked = tierConfig.items[0];
  for (const item of tierConfig.items) {
    acc += item.probability;
    if (r <= acc) {
      picked = item;
      break;
    }
  }
  const wrapColor = sizeKey === 'small' ? '#183b32' : sizeKey === 'large' ? '#681d2a' : '#263850';
  res.json({
    ok: true,
    costSnowflakes: tierConfig.costSnowflakes,
    reward: {
      id: `mystery_${crypto.randomUUID().slice(0, 8)}`,
      name: `${tierConfig.label}`,
      category: 'gift',
      giftSize: sizeKey,
      opened: false,
      tier: picked.tier,
      description: `An unopened ${sizeKey} mystery parcel from the Arcade. Open it in your satchel or give it to a villager!`,
      rewardName: picked.name,
      rewardDescription: picked.description,
      color: wrapColor,
      accent: picked.accent,
      ribbonColor: '#e8c47a',
      acquiredAt: new Date().toISOString(),
    },
  });
});

// Server-authoritative Santa & Tree gift code redemption
app.post('/api/gift/redeem', (req, res) => {
  const ip = req.ip || 'local';
  if (isRateLimited(ip)) {
    return res.status(429).json({ ok: false, message: 'Too many attempts. Please wait a moment before trying again.' });
  }

  const { code, type, playerName } = req.body as { code?: string; type?: 'santa' | 'tree'; playerName?: string };
  if (!code || typeof code !== 'string' || code.trim().length < 4) {
    return res.status(400).json({ ok: false, message: 'Please enter a valid delivery code.' });
  }

  const hashed = hashCode(code);
  const entry = giftCodes.find((g) => g.codeHash === hashed && (!type || g.type === type));

  if (!entry || entry.revoked) {
    return res.status(404).json({ ok: false, message: 'That code could not be matched to a waiting parcel.' });
  }
  if (entry.expiresAt && new Date(entry.expiresAt).getTime() < Date.now()) {
    return res.status(410).json({ ok: false, message: 'This delivery code has expired.' });
  }
  if (entry.singleUse && entry.redeemed) {
    return res.status(409).json({ ok: false, message: 'This delivery code has already been opened.' });
  }

  entry.redeemed = true;
  entry.redeemedAt = new Date().toISOString();
  entry.redeemedBy = typeof playerName === 'string' && playerName.trim() ? playerName.trim().slice(0, 32) : 'Guest';

  return res.json({
    ok: true,
    delivery: {
      id: `gift_${crypto.randomUUID().slice(0, 8)}`,
      type: entry.type,
      recipientName: entry.recipientName,
      giftName: entry.giftName,
      giftDescription: entry.giftDescription,
      giftColor: entry.giftColor,
      ribbonColor: entry.ribbonColor,
      letterText: entry.letterText,
      acquiredAt: entry.redeemedAt,
    },
  });
});

// Member -> Owner private submission (no readback of inbox!)
app.post('/api/post-office/submit', (req, res) => {
  const { senderName, anonymous, kind, subject, message, itemName } = req.body as Partial<StoredSubmission>;
  if (!message || typeof message !== 'string' || message.trim().length < 2) {
    return res.status(400).json({ ok: false, message: 'Please write a short note before sealing your letter.' });
  }
  if (message.length > 1000) {
    return res.status(400).json({ ok: false, message: 'Letters must be 1,000 characters or fewer.' });
  }
  const cleanKind = ['letter', 'wish', 'gift', 'keepsake'].includes(String(kind)) ? (kind as StoredSubmission['kind']) : 'letter';
  const entry: StoredSubmission = {
    id: `sub_${crypto.randomUUID().slice(0, 8)}`,
    senderName: anonymous ? 'A Secret Admirer' : (typeof senderName === 'string' && senderName.trim() ? senderName.trim().slice(0, 32) : 'Village Guest'),
    anonymous: Boolean(anonymous),
    kind: cleanKind,
    subject: typeof subject === 'string' && subject.trim() ? subject.trim().slice(0, 80) : 'Winter Greeting',
    message: message.trim(),
    itemName: typeof itemName === 'string' && itemName.trim() ? itemName.trim().slice(0, 60) : undefined,
    status: 'unread',
    createdAt: new Date().toISOString(),
  };
  ownerSubmissions.unshift(entry);
  return res.json({
    ok: true,
    confirmationId: entry.id,
    message: 'Your parcel has been sealed and placed safely inside the owner’s private mailbox.',
  });
});

// Owner Login
app.post('/api/owner/login', (req, res) => {
  const { passcode } = req.body as { passcode?: string };
  if (typeof passcode !== 'string' || passcode.trim() !== OWNER_PASSCODE) {
    return res.status(401).json({ ok: false, message: 'Incorrect owner passcode.' });
  }
  const token = crypto.randomBytes(24).toString('hex');
  ownerTokens.add(token);
  return res.json({ ok: true, token });
});

// Owner-Only Private Inbox & Gift Code Management
app.get('/api/owner/inbox', (req, res) => {
  if (!verifyOwnerAuth(req)) {
    return res.status(403).json({ ok: false, message: 'Owner authorization required to view private mail.' });
  }
  return res.json({
    ok: true,
    submissions: ownerSubmissions,
    codes: giftCodes.map((g) => ({
      id: g.id,
      codePreview: g.codePreview,
      type: g.type,
      recipientName: g.recipientName,
      giftName: g.giftName,
      redeemed: g.redeemed,
      redeemedAt: g.redeemedAt,
      expiresAt: g.expiresAt,
      revoked: g.revoked,
    })),
  });
});

app.post('/api/owner/inbox/status', (req, res) => {
  if (!verifyOwnerAuth(req)) return res.status(403).json({ ok: false, message: 'Owner authorization required.' });
  const { id, status } = req.body as { id?: string; status?: 'accepted' | 'archived' | 'delete' };
  if (status !== 'accepted' && status !== 'archived' && status !== 'delete') {
    return res.status(400).json({ ok: false, message: 'Invalid status. Use accepted, archived, or delete.' });
  }
  const idx = ownerSubmissions.findIndex((s) => s.id === id);
  if (idx === -1) return res.status(404).json({ ok: false, message: 'Submission not found.' });
  if (status === 'delete') ownerSubmissions.splice(idx, 1);
  else ownerSubmissions[idx].status = status;
  return res.json({ ok: true });
});

app.post('/api/owner/codes', (req, res) => {
  if (!verifyOwnerAuth(req)) return res.status(403).json({ ok: false, message: 'Owner authorization required.' });
  const { code, type, recipientName, giftName, letterText, singleUse } = req.body as {
    code?: string;
    type?: 'santa' | 'tree';
    recipientName?: string;
    giftName?: string;
    letterText?: string;
    singleUse?: boolean;
  };
  if (!code || code.trim().length < 4 || !giftName || !giftName.trim()) {
    return res.status(400).json({ ok: false, message: 'Code (min 4 chars) and gift name are required.' });
  }
  const cleanCode = code.trim().toUpperCase();
  const codeHash = hashCode(cleanCode);
  if (giftCodes.some((g) => g.codeHash === codeHash && !g.revoked)) {
    return res.status(409).json({ ok: false, message: 'An active delivery code with that value already exists.' });
  }
  const created: StoredGiftCode = {
    id: `code_${crypto.randomUUID().slice(0, 8)}`,
    codeHash,
    codePreview: `${cleanCode.slice(0, 4)}-••••`,
    type: type === 'tree' ? 'tree' : 'santa',
    recipientName: recipientName?.trim() || 'Dear Guest',
    giftName: giftName.trim().slice(0, 60),
    giftDescription: 'A specially assigned Evermore delivery.',
    giftColor: type === 'tree' ? '#183b32' : '#681d2a',
    ribbonColor: '#c99d5a',
    letterText: letterText?.trim() || 'With warmest wishes from Evermore.',
    singleUse: singleUse !== false,
    redeemed: false,
    revoked: false,
  };
  giftCodes.unshift(created);
  return res.json({ ok: true, id: created.id, codePreview: created.codePreview });
});

// --- Real WebSocket Multiplayer Rooms (No private data ever enters room state!) ---
interface LiveClient {
  id: string;
  ws: WebSocket;
  room: string;
  publicState: Record<string, unknown>;
}

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });
const rooms = new Map<string, Map<string, LiveClient>>();

const ROOM_CAPACITY = 16;

function broadcastRoom(roomId: string, payload: unknown, exceptId?: string) {
  const room = rooms.get(roomId);
  if (!room) return;
  const serialized = JSON.stringify(payload);
  for (const [id, client] of room.entries()) {
    if (id === exceptId) continue;
    if (client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(serialized);
    }
  }
}

function removeClientFromRoom(client: LiveClient) {
  const room = rooms.get(client.room);
  if (!room) return;
  room.delete(client.id);
  broadcastRoom(client.room, { type: 'player:leave', id: client.id });
  if (room.size === 0) rooms.delete(client.room);
}

wss.on('connection', (ws) => {
  const id = `pl_${crypto.randomUUID().slice(0, 8)}`;
  let current: LiveClient = {
    id,
    ws,
    room: 'village-1',
    publicState: {},
  };

  ws.send(JSON.stringify({ type: 'welcome', id }));

  ws.on('message', (buf) => {
    try {
      const msg = JSON.parse(buf.toString()) as { type: string; room?: string; state?: Record<string, unknown>; text?: string };
      if (msg.type === 'join') {
        removeClientFromRoom(current);
        let targetRoom = typeof msg.room === 'string' && /^[a-z0-9-]{2,28}$/i.test(msg.room) ? msg.room : 'village-1';
        const existing = rooms.get(targetRoom);
        if (existing && existing.size >= ROOM_CAPACITY) {
          targetRoom = `${targetRoom}-overflow`;
        }
        current.room = targetRoom;
        if (!rooms.has(targetRoom)) rooms.set(targetRoom, new Map());
        const roomMap = rooms.get(targetRoom)!;
        roomMap.set(id, current);
        const others = Array.from(roomMap.values())
          .filter((c) => c.id !== id && Object.keys(c.publicState).length > 0)
          .map((c) => ({ id: c.id, ...c.publicState }));
        ws.send(JSON.stringify({ type: 'room:init', room: targetRoom, players: others, count: roomMap.size }));
        return;
      }

      if (msg.type === 'state' && msg.state) {
        // Strictly whitelist public transform/avatar fields — NEVER private mail/codes!
        const s = msg.state;
        const clean = {
          id,
          name: String(s.name || 'Guest').slice(0, 24),
          room: current.room,
          x: Number(s.x) || 0,
          y: Number(s.y) || 0,
          z: Number(s.z) || 0,
          yaw: Number(s.yaw) || 0,
          speed: Number(s.speed) || 0,
          isGrounded: Boolean(s.isGrounded),
          isSeated: Boolean(s.isSeated),
          cameraMode: s.cameraMode === 'FPP' ? 'FPP' : 'TPP',
          heldItemType: s.heldItemType || null,
          heldItemColor: typeof s.heldItemColor === 'string' ? s.heldItemColor : undefined,
          appearance: s.appearance,
          updatedAt: Date.now(),
        };
        current.publicState = clean;
        broadcastRoom(current.room, { type: 'player:update', player: clean }, id);
        return;
      }

      if (msg.type === 'chat' && typeof msg.text === 'string' && msg.text.trim()) {
        const cleanText = msg.text.trim().slice(0, 180);
        const sender = String((current.publicState as { name?: string }).name || 'Guest');
        broadcastRoom(current.room, {
          type: 'chat:message',
          id: crypto.randomUUID().slice(0, 8),
          sender,
          text: cleanText,
          at: Date.now(),
        });
      }
    } catch {
      // Ignore malformed client frames
    }
  });

  ws.on('close', () => {
    removeClientFromRoom(current);
  });
});

// Mount Vite in dev or serve built static files in production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`EVERMORE server running at http://localhost:${PORT}`);
  });
}

startServer();
