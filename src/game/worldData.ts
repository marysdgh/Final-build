import {
  AvatarAppearance,
  BoxCollider,
  BuildingDef,
  CafeMenuItem,
  CameraSettings,
  CanonicalLocation,
  InteractableDef,
  NpcDefinition,
  QuestState,
  RadioChannelId,
  SeatAnchor,
  TrainStation,
  Vec3,
} from './types';

export const VILLAGE_RADIUS = 37;
export const PLAYER_RADIUS = 0.42;
export const PLAYER_HEIGHT = 1.72;
export const EYE_HEIGHT_STANDING = 1.56;
export const EYE_HEIGHT_SEATED = 1.08;

export const DEFAULT_CAMERA_SETTINGS: CameraSettings = {
  preferredMode: 'TPP',
  toggleKey: 'KeyV',
  controllerButton: 11,
  mouseSensitivity: 1.0,
  controllerSensitivity: 1.0,
  mobileSensitivity: 1.0,
  tppDistance: 4.5,
  fov: 65,
  headBobIntensity: 0.65,
  motionIntensity: 0.85,
  smoothing: 0.65,
  invertY: false,
  mobileButtonScale: 1.0,
  mobileButtonOffsetY: 0,
};

export const DEFAULT_AVATAR: AvatarAppearance = {
  name: 'Clara',
  presentation: 'female',
  skinTone: '#e8c4a8',
  faceStyle: 'classic',
  eyeColor: '#2a1d17',
  hairStyle: 'wavy',
  hairColor: '#4c2f21',
  coatColor: '#681d2a',
  trimColor: '#efe6d5',
  scarfColor: '#183b32',
  hatStyle: 'beret',
  hatColor: '#681d2a',
  gloveColor: '#39251f',
  bootColor: '#2a1a15',
};

export const AVATAR_PRESETS = {
  skinTones: ['#f4dac6', '#e8c4a8', '#d4a37d', '#b07b55', '#825537', '#593622'],
  eyeColors: ['#1b1412', '#3f291c', '#2e4e6e', '#2f5945', '#6b5344', '#4d3b66'],
  hairColors: ['#2a1d17', '#4c2f21', '#7d4c2c', '#b68952', '#c8b498', '#7d2f2b'],
  coatColors: ['#681d2a', '#183b32', '#263850', '#4f3529', '#7f382f', '#3d2a3d', '#5d534a'],
  trimColors: ['#efe6d5', '#d9c5a0', '#c9b8a6', '#4a3228', '#2f292b'],
  scarfColors: ['#efe6d5', '#183b32', '#8c2836', '#c99d5a', '#354b62', '#6f2e28'],
  hatColors: ['#681d2a', '#183b32', '#39251f', '#dfd3bf', '#263850', '#1c1d22'],
  gloveColors: ['#39251f', '#681d2a', '#183b32', '#b89b72', '#232833'],
  bootColors: ['#2a1a15', '#4b2f23', '#1c1d22', '#634332', '#522229'],
};

export const CAFE_MENU: CafeMenuItem[] = [
  {
    id: 'peppermint_cocoa',
    name: 'Peppermint Hot Chocolate',
    category: 'drink',
    price: 4,
    description: 'Velvet dark cocoa topped with whipped cream and crushed candy cane.',
    color: '#efe6d5',
    accent: '#8d2232',
    heldType: 'hot_chocolate',
    prepSeconds: 2.8,
  },
  {
    id: 'cinnamon_latte',
    name: 'Spiced Cinnamon Latte',
    category: 'drink',
    price: 4,
    description: 'Warm espresso swirled with steamed milk and Alpine cinnamon.',
    color: '#d9c2a3',
    accent: '#8c532d',
    heldType: 'cinnamon_latte',
    prepSeconds: 2.6,
  },
  {
    id: 'vanilla_latte',
    name: 'Vanilla Bean Latte',
    category: 'drink',
    price: 4,
    description: 'Silky espresso poured gently with Madagascar vanilla foam.',
    color: '#f2e8d6',
    accent: '#b78b56',
    heldType: 'cinnamon_latte',
    prepSeconds: 2.5,
  },
  {
    id: 'snowfall_mocha',
    name: 'Evermore Snowfall Mocha',
    category: 'drink',
    price: 5,
    description: 'Seasonal white chocolate mocha dusted with sparkling vanilla sugar.',
    color: '#f5efe6',
    accent: '#c99d5a',
    heldType: 'hot_chocolate',
    seasonal: true,
    prepSeconds: 3.0,
  },
  {
    id: 'chai_latte',
    name: 'Winter Chai Latte',
    category: 'drink',
    price: 4,
    description: 'Fragrant black tea steeped with cardamom, clove, and frothy milk.',
    color: '#d7b996',
    accent: '#6f3d21',
    heldType: 'cinnamon_latte',
    prepSeconds: 2.6,
  },
  {
    id: 'spiced_cider',
    name: 'Hot Apple Cider',
    category: 'drink',
    price: 3,
    description: 'Steaming orchard cider infused with clove, orange peel, and star anise.',
    color: '#b8642d',
    accent: '#e8a64c',
    heldType: 'cinnamon_latte',
    prepSeconds: 2.3,
  },
  {
    id: 'iced_chocolate',
    name: 'Iced Alpine Chocolate',
    category: 'cold',
    price: 4,
    description: 'Chilled dark cocoa over crystal ice with sweet cream swirl.',
    color: '#6b4230',
    accent: '#dce8f2',
    heldType: 'iced_drink',
    prepSeconds: 2.1,
  },
  {
    id: 'iced_peppermint_coffee',
    name: 'Iced Peppermint Coffee',
    category: 'cold',
    price: 4,
    description: 'Cold-brew roast lifted with crisp winter mint and frosted milk.',
    color: '#89624a',
    accent: '#e8f1f5',
    heldType: 'iced_drink',
    seasonal: true,
    prepSeconds: 2.1,
  },
  {
    id: 'yule_log',
    name: 'Yule Log Slice',
    category: 'dessert',
    price: 5,
    description: 'Rich chocolate sponge rolled with sweet mascarpone and sugar snow.',
    color: '#5a3222',
    accent: '#f1e8d9',
    heldType: 'yule_log',
    prepSeconds: 2.2,
  },
  {
    id: 'gingerbread',
    name: 'Frosted Gingerbread',
    category: 'dessert',
    price: 3,
    description: 'Crisp spiced cookie decorated with hand-piped ivory icing.',
    color: '#9c5a2c',
    accent: '#f7eedf',
    heldType: 'gingerbread',
    prepSeconds: 1.8,
  },
  {
    id: 'cinnamon_roll',
    name: 'Warm Cinnamon Roll',
    category: 'dessert',
    price: 4,
    description: 'Soft brioche spiral glazed with vanilla icing and toasted spice.',
    color: '#c9935a',
    accent: '#fbf6ec',
    heldType: 'pastry',
    prepSeconds: 2.2,
  },
  {
    id: 'strawberry_cake',
    name: 'Winter Strawberry Cake',
    category: 'dessert',
    price: 5,
    description: 'Delicate sponge layered with whipped cream and candied winter berry.',
    color: '#d97a82',
    accent: '#f9f1e6',
    heldType: 'yule_log',
    seasonal: true,
    prepSeconds: 2.4,
  },
];

export const CRAFT_RECIPES = [
  {
    id: 'wooden_train',
    name: 'Painted Wooden Train',
    description: 'A miniature burgundy-and-brass locomotive carved from Alpine cedar.',
    color: '#7a222f',
    accent: '#c99d5a',
  },
  {
    id: 'snow_globe_mini',
    name: 'Pocket Snow Globe',
    description: 'A tiny brass keepsake globe swirling with silver winter flakes.',
    color: '#a77a45',
    accent: '#d9e6f2',
  },
  {
    id: 'plush_bear',
    name: 'Scarf Teddy Bear',
    description: 'Soft caramel plush bear knitted with a forest-green winter scarf.',
    color: '#9e6a42',
    accent: '#183b32',
  },
  {
    id: 'music_box',
    name: 'Starlight Music Box',
    description: 'Walnut keepsake box that chimes a gentle holiday lullaby.',
    color: '#4e2f24',
    accent: '#e8a64c',
  },
];

export const WRAPPING_PAPERS = [
  { id: 'burgundy', name: 'Burgundy Velvet', color: '#681d2a' },
  { id: 'forest', name: 'Alpine Pine', color: '#183b32' },
  { id: 'ivory', name: 'Cream & Ivory', color: '#e9dcc6' },
  { id: 'midnight', name: 'Starlight Blue', color: '#20314b' },
  { id: 'crimson', name: 'Classic Red & Gold', color: '#8c222e' },
];

export const RIBBON_COLORS = [
  { id: 'gold', name: 'Antique Gold', color: '#c99d5a' },
  { id: 'cream', name: 'Silk Cream', color: '#f3ead9' },
  { id: 'crimson', name: 'Holly Crimson', color: '#8e2130' },
  { id: 'emerald', name: 'Forest Silk', color: '#255c4a' },
];

export const GIFT_DECORATIONS = [
  { id: 'bow', name: 'Double Silk Bow', symbol: '🎀' },
  { id: 'holly', name: 'Holly & Berry Sprig', symbol: '🌿' },
  { id: 'bell', name: 'Tiny Brass Bell', symbol: '🔔' },
  { id: 'seal', name: 'Evermore Wax Seal', symbol: '✦' },
];

export const RADIO_CHANNELS: Array<{ id: RadioChannelId; name: string; mood: string; location: string }> = [
  { id: 'jingle_bells', name: 'Jingle Bells (Music Box)', mood: 'Gentle celesta arrangement (1857 public domain)', location: 'Grand Square' },
  { id: 'waltz', name: 'Christmas Square Waltz', mood: 'Celesta & antique music box in D major', location: 'Grand Square' },
  { id: 'hearth_piano', name: 'Hearthside Piano', mood: 'Warm, unhurried evening piano chords', location: 'The Hearth' },
  { id: 'sugarplum_jazz', name: 'Sugarplum Café Jazz', mood: 'Soft brushed winter lounge harmonies', location: 'Sugarplum Café' },
  { id: 'dance_swing', name: 'Evergreen Dance Swing', mood: 'Light cheerful village waltz & swing', location: 'Dance Hall' },
  { id: 'winter_ambient', name: 'Whispering Woods', mood: 'Gentle crystalline chimes & winter air', location: 'Pine Forest' },
];

export const STORY_BOOKS = [
  {
    id: 'bk_founding',
    title: 'Chronicle of the Glass Sky',
    author: 'E. Hawthorne, 1894',
    excerpt: 'When the first frost settled inside the brass ring of Evermore, the clockmaker wound the chime once and promised the lamps would always stay amber after dusk. Travelers say every quiet wish spoken under the Grand Tree drifts gently upward like snow in reverse.',
  },
  {
    id: 'bk_express',
    title: 'Notes from the Alpine Express',
    author: 'Conductor Bramwell',
    excerpt: 'Four whistles echo through the valley each evening: Central Station for cocoa seekers, Frostbell Halt for skaters, Whispering Pines for lantern walkers, and Clocktower Viaduct where you can nearly touch the stars beneath the stone arches.',
  },
  {
    id: 'bk_hearth',
    title: 'Recipes for a Long Winter Night',
    author: 'Mabel of Sugarplum Row',
    excerpt: 'Take two generous spoons of dark shaved chocolate, a warm whisper of cinnamon, and one unhurried hour beside the Hearth. Always share the first sip with a friend returning from the cold.',
  },
];

export const CURIOSITY_ITEMS = [
  { id: 'cur_compass', name: 'North Star Pocket Compass', era: 'c. 1888', note: 'Its brass needle never points north—it gently drifts toward the warmest fireplace in town.' },
  { id: 'cur_bell', name: 'Reindeer Harness Bell', era: 'c. 1902', note: 'Ring it softly on Christmas Eve and you might hear an answering jingle above the clock tower.' },
  { id: 'cur_key', name: 'Tin Music Box Key', era: 'c. 1879', note: 'Stamped with an evergreen crest. Said to wind the miniature lullaby hidden in the square.' },
  { id: 'cur_spyglass', name: 'Velvet Opera Glass', era: 'c. 1896', note: 'Fitted with frosted rim lenses perfect for watching Santa’s sleigh descend past the pines.' },
];

export const SANTA_DIALOGUES = [
  'Ho ho ho! The sleigh landed softly tonight—mind the fresh snow by the pines!',
  'I am gathering the last ribbons from the workshop before climbing back above the clouds.',
  'Have you tasted the Peppermint Hot Chocolate at Sugarplum Café? Simply marvelous!',
  'The Hearth fire feels especially warm when good company gathers around it.',
  'If you carry a secret delivery code, step closer and I will check my velvet ledger!',
];

export const SANTA_LANDING_POS = { x: 6.4, y: 0, z: -9.8 };

export const NPC_DEFINITIONS: NpcDefinition[] = [
  {
    id: 'npc_eleanor',
    name: 'Eleanor',
    role: 'Village Stroller',
    coatColor: '#263850',
    trimColor: '#efe6d5',
    scarfColor: '#8c2836',
    hatStyle: 'beret',
    hatColor: '#681d2a',
    hairColor: '#5c3826',
    skinTone: '#f0ccb0',
    isLongSkirt: true,
    prop: 'gift_box',
    speed: 1.05,
    route: [
      { x: 4.5, y: 0, z: 5.5 },
      { x: 6.8, y: 0, z: 1.0 },
      { x: 5.6, y: 0, z: -4.4 },
      { x: -3.8, y: 0, z: -4.9 },
      { x: -5.8, y: 0, z: 2.2 },
      { x: -3.2, y: 0, z: 6.6 },
    ],
    greetings: [
      'Good evening! The tree looks breathtaking tonight.',
      'I just picked up a wrapped keepsake at the workshop.',
      'Listen—do you hear the sleigh bells in the distance?',
    ],
  },
  {
    id: 'npc_arthur',
    name: 'Arthur',
    role: 'Evening Walker',
    coatColor: '#3d3028',
    trimColor: '#c9b8a0',
    scarfColor: '#183b32',
    hatStyle: 'tophat',
    hatColor: '#1e1b20',
    hairColor: '#3d2a20',
    skinTone: '#e5bc9e',
    prop: 'bag',
    speed: 1.0,
    route: [
      { x: 5.4, y: 0, z: 5.8 },
      { x: 7.7, y: 0, z: 1.2 },
      { x: 6.4, y: 0, z: -3.6 },
      { x: -2.4, y: 0, z: -6.0 },
      { x: -6.6, y: 0, z: 2.8 },
      { x: -2.0, y: 0, z: 7.3 },
    ],
    greetings: [
      'Nothing compares to fresh snow under gaslight.',
      'Eleanor and I are heading to Sugarplum Café soon!',
      'Mind the frost by the gazebo steps.',
    ],
  },
  {
    id: 'npc_mabel',
    name: 'Mabel',
    role: 'Shopper',
    coatColor: '#7f382f',
    trimColor: '#f2eadc',
    scarfColor: '#c99d5a',
    hatStyle: 'earmuffs',
    hatColor: '#dfd3bf',
    hairColor: '#8d5d38',
    skinTone: '#f4dac6',
    isLongSkirt: true,
    prop: 'bag',
    speed: 0.95,
    route: [
      { x: -7.5, y: 0, z: 4.2 },
      { x: -7.2, y: 0, z: 0.2 },
      { x: -7.8, y: 0, z: -3.2 },
      { x: -6.2, y: 0, z: 8.8 },
    ],
    greetings: [
      'The cinnamon rolls at Sugarplum smell heavenly!',
      'Stop by the Lantern Street stalls if you love trinkets.',
      'Warm wishes for the season!',
    ],
  },
  {
    id: 'npc_theodore',
    name: 'Theodore',
    role: 'Bookshop Regular',
    coatColor: '#183b32',
    trimColor: '#d9ccb6',
    scarfColor: '#681d2a',
    hatStyle: 'beanie',
    hatColor: '#263850',
    hairColor: '#c8b498',
    skinTone: '#d9ac8a',
    prop: 'book',
    speed: 0.8,
    pauseAtIndex: 1,
    route: [
      { x: -3.0, y: 0, z: 10.6 },
      { x: 2.2, y: 0, z: 12.2 },
      { x: 3.4, y: 0, z: 10.2 },
      { x: -0.8, y: 0, z: 8.8 },
    ],
    greetings: [
      'A wonderful evening for a short story by the fire.',
      'Have you read the Chronicle of the Glass Sky?',
      'The Alpine Express is right on schedule tonight.',
    ],
  },
  {
    id: 'npc_clara_child',
    name: 'Pip',
    role: 'Young Caroler',
    coatColor: '#681d2a',
    trimColor: '#efe6d5',
    scarfColor: '#c99d5a',
    hatStyle: 'beanie',
    hatColor: '#183b32',
    hairColor: '#4c2f21',
    skinTone: '#f2ccb0',
    prop: 'none',
    speed: 1.35,
    route: [
      { x: -5.2, y: 0, z: -4.2 },
      { x: -5.6, y: 0, z: 1.2 },
      { x: -2.2, y: 0, z: 5.6 },
      { x: 3.4, y: 0, z: 5.4 },
      { x: 6.2, y: 0, z: 0.4 },
      { x: 3.8, y: 0, z: -5.4 },
    ],
    greetings: [
      'Look how high the star reaches!',
      'Did you ring the golden square bell yet?',
      'I hope Santa stops right past the clock tower!',
    ],
  },
  {
    id: 'npc_postmaster',
    name: 'Postmaster Finch',
    role: 'Postman',
    coatColor: '#29394f',
    trimColor: '#c99d5a',
    scarfColor: '#7c2230',
    hatStyle: 'tophat',
    hatColor: '#202b3b',
    hairColor: '#665143',
    skinTone: '#e8c4a8',
    prop: 'gift_box',
    speed: 1.15,
    route: [
      { x: -9.5, y: 0, z: -9.8 },
      { x: -5.5, y: 0, z: -8.0 },
      { x: -1.5, y: 0, z: -9.2 },
      { x: -6.5, y: 0, z: -11.5 },
    ],
    greetings: [
      'Every letter is sealed tight with burgundy wax!',
      'Drop a holiday note at the Secret Post Office anytime.',
      'Running the last evening post before snowfall thickens.',
    ],
  },
  {
    id: 'npc_station_guard',
    name: 'Conductor Bramwell',
    role: 'Stationmaster',
    coatColor: '#422026',
    trimColor: '#d4ad62',
    scarfColor: '#efe6d5',
    hatStyle: 'tophat',
    hatColor: '#1b1d24',
    hairColor: '#b8aa96',
    skinTone: '#e2baa0',
    prop: 'none',
    speed: 0.72,
    route: [
      { x: 21.8, y: 0.65, z: -11.4 },
      { x: 21.8, y: 0.65, z: -6.5 },
    ],
    greetings: [
      'All aboard the Alpine Express when the doors slide open!',
      'Wait for the full stop before stepping off onto the platform.',
      'Best seat for the viaduct view is by the left window!',
    ],
  },
  {
    id: 'npc_beatrice',
    name: 'Beatrice',
    role: 'Pond Skater',
    coatColor: '#3d2a3d',
    trimColor: '#efe6d5',
    scarfColor: '#d8be8f',
    hatStyle: 'beret',
    hatColor: '#dfd3bf',
    hairColor: '#34221d',
    skinTone: '#c9936d',
    isLongSkirt: true,
    prop: 'hot_chocolate',
    speed: 1.55,
    route: [
      { x: 11.2, y: 0, z: 10.6 },
      { x: 15.2, y: 0, z: 13.6 },
      { x: 11.2, y: 0, z: 16.5 },
      { x: 7.4, y: 0, z: 13.6 },
    ],
    greetings: [
      'The ice is mirror-smooth tonight—come skate a loop!',
      'Lean gently into the turns and let the blades glide.',
      'Nothing warms cold hands like cocoa after skating!',
    ],
  },
];

export const WISH_BANK = [
  'May your mornings be unhurried, warm, and lit with quiet joy.',
  'May good company gather closely around every winter table you set.',
  'May small wonders find you on ordinary snowy days.',
  'May the year ahead bring steady peace, kind laughter, and safe journeys home.',
  'May you always notice the warm glow waiting behind the frosted window.',
  'May every dream planted in patience bloom brightly in its season.',
  'May your cup stay warm and your spirit stay gentle all winter long.',
  'May unexpected letters bring glad news and lasting smiles.',
  'May this little world always remind you how bright simple magic can be.',
  'May curiosity guide you down charming lanes you have never walked before.',
];

export const INITIAL_QUESTS: QuestState[] = [
  {
    id: 'q_cafe',
    title: 'A Warm Cup at Sugarplum',
    description: 'Visit Sugarplum Café and order a steaming hot chocolate to carry through the square.',
    completed: false,
    reward: 6,
  },
  {
    id: 'q_perspective',
    title: 'Through Two Eyes',
    description: 'Switch between third-person and first-person perspective (press V or tap the camera button).',
    completed: false,
    reward: 5,
  },
  {
    id: 'q_hearth',
    title: 'Moment by the Fire',
    description: 'Step inside The Hearth and take a seat beside the crackling fireplace.',
    completed: false,
    reward: 6,
  },
  {
    id: 'q_workshop',
    title: 'Wrap a Keepsake',
    description: 'Craft and wrap a handmade gift at Santa’s Workshop.',
    completed: false,
    reward: 8,
  },
  {
    id: 'q_train',
    title: 'Board the Alpine Express',
    description: 'Step aboard the steam train at Central Station to view the village from the carriage window.',
    completed: false,
    reward: 8,
  },
  {
    id: 'q_bells',
    title: 'Hidden Silver Bells',
    description: 'Discover at least 3 golden-silver keepsakes hidden around Evermore.',
    completed: false,
    reward: 10,
  },
];

export const COLLECTIBLES = [
  { id: 'c_bell_square', name: 'Square Chime Bell', x: -3.2, y: 0.7, z: 3.1, color: '#e8c068', note: 'Hung beneath the garland near the Grand Tree.' },
  { id: 'c_postcard_cafe', name: 'Sugarplum Postcard', x: -8.6, y: 0.85, z: 5.8, color: '#f1e8d9', note: 'A hand-painted card depicting Sugarplum Café at dusk.' },
  { id: 'c_ornament_pond', name: 'Frostbell Bauble', x: 16.5, y: 0.65, z: 10.6, color: '#9cc0e6', note: 'A blown-glass ornament gleaming by the frozen pier.' },
  { id: 'c_stamp_post', name: 'Wax Seal Stamp', x: -12.6, y: 0.8, z: -7.8, color: '#8a2332', note: 'An antique brass elf stamp dropped on Post Office Lane.' },
  { id: 'c_overlook_star', name: 'Starlight Compass', x: -22.2, y: 2.85, z: 5.2, color: '#d7aa5e', note: 'Left by travelers watching Santa’s path above the town.' },
  { id: 'c_station_ticket', name: 'Brass Punch Ticket', x: 18.8, y: 1.0, z: -7.8, color: '#c99d5a', note: 'A golden keepsake ticket from the Alpine Express.' },
];

// Frostbell Pond ellipse (skating ice zone)
export const POND_CENTER = { x: 11.2, z: 13.6, rx: 7.4, rz: 5.3 };

// Train loop waypoints around the village — high stone viaduct at the rear (-Z),
// gently curving past Central Station (x~20, z~-11) at ground boarding height,
// around the outer perimeter!
export const TRAIN_WAYPOINTS: Vec3[] = [
  { x: -27.6, y: 3.15, z: -17.0 },
  { x: -16.0, y: 3.45, z: -28.0 },
  { x: 0, y: 3.6, z: -30.5 },
  { x: 16.5, y: 3.25, z: -28.5 },
  { x: 25.4, y: 2.05, z: -19.2 },
  { x: 25.0, y: 0.9, z: -9 }, // Central Station boarding platform
  { x: 25.8, y: 0.9, z: 5.5 },
  { x: 26.2, y: 1.05, z: 19.5 },
  { x: 14.5, y: 1.0, z: 27.5 },
  { x: -3.0, y: 0.95, z: 28.5 },
  { x: -19.5, y: 1.15, z: 23.5 },
  { x: -28.5, y: 1.65, z: 11.5 },
  { x: -29.2, y: 2.45, z: -3.0 },
];

export const TRAIN_STATIONS: TrainStation[] = [
  { id: 'central', name: 'Central Station', t: 0.375, x: 25.0, y: 0.9, z: -8.87, exitX: 22.0, exitY: 0.65, exitZ: -9.0 },
  { id: 'pond', name: 'Frostbell Halt', t: 0.62, x: 9.72, y: 1.0, z: 28.49, exitX: 12.0, exitY: 0.0, exitZ: 22.4 },
  { id: 'pines', name: 'Whispering Pines', t: 0.85, x: -28.37, y: 1.65, z: 11.85, exitX: -23.5, exitY: 0.0, exitZ: 11.0 },
  { id: 'viaduct', name: 'Clocktower Viaduct', t: 0.16, x: -1.17, y: 3.6, z: -30.48, exitX: 0, exitY: 0.0, exitZ: -21.8 },
];

// Designated open snow-play zones where players can scoop realistic snowballs
// (NOT cobblestone square, NOT wooden decks, NOT station platform, NOT frozen pond, NOT indoors!)
export interface SnowCollectionZone {
  id: string;
  name: string;
  x: number;
  z: number;
  radius: number;
}

export const SNOW_COLLECTION_ZONES: SnowCollectionZone[] = [
  { id: 'snowman_garden', name: 'Snowman Garden', x: -3.2, z: 16.5, radius: 5.5 },
  { id: 'south_meadow', name: 'South Snow Meadow', x: -10.5, z: 21.5, radius: 6.2 },
  { id: 'west_pines', name: 'Whispering Pines Clearing', x: -22.5, z: 10.5, radius: 6.0 },
  { id: 'east_bank', name: 'Frostbell East Snowbank', x: 19.5, z: 10.2, radius: 4.6 },
  { id: 'north_drift', name: 'North Lantern Drift', x: 2.5, z: -13.5, radius: 4.2 },
  { id: 'nw_meadow', name: 'Post Office Snowfield', x: -18.5, z: -9.5, radius: 4.8 },
];

export function isInSnowCollectionZone(x: number, z: number): SnowCollectionZone | null {
  for (const zone of SNOW_COLLECTION_ZONES) {
    if (Math.hypot(x - zone.x, z - zone.z) <= zone.radius) return zone;
  }
  return null;
}

export function getNearestSnowZoneName(x: number, z: number): string {
  let best = SNOW_COLLECTION_ZONES[0];
  let bestD = Infinity;
  for (const zone of SNOW_COLLECTION_ZONES) {
    const d = Math.hypot(x - zone.x, z - zone.z);
    if (d < bestD) {
      bestD = d;
      best = zone;
    }
  }
  return best.name;
}

// Per-character voice identities for browser speech synthesis dialogue audio
export interface VoiceProfile {
  pitch: number;
  rate: number;
  preferFemale: boolean;
  style: string;
}

export const NPC_VOICE_PROFILES: Record<string, VoiceProfile> = {
  npc_eleanor: { pitch: 1.08, rate: 0.96, preferFemale: true, style: 'Warm & welcoming' },
  npc_arthur: { pitch: 0.88, rate: 0.94, preferFemale: false, style: 'Gentle & calm' },
  npc_mabel: { pitch: 1.12, rate: 1.02, preferFemale: true, style: 'Bright & friendly' },
  npc_theodore: { pitch: 0.82, rate: 0.88, preferFemale: false, style: 'Elderly & thoughtful' },
  npc_clara_child: { pitch: 1.38, rate: 1.12, preferFemale: true, style: 'Cheerful & energetic' },
  npc_postmaster: { pitch: 0.94, rate: 1.04, preferFemale: false, style: 'Crisp & lively' },
  npc_station_guard: { pitch: 0.78, rate: 0.92, preferFemale: false, style: 'Deep & steady' },
  npc_beatrice: { pitch: 1.16, rate: 1.06, preferFemale: true, style: 'Breezy & joyful' },
  santa: { pitch: 0.72, rate: 0.88, preferFemale: false, style: 'Jolly & warm' },
  mina: { pitch: 1.1, rate: 1.0, preferFemale: true, style: 'Warm café owner' },
  player: { pitch: 1.04, rate: 1.0, preferFemale: true, style: 'Natural player voice' },
};

// Single source of truth for the closed 3D Alpine mountain massif & secondary peaks
// keeping EVERY inner toe strictly outside the railway/viaduct AND every crest inside the glass dome!
export const ALPINE_DOME_RADIUS = 40.9;
export const ALPINE_DOME_CENTER_Y = 6.2;
export const ALPINE_VIADUCT_HALF_WIDTH = 1.39; // slab 1.325 + parapet outer edge 1.39
export const ALPINE_TRAIN_HALF_WIDTH = 1.05;
export const ALPINE_MOUNTAIN_ARC_START = Math.PI * 0.85;
export const ALPINE_MOUNTAIN_ARC_SPAN = Math.PI * 1.3;
export const ALPINE_MOUNTAIN_BASE_Y = -1.6;
export const ALPINE_MOUNTAIN_INNER_MIN_R = 35.6;
export const ALPINE_MOUNTAIN_RIDGE_BASE_R = 37.3;
export const ALPINE_MOUNTAIN_OUTER_BASE_R = 39.2;
export const ALPINE_MOUNTAIN_MAX_CREST_Y = 20.6;

export interface AlpinePeakSpec {
  angle: number;
  r: number;
  tangentialRadius: number;
  radialRadius: number;
  height: number;
  sides: number;
}

export const ALPINE_MOUNTAIN_PEAKS: AlpinePeakSpec[] = [
  { angle: Math.PI * 1.06, r: 37.35, tangentialRadius: 5.2, radialRadius: 1.5, height: 14.5, sides: 7 },
  { angle: Math.PI * 1.24, r: 37.45, tangentialRadius: 6.2, radialRadius: 1.55, height: 19.6, sides: 8 },
  { angle: Math.PI * 1.42, r: 37.4, tangentialRadius: 5.8, radialRadius: 1.55, height: 18.2, sides: 7 },
  { angle: Math.PI * 1.61, r: 37.45, tangentialRadius: 6.0, radialRadius: 1.55, height: 20.4, sides: 8 },
  { angle: Math.PI * 1.79, r: 37.4, tangentialRadius: 5.5, radialRadius: 1.5, height: 17.6, sides: 7 },
  { angle: Math.PI * 1.94, r: 37.25, tangentialRadius: 4.8, radialRadius: 1.4, height: 13.4, sides: 7 },
];

export function domeHorizontalRadiusAtY(y: number): number {
  const dy = y - ALPINE_DOME_CENTER_Y;
  const sq = ALPINE_DOME_RADIUS * ALPINE_DOME_RADIUS - dy * dy;
  return sq > 0 ? Math.sqrt(sq) : 0;
}

export interface PostboxDef {
  id: string;
  label: string;
  x: number;
  z: number;
  yaw: number;
}

// Iconic deep-red Victorian Royal Post cast-iron pillar boxes placed outside main walkways
export const POSTBOX_LOCATIONS: PostboxDef[] = [
  { id: 'pb_post_office', label: 'Post Office Pillar Box', x: -11.55, z: -6.95, yaw: 0.35 },
  { id: 'pb_cafe_corner', label: 'Sugarplum Corner Postbox', x: -7.95, z: 6.85, yaw: 0.95 },
  { id: 'pb_station_square', label: 'Station Forecourt Postbox', x: 19.35, z: -12.85, yaw: -1.1 },
];

// Santa walking path around the Grand Christmas Square
export const SANTA_ROUTE: Vec3[] = [
  { x: 4.5, y: 0, z: 4.5 },
  { x: 0, y: 0, z: 6.2 },
  { x: -4.8, y: 0, z: 4.4 },
  { x: -5.4, y: 0, z: -0.5 },
  { x: -3.2, y: 0, z: -5.1 },
  { x: 2.8, y: 0, z: -4.8 },
  { x: 5.8, y: 0, z: -0.4 },
];

// Primary signature & supporting buildings (matching reference composition)
export const BUILDINGS: BuildingDef[] = [
  // Enterable Signature Locations
  {
    id: 'sugarplum_cafe',
    name: 'Sugarplum Café',
    centerX: -12.8,
    centerZ: 3.0,
    width: 8.6,
    depth: 7.4,
    height: 4.4,
    roofHeight: 3.2,
    rotationY: 0,
    wallColor: '#e8d8c0',
    roofColor: '#363b47',
    trimColor: '#4e2f24',
    style: 'cafe',
    enterable: true,
    interiorId: 'cafe',
    doorSide: 'east',
    awningColor: '#7a222f',
  },
  {
    id: 'the_hearth',
    name: 'The Hearth',
    centerX: -10.8,
    centerZ: 14.5,
    width: 8.2,
    depth: 7.2,
    height: 4.3,
    roofHeight: 3.1,
    rotationY: 0,
    wallColor: '#cbb79f',
    roofColor: '#3a3338',
    trimColor: '#3e261f',
    style: 'hearth',
    enterable: true,
    interiorId: 'hearth',
    doorSide: 'east',
  },
  {
    id: 'secret_post',
    name: 'Secret Post Office',
    centerX: -14.2,
    centerZ: -9.8,
    width: 6.8,
    depth: 6.2,
    height: 4.2,
    roofHeight: 3.0,
    rotationY: 0,
    wallColor: '#a86752',
    roofColor: '#2f3d3b',
    trimColor: '#39251f',
    style: 'post',
    enterable: true,
    interiorId: 'post',
    doorSide: 'east',
  },
  {
    id: 'santas_workshop',
    name: "Santa's Workshop",
    centerX: 1.4,
    centerZ: -16.8,
    width: 8.8,
    depth: 6.8,
    height: 4.6,
    roofHeight: 3.4,
    rotationY: 0,
    wallColor: '#8d3b32',
    roofColor: '#213f36',
    trimColor: '#efe4d0',
    style: 'workshop',
    enterable: true,
    interiorId: 'workshop',
    doorSide: 'south',
  },
  {
    id: 'clock_tower',
    name: 'Evermore Clock Tower',
    centerX: 12.2,
    centerZ: -16.2,
    width: 5.4,
    depth: 5.4,
    height: 15.8,
    roofHeight: 7.6,
    rotationY: 0,
    wallColor: '#cabaa2',
    roofColor: '#2e3440',
    trimColor: '#483126',
    style: 'clocktower',
  },
  {
    id: 'central_station',
    name: 'Central Station',
    centerX: 18.8,
    centerZ: -9.0,
    width: 5.6,
    depth: 8.4,
    height: 4.6,
    roofHeight: 2.8,
    rotationY: 0,
    wallColor: '#9b4a3f',
    roofColor: '#2f3745',
    trimColor: '#e7d9c2',
    style: 'station',
  },
  // Surrounding Victorian Alpine Townhouses for rich skyline & miniature density
  { id: 'house_w1', name: 'Holly Gables', centerX: -20.5, centerZ: -1.8, width: 5.6, depth: 5.6, height: 6.2, roofHeight: 3.6, rotationY: 0.25, wallColor: '#d8cbb5', roofColor: '#363b47', trimColor: '#39251f', style: 'victorian' },
  { id: 'house_w2', name: 'Bramble House', centerX: -20.2, centerZ: -16.5, width: 5.8, depth: 5.4, height: 5.8, roofHeight: 3.5, rotationY: 0.55, wallColor: '#9d745a', roofColor: '#2d3741', trimColor: '#e8dcc7', style: 'timber' },
  { id: 'house_nw1', name: 'Tinsel Bakery', centerX: -9.2, centerZ: -17.5, width: 5.8, depth: 5.4, height: 6.8, roofHeight: 3.9, rotationY: 0.15, wallColor: '#cdb298', roofColor: '#323642', trimColor: '#4a2b20', style: 'shop', awningColor: '#183b32' },
  { id: 'house_sw1', name: 'Velvet Tailor', centerX: -19.2, centerZ: 14.2, width: 5.2, depth: 5.2, height: 5.4, roofHeight: 3.2, rotationY: -0.35, wallColor: '#8d473d', roofColor: '#30343f', trimColor: '#efe6d5', style: 'chalet' },
  { id: 'house_s1', name: 'Pinecone Cottage', centerX: -2.5, centerZ: 21.8, width: 5.2, depth: 4.8, height: 4.2, roofHeight: 2.9, rotationY: 0.1, wallColor: '#c9b59e', roofColor: '#2f3d3b', trimColor: '#39251f', style: 'chalet' },
  { id: 'house_e1', name: 'Lantern Inn', centerX: 19.6, centerZ: 2.8, width: 5.6, depth: 6.0, height: 6.4, roofHeight: 3.7, rotationY: -0.2, wallColor: '#c69a74', roofColor: '#343844', trimColor: '#3e261f', style: 'victorian' },
  { id: 'house_e2', name: 'Caroler Hall', centerX: 19.2, centerZ: 17.5, width: 5.4, depth: 5.2, height: 5.0, roofHeight: 3.1, rotationY: -0.5, wallColor: '#b99b82', roofColor: '#313640', trimColor: '#5c232d', style: 'timber' },
  { id: 'house_ne1', name: 'Nutcracker Shop', centerX: 16.5, centerZ: -20.5, width: 5.2, depth: 5.0, height: 6.1, roofHeight: 3.5, rotationY: -0.35, wallColor: '#7d3f35', roofColor: '#2f3845', trimColor: '#efe5d2', style: 'shop', awningColor: '#681d2a' },
  { id: 'house_n1', name: 'Starlight Chalet', centerX: -14.8, centerZ: -21.2, width: 5.6, depth: 5.0, height: 5.2, roofHeight: 3.4, rotationY: 0.3, wallColor: '#dfcfb7', roofColor: '#3a3438', trimColor: '#482d22', style: 'chalet' },
  { id: 'house_mid_w', name: 'Candleworks', centerX: -8.2, centerZ: -5.2, width: 4.8, depth: 4.6, height: 5.6, roofHeight: 3.2, rotationY: 0.4, wallColor: '#cab59b', roofColor: '#323744', trimColor: '#3a241b', style: 'shop', awningColor: '#681d2a' },
];

/**
 * Single source of truth for village pine tree placements — shared by renderer & colliders.
 */
export function getVillageTreePositions(): Array<[number, number, number]> {
  const treeCoords: Array<[number, number, number]> = [];
  for (let i = 0; i < 74; i++) {
    const angle = (i / 74) * Math.PI * 2 + (i % 3) * 0.07;
    const dist = 25.5 + ((i * 7) % 10);
    const tx = Math.cos(angle) * dist;
    const tz = Math.sin(angle) * dist;
    if (tz > 18.5 && Math.abs(tx) < 10.5) continue;
    if (Math.hypot(tx - 22.5, tz + 9) < 6.8) continue;
    if (Math.hypot(tx - POND_CENTER.x, tz - POND_CENTER.z) < 9.2) continue;
    treeCoords.push([tx, tz, 0.8 + ((i * 13) % 10) * 0.08]);
  }
  const extraTrees: Array<[number, number, number]> = [
    [-23, 2, 1.15], [-25, -4, 1.28], [-26, 9, 1.18], [-24, 14, 1.05], [-16, 20.5, 0.98],
    [-8, 22, 0.92], [4, 21.5, 0.86], [16, 22.5, 1.05], [22, 12.2, 0.95], [8, -22, 1.18],
    [-5, -23, 1.24], [-18, -12, 0.9], [15, -13, 0.88], [-21.5, 22, 1.1], [27, 2, 1.05],
    [-5.8, 19.6, 0.82], [5.8, 19.8, 0.86], [-14.2, 22.5, 1.02],
  ];
  treeCoords.push(...extraTrees);
  return treeCoords;
}

/**
 * Single authoritative physical anchor for the Christmas Radio Parlour pavilion.
 * Shared across the 3D builder (newDestinations.ts), collider, interactable, and canonical arrival.
 */
export const RADIO_PARLOUR_ANCHOR = {
  x: 10.6,
  z: -2.0,
  rotationY: -Math.PI * 0.48,
  arrivalOffset: 2.2,
  interactionRadius: 2.8,
} as const;

const RADIO_ROOM_ARRIVAL_X = Number(
  (RADIO_PARLOUR_ANCHOR.x + Math.sin(RADIO_PARLOUR_ANCHOR.rotationY) * RADIO_PARLOUR_ANCHOR.arrivalOffset).toFixed(2)
);
const RADIO_ROOM_ARRIVAL_Z = Number(
  (RADIO_PARLOUR_ANCHOR.z + Math.cos(RADIO_PARLOUR_ANCHOR.rotationY) * RADIO_PARLOUR_ANCHOR.arrivalOffset).toFixed(2)
);
// Player forward vector is (-sin(yaw), 0, -cos(yaw)); compute yaw facing straight at pavilion center
const RADIO_ROOM_ARRIVAL_YAW = Number(
  Math.atan2(-(RADIO_PARLOUR_ANCHOR.x - RADIO_ROOM_ARRIVAL_X), -(RADIO_PARLOUR_ANCHOR.z - RADIO_ROOM_ARRIVAL_Z)).toFixed(4)
);

/**
 * SINGLE CANONICAL LOCATION REGISTRY — authoritative source of truth for world arrival coordinates,
 * Map Guide pins, destination metadata, fast-travel targets, stations, and future expansions.
 */
export const EVERMORE_LOCATIONS: CanonicalLocation[] = [
  { id: 'square', name: 'Grand Memory Tree', x: 0, z: 7.4, yaw: 0, desc: 'Central square, tree & ornaments', category: 'square', available: true },
  { id: 'cafe', name: 'Sugarplum Café', x: -6.4, z: 3.0, yaw: Math.PI / 2, desc: 'Warm drinks, pastries & window seats', category: 'building', available: true, enterable: true, interiorId: 'cafe' },
  { id: 'hearth', name: 'The Hearth', x: -5.4, z: 14.5, yaw: Math.PI / 2, desc: 'Cozy fireplace lounge & gatherings', category: 'building', available: true, enterable: true, interiorId: 'hearth' },
  { id: 'post', name: 'Evermore Post Office', x: -9.5, z: -9.8, yaw: Math.PI / 2, desc: 'Letters, keepsakes & owner mail', category: 'building', available: true, enterable: true, interiorId: 'post' },
  { id: 'workshop', name: "Santa's Workshop", x: 1.4, z: -12.1, yaw: 0, desc: 'Craft, wrap & ribbon gifts', category: 'building', available: true, enterable: true, interiorId: 'workshop' },
  { id: 'station', name: 'Central Station', x: 21.8, z: -9.0, yaw: -Math.PI / 2, desc: 'Covered platform & Alpine Express', category: 'station', available: true, stationId: 'st_central' },
  { id: 'pond', name: 'Frostbell Pond', x: 4.8, z: 13.4, yaw: -Math.PI / 2, desc: 'Frozen skating pond & pier bench', category: 'nature', available: true },
  { id: 'gift_shop', name: 'Evermore Gift Shop', x: -3.5, z: 8.6, yaw: 1.12, desc: 'Custom wrapped boutique gifts', category: 'building', available: true },
  { id: 'radio_room', name: 'The Radio Room', x: RADIO_ROOM_ARRIVAL_X, z: RADIO_ROOM_ARRIVAL_Z, yaw: RADIO_ROOM_ARRIVAL_YAW, desc: 'Holly Gramophone & seasonal broadcasts', category: 'activity', available: true },
  { id: 'notice', name: 'Notice Board', x: 3.8, z: 9.2, yaw: 0, desc: 'Village quests, bulletins & Pip', category: 'activity', available: true },
  { id: 'dance', name: 'Dance Hall', x: 8.2, z: 7.2, yaw: -1.42, desc: 'Evergreen swing & festive dances', category: 'activity', available: true },
  { id: 'conservatory', name: 'Winter Conservatory', x: -2.2, z: -8.3, yaw: 0, desc: 'Frosted botanical glasshouse', category: 'nature', available: true },
  { id: 'photo', name: 'Photo Atelier', x: 2.4, z: 13.5, yaw: Math.PI, desc: 'Live WebGL postcard snapshots', category: 'activity', available: true },
  { id: 'snowman', name: 'Snowman Garden', x: -3.2, z: 14.1, yaw: Math.PI, desc: 'Build & style a custom snowman', category: 'activity', available: true },
  { id: 'cinema', name: 'Christmas Cinema', x: 5.1, z: -6.4, yaw: -0.52, desc: 'Enterable 3D picture house & shorts', category: 'building', available: true, enterable: true, interiorId: 'cinema_auditorium' },
  { id: 'old_hall', name: 'Old Hall & Wish Wall', x: -5.8, z: -8.8, yaw: 0.48, desc: 'New Year wishes & stone manor', category: 'building', available: true },
];

export interface LandmarkArrival {
  id: string;
  name: string;
  x: number;
  z: number;
  yaw: number;
  desc: string;
}

/**
 * Guaranteed walkable exterior arrival points derived directly from EVERMORE_LOCATIONS.
 */
export const LANDMARK_ARRIVALS: LandmarkArrival[] = EVERMORE_LOCATIONS.map(({ id, name, x, z, yaw, desc }) => ({
  id,
  name,
  x,
  z,
  yaw,
  desc,
}));

// Build collision boxes for enterable interiors (with open doorways!), rotated buildings,
// new destinations, furniture, trees, railway/viaduct, and Cinema Auditorium!
export function buildWorldColliders(): BoxCollider[] {
  const c: BoxCollider[] = [];

  // Central Grand Memory Tree protective stone curb & brass/iron fence (visual railRad = 4.35m, stone curb = 4.40m!)
  // 12 overlapping radial slabs (half 4.25 × 1.12 -> outer corner r = 4.395m) fill the entire circular disk
  // solidly for BOTH players and NPCs with ZERO protruding square corners into the promenade (r >= 4.85m clear!).
  const slabCount = 12;
  for (let fi = 0; fi < slabCount; fi++) {
    c.push({
      id: fi === 0 ? 'tree_trunk' : fi === 1 ? 'tree_trunk_diag' : `tree_fence_${fi}`,
      minX: -4.25,
      maxX: 4.25,
      minY: 0,
      maxY: fi < 2 ? 6.8 : 1.45,
      minZ: -1.12,
      maxZ: 1.12,
      rotationY: (fi * Math.PI) / slabCount,
      solidForPlayer: true,
      solidForCamera: true,
      label: 'Grand Christmas Tree Fence',
    });
  }

  // Frostbell Pond wooden shoreline fence (leaves west pier entry wide open!)
  const pondPostCount = 13;
  for (let i = 0; i < pondPostCount; i++) {
    const a0 = -Math.PI * 0.28 + (i / pondPostCount) * Math.PI * 1.12;
    const a1 = -Math.PI * 0.28 + ((i + 1) / pondPostCount) * Math.PI * 1.12;
    const x0 = POND_CENTER.x + Math.cos(a0) * (POND_CENTER.rx + 0.15);
    const z0 = POND_CENTER.z + Math.sin(a0) * (POND_CENTER.rz + 0.15);
    const x1 = POND_CENTER.x + Math.cos(a1) * (POND_CENTER.rx + 0.15);
    const z1 = POND_CENTER.z + Math.sin(a1) * (POND_CENTER.rz + 0.15);
    const mx = (x0 + x1) * 0.5;
    const mz = (z0 + z1) * 0.5;
    const span = Math.hypot(x1 - x0, z1 - z0);
    c.push({
      id: `pond_fence_${i}`,
      minX: mx - 0.16,
      maxX: mx + 0.16,
      minY: 0,
      maxY: 1.05,
      minZ: mz - span * 0.52,
      maxZ: mz + span * 0.52,
      rotationY: Math.atan2(x1 - x0, z1 - z0),
      solidForPlayer: true,
      solidForCamera: true,
      label: 'Pond Fence',
    });
  }

  // Gazebo / fountain pillar center (right-middle)
  c.push({
    id: 'fountain_center',
    minX: 10.35,
    maxX: 12.05,
    minY: 0,
    maxY: 2.2,
    minZ: 1.35,
    maxZ: 3.05,
    solidForPlayer: true,
    solidForCamera: true,
    label: 'Fountain',
  });

  // Market stalls (oriented to match visual stalls)
  const stalls = [
    { id: 'stall_sw', x: -5.8, z: 7.4, w: 2.8, d: 1.8, ry: 0.36 },
    { id: 'stall_se', x: 5.8, z: 7.2, w: 2.8, d: 1.8, ry: -0.35 },
    { id: 'stall_ne', x: 5.8, z: -5.6, w: 2.8, d: 1.8, ry: 0.55 },
  ];
  for (const s of stalls) {
    c.push({
      id: s.id,
      minX: s.x - s.w / 2,
      maxX: s.x + s.w / 2,
      minY: 0,
      maxY: 2.3,
      minZ: s.z - s.d / 2,
      maxZ: s.z + s.d / 2,
      rotationY: s.ry,
      solidForPlayer: true,
      solidForCamera: true,
      label: 'Market Stall',
    });
  }

  // Wish & Mystery machines
  c.push({
    id: 'wish_machine',
    minX: -6.1,
    maxX: -4.9,
    minY: 0,
    maxY: 2.2,
    minZ: 9.0,
    maxZ: 10.2,
    solidForPlayer: true,
    solidForCamera: true,
    label: 'Wishing Machine',
  });
  c.push({
    id: 'mystery_machine',
    minX: 4.9,
    maxX: 6.1,
    minY: 0,
    maxY: 2.2,
    minZ: 8.7,
    maxZ: 9.9,
    solidForPlayer: true,
    solidForCamera: true,
    label: 'Mystery Gift Machine',
  });

  // ── New Destinations Solid Colliders (previously missing!) ──
  // Evermore Christmas Cinema (6.6, -9.6, rot -0.52)
  c.push({
    id: 'cinema_building',
    minX: 6.6 - 2.65,
    maxX: 6.6 + 2.65,
    minY: 0,
    maxY: 4.6,
    minZ: -9.6 - 1.95,
    maxZ: -9.6 + 1.95,
    rotationY: -0.52,
    solidForPlayer: true,
    solidForCamera: true,
    label: 'Evermore Christmas Cinema',
  });

  // Evermore Old Hall & Wish Wall (-7.2, -11.4, rot 0.48)
  c.push({
    id: 'old_hall_building',
    minX: -7.2 - 2.25,
    maxX: -7.2 + 2.25,
    minY: 0,
    maxY: 4.4,
    minZ: -11.4 - 1.55,
    maxZ: -11.4 + 1.55,
    rotationY: 0.48,
    solidForPlayer: true,
    solidForCamera: true,
    label: 'Evermore Old Hall',
  });

  // Winter Conservatory glasshouse (-2.2, -10.8)
  c.push({
    id: 'conservatory_glasshouse',
    minX: -2.2 - 1.85,
    maxX: -2.2 + 1.85,
    minY: 0,
    maxY: 3.4,
    minZ: -10.8 - 1.45,
    maxZ: -10.8 + 1.45,
    solidForPlayer: true,
    solidForCamera: true,
    label: 'Winter Conservatory',
  });

  // Radio Parlour kiosk anchored to RADIO_PARLOUR_ANCHOR
  c.push({
    id: 'radio_parlour',
    minX: RADIO_PARLOUR_ANCHOR.x - 1.15,
    maxX: RADIO_PARLOUR_ANCHOR.x + 1.15,
    minY: 0,
    maxY: 2.6,
    minZ: RADIO_PARLOUR_ANCHOR.z - 1.15,
    maxZ: RADIO_PARLOUR_ANCHOR.z + 1.15,
    solidForPlayer: true,
    solidForCamera: true,
    label: 'Radio Parlour',
  });

  // Dance Hall DJ console & 4 corner pavilion posts (10.8, 6.8)
  c.push({
    id: 'dance_console',
    minX: 10.8 - 0.85,
    maxX: 10.8 + 0.85,
    minY: 0,
    maxY: 1.4,
    minZ: 5.0 - 0.45,
    maxZ: 5.0 + 0.45,
    solidForPlayer: true,
    solidForCamera: false,
    label: 'Dance Console',
  });
  for (const [px, pz] of [[8.8, 4.8], [12.8, 4.8], [8.8, 8.8], [12.8, 8.8]]) {
    c.push({
      id: `dance_post_${px}_${pz}`,
      minX: px - 0.22,
      maxX: px + 0.22,
      minY: 0,
      maxY: 3.2,
      minZ: pz - 0.22,
      maxZ: pz + 0.22,
      solidForPlayer: true,
      solidForCamera: true,
      label: 'Pavilion Post',
    });
  }

  // Photo Atelier backdrop wall (2.4, 15.6)
  c.push({
    id: 'photo_atelier',
    minX: 2.4 - 1.45,
    maxX: 2.4 + 1.45,
    minY: 0,
    maxY: 2.8,
    minZ: 15.6 - 0.65,
    maxZ: 15.6 + 0.65,
    solidForPlayer: true,
    solidForCamera: true,
    label: 'Photo Atelier',
  });

  // Notice Board (3.8, 7.2)
  c.push({
    id: 'notice_board',
    minX: 3.8 - 0.95,
    maxX: 3.8 + 0.95,
    minY: 0,
    maxY: 2.4,
    minZ: 7.2 - 0.35,
    maxZ: 7.2 + 0.35,
    solidForPlayer: true,
    solidForCamera: true,
    label: 'Notice Board',
  });

  // Snowman Garden pedestal (-3.2, 16.5)
  c.push({
    id: 'snowman_garden',
    minX: -3.2 - 0.78,
    maxX: -3.2 + 0.78,
    minY: 0,
    maxY: 2.2,
    minZ: 16.5 - 0.78,
    maxZ: 16.5 + 0.78,
    solidForPlayer: true,
    solidForCamera: true,
    label: 'Snowman',
  });

  // Helper for hollow enterable buildings with solid walls, ceiling, and wide doorway
  const addHollowBuilding = (b: BuildingDef) => {
    const t = 0.42; // wall thickness
    const hw = b.width / 2;
    const hd = b.depth / 2;
    const doorHalf = 1.05; // generous 2.1m doorway for comfortable FPP & TPP entry
    const h = b.height;
    const x0 = b.centerX - hw;
    const x1 = b.centerX + hw;
    const z0 = b.centerZ - hd;
    const z1 = b.centerZ + hd;

    const pushWall = (suffix: string, minX: number, maxX: number, minZ: number, maxZ: number, maxY = h) => {
      c.push({ id: `${b.id}_${suffix}`, minX, maxX, minY: 0, maxY, minZ, maxZ, solidForPlayer: true, solidForCamera: true });
    };

    if (b.doorSide !== 'west') pushWall('w', x0, x0 + t, z0, z1);
    else {
      pushWall('w1', x0, x0 + t, z0, b.centerZ - doorHalf);
      pushWall('w2', x0, x0 + t, b.centerZ + doorHalf, z1);
      c.push({ id: `${b.id}_w_lintel`, minX: x0, maxX: x0 + t, minY: 2.75, maxY: h, minZ: b.centerZ - doorHalf, maxZ: b.centerZ + doorHalf, solidForPlayer: false, solidForCamera: true });
      c.push({ id: `${b.id}_door_col`, minX: x0, maxX: x0 + t, minY: 0, maxY: 2.75, minZ: b.centerZ - doorHalf, maxZ: b.centerZ + doorHalf, solidForPlayer: true, solidForCamera: true, isDoor: true, doorId: b.id, label: `${b.name} Door` });
    }

    if (b.doorSide !== 'east') pushWall('e', x1 - t, x1, z0, z1);
    else {
      pushWall('e1', x1 - t, x1, z0, b.centerZ - doorHalf);
      pushWall('e2', x1 - t, x1, b.centerZ + doorHalf, z1);
      c.push({ id: `${b.id}_e_lintel`, minX: x1 - t, maxX: x1, minY: 2.75, maxY: h, minZ: b.centerZ - doorHalf, maxZ: b.centerZ + doorHalf, solidForPlayer: false, solidForCamera: true });
      c.push({ id: `${b.id}_door_col`, minX: x1 - t, maxX: x1, minY: 0, maxY: 2.75, minZ: b.centerZ - doorHalf, maxZ: b.centerZ + doorHalf, solidForPlayer: true, solidForCamera: true, isDoor: true, doorId: b.id, label: `${b.name} Door` });
    }

    if (b.doorSide !== 'north') pushWall('n', x0, x1, z0, z0 + t);
    else {
      pushWall('n1', x0, b.centerX - doorHalf, z0, z0 + t);
      pushWall('n2', b.centerX + doorHalf, x1, z0, z0 + t);
      c.push({ id: `${b.id}_n_lintel`, minX: b.centerX - doorHalf, maxX: b.centerX + doorHalf, minY: 2.75, maxY: h, minZ: z0, maxZ: z0 + t, solidForPlayer: false, solidForCamera: true });
      c.push({ id: `${b.id}_door_col`, minX: b.centerX - doorHalf, maxX: b.centerX + doorHalf, minY: 0, maxY: 2.75, minZ: z0, maxZ: z0 + t, solidForPlayer: true, solidForCamera: true, isDoor: true, doorId: b.id, label: `${b.name} Door` });
    }

    if (b.doorSide !== 'south') pushWall('s', x0, x1, z1 - t, z1);
    else {
      pushWall('s1', x0, b.centerX - doorHalf, z1 - t, z1);
      pushWall('s2', b.centerX + doorHalf, x1, z1 - t, z1);
      c.push({ id: `${b.id}_s_lintel`, minX: b.centerX - doorHalf, maxX: b.centerX + doorHalf, minY: 2.75, maxY: h, minZ: z1 - t, maxZ: z1, solidForPlayer: false, solidForCamera: true });
      c.push({ id: `${b.id}_door_col`, minX: b.centerX - doorHalf, maxX: b.centerX + doorHalf, minY: 0, maxY: 2.75, minZ: z1 - t, maxZ: z1, solidForPlayer: true, solidForCamera: true, isDoor: true, doorId: b.id, label: `${b.name} Door` });
    }

    // Ceiling collider prevents camera clipping upward through roof
    c.push({
      id: `${b.id}_ceiling`,
      minX: x0,
      maxX: x1,
      minY: h - 0.15,
      maxY: h + 0.6,
      minZ: z0,
      maxZ: z1,
      solidForPlayer: false,
      solidForCamera: true,
    });
  };

  for (const b of BUILDINGS) {
    if (b.enterable) {
      addHollowBuilding(b);
    } else {
      const hw = b.width / 2;
      const hd = b.depth / 2;
      c.push({
        id: b.id,
        minX: b.centerX - hw,
        maxX: b.centerX + hw,
        minY: 0,
        maxY: b.height + b.roofHeight * 0.4,
        minZ: b.centerZ - hd,
        maxZ: b.centerZ + hd,
        rotationY: b.rotationY,
        solidForPlayer: true,
        solidForCamera: true,
        label: b.name,
      });
    }
  }

  // Interior furniture & strict fireplace collision!
  // Sugarplum Café counter (west side inside)
  c.push({
    id: 'cafe_counter',
    minX: -16.4,
    maxX: -14.8,
    minY: 0,
    maxY: 1.05,
    minZ: 0.4,
    maxZ: 5.4,
    solidForPlayer: true,
    solidForCamera: true,
    label: 'Café Counter',
  });
  // Café tables (tight circular-fit boxes around radius 0.58m tables at -10.8, 1.2 / 4.8)
  c.push({
    id: 'cafe_table_1',
    minX: -11.35,
    maxX: -10.25,
    minY: 0,
    maxY: 0.78,
    minZ: 0.65,
    maxZ: 1.75,
    solidForPlayer: true,
    solidForCamera: false,
  });
  c.push({
    id: 'cafe_table_2',
    minX: -11.35,
    maxX: -10.25,
    minY: 0,
    maxY: 0.78,
    minZ: 4.25,
    maxZ: 5.35,
    solidForPlayer: true,
    solidForCamera: false,
  });

  // The Hearth Fireplace (STRICT solid exclusion so player & camera never enter fire!)
  c.push({
    id: 'hearth_fireplace',
    minX: -12.6,
    maxX: -9.0,
    minY: 0,
    maxY: 3.4,
    minZ: 16.5,
    maxZ: 18.0,
    solidForPlayer: true,
    solidForCamera: true,
    isFireplace: true,
    label: 'Fireplace',
  });
  // Hearth sofas & coffee table
  c.push({
    id: 'hearth_sofa_n',
    minX: -11.85,
    maxX: -9.75,
    minY: 0,
    maxY: 0.9,
    minZ: 12.95,
    maxZ: 13.85,
    solidForPlayer: true,
    solidForCamera: false,
    label: 'Sofa',
  });
  c.push({
    id: 'hearth_sofa_w',
    minX: -13.15,
    maxX: -12.3,
    minY: 0,
    maxY: 0.9,
    minZ: 13.35,
    maxZ: 15.15,
    solidForPlayer: true,
    solidForCamera: false,
    label: 'Side Sofa',
  });
  c.push({
    id: 'hearth_table',
    minX: -11.45,
    maxX: -10.15,
    minY: 0,
    maxY: 0.55,
    minZ: 14.35,
    maxZ: 15.15,
    solidForPlayer: true,
    solidForCamera: false,
  });

  // Secret Post Office desk
  c.push({
    id: 'post_desk',
    minX: -17.0,
    maxX: -15.2,
    minY: 0,
    maxY: 1.0,
    minZ: -11.8,
    maxZ: -7.8,
    solidForPlayer: true,
    solidForCamera: true,
  });

  // Santa's Workshop workbench
  c.push({
    id: 'workshop_bench',
    minX: -1.6,
    maxX: 4.4,
    minY: 0,
    maxY: 0.95,
    minZ: -19.5,
    maxZ: -17.9,
    solidForPlayer: true,
    solidForCamera: true,
  });

  // Village pine tree trunk colliders (single source of truth matching visual InstancedMesh!)
  getVillageTreePositions().forEach(([tx, tz, s], idx) => {
    const r = 0.34 + s * 0.16;
    c.push({
      id: `pine_${idx}`,
      minX: tx - r,
      maxX: tx + r,
      minY: 0,
      maxY: 4.2 * s,
      minZ: tz - r,
      maxZ: tz + r,
      solidForPlayer: true,
      solidForCamera: true,
      label: 'Pine Tree',
    });
  });

  // Railway tracks, sleepers, embankments & viaduct restricted corridor — dense oriented segments
  // along the exact closed Catmull-Rom loop so players can NEVER step or jump onto rails/sleepers.
  const catmull = (p0: number, p1: number, p2: number, p3: number, t: number) => {
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      0.5 *
      (2 * p1 +
        (-p0 + p2) * t +
        (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
        (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
    );
  };
  const wpCount = TRAIN_WAYPOINTS.length;
  const subPerSeg = 6;
  const totalSamples = wpCount * subPerSeg;
  const sampledTrack: Vec3[] = [];
  for (let i = 0; i < totalSamples; i++) {
    const u = i / subPerSeg;
    const seg = Math.floor(u) % wpCount;
    const f = u - Math.floor(u);
    const p0 = TRAIN_WAYPOINTS[(seg - 1 + wpCount) % wpCount];
    const p1 = TRAIN_WAYPOINTS[seg];
    const p2 = TRAIN_WAYPOINTS[(seg + 1) % wpCount];
    const p3 = TRAIN_WAYPOINTS[(seg + 2) % wpCount];
    sampledTrack.push({
      x: catmull(p0.x, p1.x, p2.x, p3.x, f),
      y: catmull(p0.y, p1.y, p2.y, p3.y, f),
      z: catmull(p0.z, p1.z, p2.z, p3.z, f),
    });
  }
  for (let i = 0; i < totalSamples; i++) {
    const a = sampledTrack[i];
    const b = sampledTrack[(i + 1) % totalSamples];
    const mx = (a.x + b.x) * 0.5;
    const mz = (a.z + b.z) * 0.5;
    const my = (a.y + b.y) * 0.5;
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const segLen = Math.hypot(dx, dz);
    const rotY = Math.atan2(dx, dz);
    // Keep Central Station passenger platform strictly walkable up to x = 23.4 while blocking rails at x >= 23.6
    const halfWidth = mx > 22.8 && mz > -14.2 && mz < -3.6 ? 1.38 : 1.72;
    const halfLen = segLen * 0.58 + 0.12;
    c.push({
      id: `track_${i}`,
      minX: mx - halfWidth,
      maxX: mx + halfWidth,
      minY: 0,
      maxY: Math.max(3.6, my + 1.8),
      minZ: mz - halfLen,
      maxZ: mz + halfLen,
      rotationY: rotY,
      solidForPlayer: true,
      solidForCamera: false,
      label: my > 2.8 ? 'Railway Viaduct' : 'Railway Track',
    });
  }

  // Iconic Victorian Royal Post cylindrical pillar box colliders
  for (const pb of POSTBOX_LOCATIONS) {
    c.push({
      id: `col_${pb.id}`,
      minX: pb.x - 0.42,
      maxX: pb.x + 0.42,
      minY: 0,
      maxY: 1.9,
      minZ: pb.z - 0.42,
      maxZ: pb.z + 0.42,
      solidForPlayer: true,
      solidForCamera: true,
      label: pb.label,
    });
  }

  // ── 3D Cinema Auditorium interior walls, screen stage & SOLID seat rows around (120, 0, 0) ──
  // Seat colliders reach maxY = 2.85 so players can walk the aisle and sit via interaction, NEVER stand on cushions!
  const CX = 120;
  c.push(
    { id: 'cin_w', minX: CX - 6.7, maxX: CX - 6.3, minY: 0, maxY: 6.2, minZ: -9.7, maxZ: 9.7, solidForPlayer: true, solidForCamera: true },
    { id: 'cin_e', minX: CX + 6.3, maxX: CX + 6.7, minY: 0, maxY: 6.2, minZ: -9.7, maxZ: 9.7, solidForPlayer: true, solidForCamera: true },
    { id: 'cin_stage', minX: CX - 6.5, maxX: CX + 6.5, minY: 0, maxY: 6.2, minZ: -9.7, maxZ: -7.1, solidForPlayer: true, solidForCamera: true },
    { id: 'cin_back', minX: CX - 6.5, maxX: CX + 6.5, minY: 0, maxY: 6.2, minZ: 9.3, maxZ: 9.7, solidForPlayer: true, solidForCamera: true },
    { id: 'cin_row1_l', minX: CX - 3.95, maxX: CX - 1.4, minY: 0, maxY: 2.85, minZ: -1.15, maxZ: -0.05, solidForPlayer: true, solidForCamera: false, label: 'Cinema Seats' },
    { id: 'cin_row1_r', minX: CX + 1.4, maxX: CX + 3.95, minY: 0, maxY: 2.85, minZ: -1.15, maxZ: -0.05, solidForPlayer: true, solidForCamera: false, label: 'Cinema Seats' },
    { id: 'cin_row2_l', minX: CX - 3.95, maxX: CX - 1.4, minY: 0, maxY: 2.85, minZ: 1.95, maxZ: 3.05, solidForPlayer: true, solidForCamera: false, label: 'Cinema Seats' },
    { id: 'cin_row2_r', minX: CX + 1.4, maxX: CX + 3.95, minY: 0, maxY: 2.85, minZ: 1.95, maxZ: 3.05, solidForPlayer: true, solidForCamera: false, label: 'Cinema Seats' },
  );

  return c;
}

export const SEAT_ANCHORS: SeatAnchor[] = [
  {
    id: 'hearth_sofa_west',
    label: 'Sofa by the Fire',
    location: 'The Hearth',
    x: -12.15,
    y: 0.0,
    z: 14.1,
    yaw: Math.PI * 0.78,
    eyeYOffset: 0,
    interiorId: 'hearth',
  },
  {
    id: 'hearth_sofa_center',
    label: 'Fireside Armchair',
    location: 'The Hearth',
    x: -10.8,
    y: 0.0,
    z: 13.85,
    yaw: Math.PI, // face south toward fireplace at z=17
    eyeYOffset: 0,
    interiorId: 'hearth',
  },
  {
    id: 'cafe_window_1',
    label: 'Café Window Seat',
    location: 'Sugarplum Café',
    x: -11.58,
    y: 0.0,
    z: 1.2,
    yaw: -Math.PI * 0.5, // seated ON burgundy bistro chair, facing EAST toward table & snow window!
    eyeYOffset: 0,
    interiorId: 'cafe',
  },
  {
    id: 'cafe_window_2',
    label: 'Café Corner Table',
    location: 'Sugarplum Café',
    x: -11.58,
    y: 0.0,
    z: 4.8,
    yaw: -Math.PI * 0.5, // seated ON burgundy bistro chair, facing EAST toward table & snow window!
    eyeYOffset: 0,
    interiorId: 'cafe',
  },
  {
    id: 'cafe_side_1',
    label: 'Café Side Chair',
    location: 'Sugarplum Café',
    x: -10.8,
    y: 0.0,
    z: 0.42,
    yaw: Math.PI, // seated ON green bistro chair, facing SOUTH toward table 1!
    eyeYOffset: 0,
    interiorId: 'cafe',
  },
  {
    id: 'cafe_side_2',
    label: 'Café Corner Chair',
    location: 'Sugarplum Café',
    x: -10.8,
    y: 0.0,
    z: 5.58,
    yaw: 0, // seated ON green bistro chair, facing NORTH toward table 2!
    eyeYOffset: 0,
    interiorId: 'cafe',
  },
  {
    id: 'square_bench_west',
    label: 'Square Bench',
    location: 'Grand Square',
    x: -4.2,
    y: 0.0,
    z: 3.4,
    yaw: -Math.PI * 0.35,
    eyeYOffset: 0,
  },
  {
    id: 'pond_pier_bench',
    label: 'Frostbell Pier Bench',
    location: 'Frostbell Pond',
    x: 4.4,
    y: 0.0,
    z: 13.4,
    yaw: -Math.PI * 0.5,
    eyeYOffset: 0,
  },
  // Central Station sheltered platform benches — wait facing the live train tracks!
  { id: 'station_bench_1', label: 'Station Bench (North)', location: 'Central Station', x: 21.65, y: 0.72, z: -11.5, yaw: -Math.PI / 2, eyeYOffset: 0.05 },
  { id: 'station_bench_2', label: 'Station Bench (South)', location: 'Central Station', x: 21.65, y: 0.72, z: -6.55, yaw: -Math.PI / 2, eyeYOffset: 0.05 },
  // 3D Cinema Auditorium velvet seats — ALL facing -Z (yaw=0) directly at the glowing movie screen!
  { id: 'cinema_A1', label: 'Row A · Seat 1', location: 'Cinema Auditorium', x: 116.7, y: 0.0, z: -0.6, yaw: 0, eyeYOffset: 0.08, interiorId: 'cinema_auditorium' },
  { id: 'cinema_A2', label: 'Row A · Seat 2', location: 'Cinema Auditorium', x: 118.1, y: 0.0, z: -0.6, yaw: 0, eyeYOffset: 0.08, interiorId: 'cinema_auditorium' },
  { id: 'cinema_A3', label: 'Row A · Seat 3', location: 'Cinema Auditorium', x: 121.9, y: 0.0, z: -0.6, yaw: 0, eyeYOffset: 0.08, interiorId: 'cinema_auditorium' },
  { id: 'cinema_A4', label: 'Row A · Seat 4', location: 'Cinema Auditorium', x: 123.3, y: 0.0, z: -0.6, yaw: 0, eyeYOffset: 0.08, interiorId: 'cinema_auditorium' },
  { id: 'cinema_B1', label: 'Row B · Seat 1', location: 'Cinema Auditorium', x: 116.7, y: 0.24, z: 2.5, yaw: 0, eyeYOffset: 0.14, interiorId: 'cinema_auditorium' },
  { id: 'cinema_B2', label: 'Row B · Seat 2', location: 'Cinema Auditorium', x: 118.1, y: 0.24, z: 2.5, yaw: 0, eyeYOffset: 0.14, interiorId: 'cinema_auditorium' },
  { id: 'cinema_B3', label: 'Row B · Seat 3', location: 'Cinema Auditorium', x: 121.9, y: 0.24, z: 2.5, yaw: 0, eyeYOffset: 0.14, interiorId: 'cinema_auditorium' },
  { id: 'cinema_B4', label: 'Row B · Seat 4', location: 'Cinema Auditorium', x: 123.3, y: 0.24, z: 2.5, yaw: 0, eyeYOffset: 0.14, interiorId: 'cinema_auditorium' },
];

export function buildInteractables(): InteractableDef[] {
  const list: InteractableDef[] = [
    {
      id: 'i_cafe_counter',
      kind: 'cafe_counter',
      label: 'Sugarplum Café Counter',
      promptAction: 'Order drink or pastry',
      x: -14.2,
      y: 1.0,
      z: 3.0,
      radius: 2.6,
      interiorId: 'cafe',
    },
    {
      id: 'i_post_office',
      kind: 'post_office',
      label: 'Secret Post Office Desk',
      promptAction: 'Send letter or check inbox',
      x: -14.6,
      y: 1.0,
      z: -9.8,
      radius: 2.5,
      interiorId: 'post',
    },
    {
      id: 'i_workshop_bench',
      kind: 'workshop_bench',
      label: 'Gift Wrapping Workbench',
      promptAction: 'Craft & wrap a gift',
      x: 1.4,
      y: 1.0,
      z: -16.9,
      radius: 2.8,
      interiorId: 'workshop',
    },
    {
      id: 'i_christmas_tree',
      kind: 'christmas_tree',
      label: 'Grand Memory Tree',
      promptAction: 'View ornaments, add memory, or open gift',
      x: 0,
      y: 1.1,
      z: 2.6,
      radius: 3.6,
    },
    {
      id: 'i_wish_machine',
      kind: 'wish_machine',
      label: 'Antique Wishing Machine',
      promptAction: 'Draw a New Year wish (2 Snowflakes)',
      x: -5.5,
      y: 1.2,
      z: 9.6,
      radius: 2.5,
    },
    {
      id: 'i_mystery_machine',
      kind: 'mystery_machine',
      label: 'Mystery Gift Machine',
      promptAction: 'Turn brass crank (4 Snowflakes)',
      x: 5.5,
      y: 1.2,
      z: 9.3,
      radius: 2.5,
    },
    {
      id: 'i_hearth_radio',
      kind: 'radio',
      label: 'Holly Gramophone Radio',
      promptAction: 'Tune holiday melody',
      x: -13.6,
      y: 1.0,
      z: 12.2,
      radius: 2.1,
      interiorId: 'hearth',
    },
    {
      id: 'i_train_board',
      kind: 'train_board',
      label: 'Alpine Express Platform',
      promptAction: 'View timetable & board train',
      x: 22.0,
      y: 1.0,
      z: -9.0,
      radius: 4.5,
      stationId: 'central',
    },
    {
      id: 'i_train_pond',
      kind: 'train_board',
      label: 'Frostbell Halt Platform',
      promptAction: 'View timetable & board train',
      x: 12.0,
      y: 1.0,
      z: 22.4,
      radius: 4.5,
      stationId: 'pond',
    },
    {
      id: 'i_train_pines',
      kind: 'train_board',
      label: 'Whispering Pines Halt',
      promptAction: 'View timetable & board train',
      x: -23.5,
      y: 1.0,
      z: 11.0,
      radius: 4.5,
      stationId: 'pines',
    },
    {
      id: 'i_hearth_fireplace',
      kind: 'fireplace',
      label: 'The Hearth Fireplace',
      promptAction: 'Light or bank the fire',
      x: -10.8,
      y: 1.0,
      z: 15.8,
      radius: 2.6,
      interiorId: 'hearth',
    },
    {
      id: 'i_tree_lights',
      kind: 'tree_lights',
      label: 'Grand Tree Brass Switch',
      promptAction: 'Toggle tree lights',
      x: 2.3,
      y: 1.0,
      z: 2.0,
      radius: 2.4,
    },
    {
      id: 'i_square_bell',
      kind: 'square_bell',
      label: 'Evermore Square Bell',
      promptAction: 'Ring holiday bell',
      x: 11.2,
      y: 1.2,
      z: 4.2,
      radius: 2.6,
    },
    {
      id: 'i_book_stand',
      kind: 'book_stand',
      label: 'Old Bookshop Reading Stand',
      promptAction: 'Read village stories',
      x: -5.8,
      y: 1.0,
      z: 6.1,
      radius: 2.3,
    },
    {
      id: 'i_curiosity_stand',
      kind: 'curiosity_stand',
      label: 'Curiosity Trinket Stall',
      promptAction: 'Inspect winter curiosities',
      x: 5.8,
      y: 1.0,
      z: 5.9,
      radius: 2.3,
    },
    {
      id: 'i_bakery_stall',
      kind: 'bakery_stall',
      label: 'Tinsel Bakery Stall',
      promptAction: 'Order fresh seasonal pastry',
      x: 5.8,
      y: 1.0,
      z: -4.2,
      radius: 2.4,
    },
    {
      id: 'i_hearth_room',
      kind: 'hearth_room',
      label: 'Shared Hearth Gathering',
      promptAction: 'Join shared fireplace room',
      x: -8.6,
      y: 1.0,
      z: 14.5,
      radius: 2.2,
    },
  ];

  for (const s of SEAT_ANCHORS) {
    list.push({
      id: `i_seat_${s.id}`,
      kind: 'seat',
      label: s.label,
      promptAction: 'Sit down',
      x: s.x,
      y: s.y + 0.6,
      z: s.z,
      radius: 1.85,
      seatId: s.id,
      interiorId: s.interiorId,
    });
  }

  // Physical hinged doors on all enterable buildings (reachable from BOTH exterior & interior)
  for (const b of BUILDINGS) {
    if (!b.enterable || !b.doorSide) continue;
    const dx = b.doorSide === 'east' ? b.width / 2 - 0.1 : b.doorSide === 'west' ? -b.width / 2 + 0.1 : 0;
    const dz = b.doorSide === 'south' ? b.depth / 2 - 0.1 : b.doorSide === 'north' ? -b.depth / 2 + 0.1 : 0;
    list.push({
      id: `i_door_${b.id}`,
      kind: 'door',
      label: `${b.name} Door`,
      promptAction: 'Close Door',
      x: b.centerX + dx,
      y: 1.2,
      z: b.centerZ + dz,
      radius: 2.25,
      doorId: b.id,
    });
  }

  // Table placement spots in Sugarplum Café & The Hearth
  list.push(
    {
      id: 'i_table_cafe_1',
      kind: 'table_place',
      label: 'Café Window Table',
      promptAction: 'Place / pick up item',
      x: -10.8,
      y: 0.85,
      z: 1.2,
      radius: 1.9,
      tableId: 'cafe_table_1',
      interiorId: 'cafe',
    },
    {
      id: 'i_table_cafe_2',
      kind: 'table_place',
      label: 'Café Corner Table',
      promptAction: 'Place / pick up item',
      x: -10.8,
      y: 0.85,
      z: 4.8,
      radius: 1.9,
      tableId: 'cafe_table_2',
      interiorId: 'cafe',
    },
    {
      id: 'i_table_hearth',
      kind: 'table_place',
      label: 'Hearth Coffee Table',
      promptAction: 'Place / pick up item',
      x: -10.8,
      y: 0.52,
      z: 14.75,
      radius: 2.0,
      tableId: 'hearth_table',
      interiorId: 'hearth',
    }
  );

  // New 1000/1000 Magical Destinations & Activity Spots
  list.push(
    {
      id: 'i_snowman_garden',
      kind: 'snowman_spot',
      label: 'Snowman-Making Garden',
      promptAction: 'Build & dress snowman',
      x: -3.2,
      y: 0.8,
      z: 16.5,
      radius: 2.9,
    },
    {
      id: 'i_radio_parlour',
      kind: 'radio',
      label: 'Christmas Radio Parlour',
      promptAction: 'Tune vintage radio & vinyls',
      x: RADIO_PARLOUR_ANCHOR.x,
      y: 1.0,
      z: RADIO_PARLOUR_ANCHOR.z,
      radius: RADIO_PARLOUR_ANCHOR.interactionRadius,
    },
    {
      id: 'i_dance_hall',
      kind: 'dance_console',
      label: 'Evergreen Dance Hall',
      promptAction: 'Dance & choose music',
      x: 10.8,
      y: 1.0,
      z: 6.8,
      radius: 3.0,
    },
    {
      id: 'i_conservatory',
      kind: 'conservatory_spot',
      label: 'Winter Conservatory',
      promptAction: 'Rest among winter botanicals',
      x: -2.2,
      y: 1.0,
      z: -10.8,
      radius: 2.7,
    },
    {
      id: 'i_photo_booth',
      kind: 'photo_booth',
      label: 'Photo Atelier Booth',
      promptAction: 'Take keepsake postcard',
      x: 2.4,
      y: 1.0,
      z: 15.6,
      radius: 2.4,
    },
    {
      id: 'i_gift_shop',
      kind: 'gift_shop',
      label: 'Evermore Gift Stall',
      promptAction: 'Browse & wrap presents',
      x: -5.8,
      y: 1.1,
      z: 7.4,
      radius: 2.6,
    },
    {
      id: 'i_notice_board',
      kind: 'notice_board',
      label: 'Village Notice Board',
      promptAction: 'Read announcements & quests',
      x: 3.8,
      y: 1.1,
      z: 7.2,
      radius: 2.5,
    },
    {
      id: 'i_cinema',
      kind: 'cinema',
      label: 'Evermore Christmas Cinema',
      promptAction: 'Enter picture house & watch short film',
      x: 6.6,
      y: 1.2,
      z: -9.6,
      radius: 3.4,
    },
    {
      id: 'i_wish_wall',
      kind: 'wish_wall',
      label: 'Evermore Old Hall & Wish Wall',
      promptAction: 'Read & pin a New Year wish',
      x: -7.2,
      y: 1.2,
      z: -11.4,
      radius: 3.2,
    },
    {
      id: 'i_pet_barnaby',
      kind: 'pet',
      label: 'Barnaby (Village Spaniel)',
      promptAction: 'Pet friendly dog',
      x: 2.8,
      y: 0.6,
      z: 4.4,
      radius: 2.4,
      npcId: 'barnaby',
    },
    {
      id: 'i_pet_mittens',
      kind: 'pet',
      label: 'Mittens (Hearth Tabby)',
      promptAction: 'Pet sleepy cat',
      x: -5.3,
      y: 0.5,
      z: 12.6,
      radius: 2.3,
      npcId: 'mittens',
    },
    {
      id: 'i_pet_tilly',
      kind: 'pet',
      label: 'Tilly (Café Cream Cat)',
      promptAction: 'Pet cozy cat',
      x: -7.1,
      y: 0.5,
      z: 4.9,
      radius: 2.3,
      npcId: 'tilly',
    },
    {
      id: 'i_pet_snowdrop',
      kind: 'pet',
      label: 'Snowdrop (Square Cat)',
      promptAction: 'Pet fluffy white cat',
      x: 1.9,
      y: 0.5,
      z: 7.2,
      radius: 2.4,
      npcId: 'snowdrop',
    },
    ...POSTBOX_LOCATIONS.map((pb) => ({
      id: `i_${pb.id}`,
      kind: 'postbox' as const,
      label: pb.label,
      promptAction: 'Open personal mail & gifts',
      x: pb.x,
      y: 1.05,
      z: pb.z,
      radius: 2.2,
    })),
    // Cinema Auditorium interior seat & exit interactables
    { id: 'i_cinema_exit', kind: 'cinema', label: 'Cinema Exit Door', promptAction: 'Return to Evermore Square', x: 120, y: 1.2, z: 8.6, radius: 2.4, interiorId: 'cinema_auditorium' },
    ...['cinema_A1', 'cinema_A2', 'cinema_A3', 'cinema_A4', 'cinema_B1', 'cinema_B2', 'cinema_B3', 'cinema_B4'].map((sid) => {
      const s = SEAT_ANCHORS.find((a) => a.id === sid)!;
      return { id: `i_seat_${sid}`, kind: 'seat' as const, label: s.label, promptAction: 'Sit to watch short film', x: s.x, y: s.y + 0.6, z: s.z, radius: 1.85, seatId: sid, interiorId: 'cinema_auditorium' };
    }),
  );

  for (const col of COLLECTIBLES) {
    list.push({
      id: `i_${col.id}`,
      kind: 'collectible',
      label: col.name,
      promptAction: 'Collect keepsake',
      x: col.x,
      y: col.y,
      z: col.z,
      radius: 2.0,
      collectibleId: col.id,
    });
  }

  return list;
}

export function getZoneNameAt(x: number, z: number): string {
  if (x >= 100 && x <= 140 && z >= -20 && z <= 20) return 'Cinema Auditorium';
  // Check interiors first
  for (const b of BUILDINGS) {
    if (!b.enterable) continue;
    if (
      Math.abs(x - b.centerX) <= b.width / 2 - 0.1 &&
      Math.abs(z - b.centerZ) <= b.depth / 2 - 0.1
    ) {
      return b.name;
    }
  }
  const dxPond = (x - POND_CENTER.x) / POND_CENTER.rx;
  const dzPond = (z - POND_CENTER.z) / POND_CENTER.rz;
  if (dxPond * dxPond + dzPond * dzPond <= 1.15) return 'Frostbell Pond';
  if (Math.hypot(x - 6.6, z + 9.6) < 4.2) return 'Evermore Christmas Cinema';
  if (Math.hypot(x + 7.2, z + 11.4) < 3.8) return 'Evermore Old Hall';
  if (Math.hypot(x - 11.2, z - 2.2) < 4.5) return 'Fountain Gazebo';
  if (Math.hypot(x - 20.5, z + 9.0) < 6.8) return 'Central Station';
  if (x < -19 && z > 1 && z < 11) return 'Starlight Overlook';
  if (x < -18) return 'Whispering Pines';
  if (z < -12 && x > -5 && x < 17) return "Toymaker's Court";
  if (x < -9 && z < -4) return 'Post Office Lane';
  if (x < -7 && z >= -2 && z <= 9) return 'Sugarplum Row';
  return 'Grand Christmas Square';
}

export function isPointInBuildingInterior(x: number, z: number): string | null {
  if (x >= 100 && x <= 140 && z >= -20 && z <= 20) return 'cinema_auditorium';
  for (const b of BUILDINGS) {
    if (!b.enterable) continue;
    if (
      Math.abs(x - b.centerX) <= b.width / 2 - 0.2 &&
      Math.abs(z - b.centerZ) <= b.depth / 2 - 0.2
    ) {
      return b.interiorId ?? b.id;
    }
  }
  return null;
}

export function getTrainSchedule(simT: number, speedPerSec: number): Array<{ station: TrainStation; etaSeconds: number; isCurrent: boolean }> {
  return TRAIN_STATIONS.map((station) => {
    let diff = station.t - simT;
    if (diff < 0) diff += 1;
    const isCurrent = diff < 0.025 || diff > 0.975;
    const etaSeconds = isCurrent ? 0 : Math.round(diff / Math.max(speedPerSec, 0.005));
    return { station, etaSeconds, isCurrent };
  }).sort((a, b) => a.etaSeconds - b.etaSeconds);
}
