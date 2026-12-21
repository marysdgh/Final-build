# Christmas Evermore — Changelog

## 2026-12-21 — Master Implementation Prompt (P0 Repairs & Part II Extensions)

### Fixed & Rebuilt (P0)
- **Santa's Sleigh & 6 Sculpted Reindeer (`MP-SLEIGH-001`):** Replaced box sleigh and 4 boxy pairs in `src/game/builders/villageBuilder.ts` with a curved extruded crimson-and-gold Victorian sleigh, curled brass runners, velvet seat, glowing carriage lantern, gift sack/presents, seated Santa, and **6 sculpted articulated reindeer (3 pairs)** with rounded torsos, necks, heads, snouts, ears, branching antlers, brass jingle-bell collars, **Rudolph's glowing ruby nose**, visible crimson/gold harness traces & reins, and animated gallop gait (`updateSleighGait`).
- **Canonical Location Registry & One-Click Map Guide (`MP-MAP-001`):** Unified all 16 destinations in `EVERMORE_LOCATIONS` (`src/game/worldData.ts`, including `radio_room` *The Radio Room* and *Grand Memory Tree*) with `LANDMARK_ARRIVALS` derived from it. Rebuilt `GameModals.tsx` Map Guide for **single-click pin/legend teleport**, hover preview card with category badge, and a **live moving Alpine Express marker** driven by `hud.trainX`/`hud.trainZ`/`hud.trainYaw`.
- **Smooth Third-Person Camera (`MP-CAM-001`):** Added pivot follow damping (snaps on teleports `>5m`), asymmetric spring-arm obstruction damping (fast pull-in, gentle ease-out), and automatic indoor zoom pull-in (`isIndoors` passed from `EvermoreEngine.ts` without mutating user settings).
- **Arc-Length Parameterized & Articulated Train (`MP-TRAIN-001`):** Upgraded `getTrainSplinePosition` (`src/game/physics.ts`) with a WeakMap-cached 240-sample arc-length LUT and exported `getTrainArcLength`. Mounted all 3 passenger carriages directly on `root` so each tracks curved rails independently (`trainT - offsetMeters / totalTrainArcLen`), with `carriageGroups` yaw used when riding inside.
- **Physical Central Station & Live Arrival Board (`MP-STATION-001`):** Wired `StationPlatformHandle.updateBoard` (`512×340` `CanvasTexture`) from `interiorDressing.ts` through `villageBuilder.ts` to real `getTrainSchedule` + `trainDoorsOpen` state in `EvermoreEngine.ts`, plus added sittable `station_bench_1/2` to `SEAT_ANCHORS`.
- **Simplified Top HUD & Consolidated Settings (`MP-HUD-001`):** Streamlined desktop top bar from 12 buttons to **6** (`FPP/TPP`, `Map`, `Emotes`, `Wardrobe`, `Menu`, `Settings`) and mobile/tablet to **3** (`FPP/TPP`, `Map`, `Menu`). Consolidated World Atmosphere (**Day/Night**, **Snowfall: Clear / Gentle / Heavy / Blizzard**, **Wind & Winter Ambience**) and Audio (**Mute All**, **Music ON/OFF**, **SFX ON/OFF**, **Radio Channel** selector, volume sliders) in Settings while keeping every feature in the unified Menu drawer.
- **Blizzard Snowfall Mode (`MP-BLIZZ-001`):** Added `'blizzard'` weather level with stronger wind bias, swirl, particle size, and opacity across engine, Settings, and Drawer.

### Added (Part II Extensions — Reusing Existing Systems)
- **Grand Memory Tree (`MP-TREE-001`):** Extended the existing `treeGift` modal with an **Ornaments** tab persisted under `localStorage` (`evermore.memory.ornaments.v1`, `public`/`private` visibility toggle, duplicate guard, 12-ornament cap) alongside preserved server-verified gift code redemption.
- **Post Office Honest Privacy Copy (`MP-POST-001`):** Added recipient input and dynamic copy (`"A little secret, just between us. Whatever you leave here is meant for {recipient}'s eyes only."`) with honest note disclosing `POST-003` local/single-owner limits.

### Verification Status
- `AUTOMATED-TESTED`: `vite build` passed, `tsc --noEmit` passed (0 errors), `npx tsx --test src/game/logic.test.ts` **34/34 passed** (4 new Master Prompt regression tests).
- `VISUALLY-VERIFIED` / Touch-Device Recording (`QA-001`): **BLOCKED** — Playwright/Chromium and physical touch device unavailable in this container.
- `POST-003` (cross-player private inbox delivery): **BLOCKED** — requires persistent DB and multi-account authentication.

---

## 2026-12-21 — V5 Critical Gameplay Repair & Cross-Device Completion

### Fixed
- **Forward Social Animations & Santa Arms (`V5-ANIM-001`):** Flipped backward `-X` arm rotations to forward `+X` (`-Z` facing) for `handshake`, `hug`, `wave`, `goodbye`, `thank_you`, `heart`, `clap`, `cheer`, `point`, `come_here`, `map`, and Santa's wave/carry poses (`avatarBuilder.ts`, `EvermoreEngine.ts`). Added gentle collision-safe stepping toward nearby NPCs on `handshake` / `hug`.
- **Global Collision Hardening (`V5-PHYS-001`):** Added rotated `OBB` collision (`rotationY`), swept sub-stepping, colliders for new destinations, Hearth sofas, pine trunks (`getVillageTreePositions`), railway/viaduct segments (keeping Central Station platform open), and dynamic moving-train pushback (`pushOutOfMovingTrain`).
- **Map Entrance Routing (`V5-MAP-001`):** Unified `LANDMARK_ARRIVALS` (15 guaranteed walkable exterior entrances facing each front door) across `GameModals.tsx`, `App.tsx` Welcome quick-stops, and `resolveSafeArrival` in `EvermoreEngine.ts`.
- **Café Seating & Safe Stand-Up (`V5-SEAT-001`):** Aligned `cafe_window_1/2` to actual bistro chairs facing East (`yaw: -Math.PI/2`), added `cafe_side_1/2`, and fixed `standUp()` to step cleanly backward behind the chair with collision resolution.
- **3-Stage Food & Drink Consumption (`V5-CONSUME-001`):** Locked `takeSip()` against overlapping presses, implemented live `3 → 2 → 1 → 0` liquid-level drop / bite shrinking & crumbs in both FPP & TPP, added TPP arm-to-mouth lift, and surfaced `Sip 1/3` / `Bite 1/3` HUD badge.

### Added & Upgraded
- **Real Enterable 3D Cinema Auditorium (`V5-CIN-001`):** Built isolated 3D auditorium at `(120, 0, 0)` mounted outside `globeShakePivot`, featuring 8 velvet seats facing a glowing `CanvasTexture` screen looping 3 original 12-second animated shorts (*"Pip's Warm Window"*, *"The Midnight Parcel"*, *"Lanterns of New Year"*), dimming sconces, projector beam, EXIT door, and compact playback control bar (`Play/Pause`, `Replay`, `Next`, `Exit`).
- **Prominent Cats & Anatomical Dog (`V5-PET-001`):** Added prominent **Snowdrop** in Grand Square, moved **Mittens** & **Tilly** into open well-lit spots with blinking eyes/whiskers, and rebuilt **Barnaby** (golden English spaniel) with rounded muzzle, floppy ears, chest/haunches, and 4 articulated diagonal-trotting legs.
- **English Castle-Inspired Exteriors (`V5-CASTLE-001`):** Added corner stone turrets, conical slate spires, battlements, finials, arched stone entries, Juliette balconies, and tall chimneys to `the_hearth`, `secret_post`, `house_e1`, and `house_nw1`.
- **Cross-Device Feature Parity (`V5-UI-001`):** Replaced cramped mobile icon wrap with a clean desktop labeled bar (`lg:flex`) and mobile/tablet quick pills + expandable **Full Feature Menu Drawer** (`>=44px` touch targets for every feature) and responsive `90dvh` modals.

### Verification Status
- `AUTOMATED-TESTED`: `vite build` passed, `tsc --noEmit` passed (0 errors), `npx tsx --test src/game/logic.test.ts` **30/30 passed** (4 new V5 regression tests).
- `VISUALLY-VERIFIED` / Touch-Device Recording (`QA-001`): **BLOCKED** — Playwright/Chromium and physical touch device unavailable in this container.
- `POST-003` (cross-player private inbox delivery): **BLOCKED** — requires persistent DB and multi-account authentication.

---

## 2026-12-21 — V4 Expansion & Rebuild Directive

### Fixed
- **Mobile Movement Joystick (`V4-MOB-001`):** Rewrote `src/components/MobileControls.tsx` with `touch-none` (`touch-action: none`) on both joystick and camera-look surfaces, `pointer-events-none` on thumb knob/ticks, `DEAD_ZONE = 0.12`, unit-circle analog diagonal normalization, `Run`-toggle preservation mid-drag, window `pointerup`/`pointercancel`/`blur`/`resize`/`orientationchange` + `onLostPointerCapture` stuck-state safety resets, safe-area insets, and frosted parchment-gold styling.
- **Avatar Hat Clipping (`V4-HAT-001`):** Refitted `beret`, `beanie`, `earmuffs`, and `tophat` in `src/game/builders/avatarBuilder.ts` above the scalp crown (`beretTop` at `y=0.228`, `beanieRim` at `y=0.158`, `topBrim` at `y=0.195`) and changed `earBand.rotation.y = Math.PI / 2` to `earBand.rotation.z = 0` so earmuffs arch cleanly left-to-right instead of across the face.

### Added & Upgraded
- **Gentle Instrumental *Jingle Bells* & Independent Toggles (`V4-AUD-001`):** Set default radio channel to `'jingle_bells'` in `src/game/audio.ts` and `src/App.tsx` with a warm F-major procedural arrangement (felt piano, celesta shimmer, sustained strings, whispered sleigh bells — Pierpont 1857, Public Domain). Added independent **Music ON/OFF** and **Winter Ambience ON/OFF** toggles in HUD, Settings, and Radio modal, zone-aware acoustic ambience, distant winter chimes, and Cinema audio priority (`setCinemaActive`).
- **Smooth Day / Night Toggle (`V4-DAY-001`):** Added synchronized smooth `nightBlend` transitions across sky, fog, hemi/sun/moon/rim/glow lights, stars, street lamps & pools, building windows, cinema marquee, and Old Hall lanterns (`EvermoreEngine.ts`, `villageBuilder.ts`, `newDestinations.ts`, HUD Sun/Moon button, Settings Day/Night buttons).
- **Pettable Dogs & Cats (`V4-PET-001`):** Added roaming English village spaniel **Barnaby** (`2.8, 4.4`) and cozy café cat **Tilly** (`-8.0, 4.6`) alongside **Mittens** and **Pip**, complete with `triggerPetReaction`, `playPetReaction`, and face-to-pet petting interactions.
- **Evermore Christmas Cinema (`V4-CIN-001`):** Built the Old English Picture House exterior (`6.6, -9.6`, marquee & twinkling bulbs) and `CinemaModal` (`src/components/CinemaModal.tsx`) with foyer film selection, concessions pairing, velvet seat selection (`A1–C3`), and 3 original copyright-free HTML5 Canvas animated shorts (*"Pip's Warm Window"*, *"The Midnight Parcel"*, *"Lanterns of New Year"*) with Play/Pause, Replay, Mute, progress bar, and village music pause during screening.
- **Evermore Old Hall & New Year Wish Wall (`V4-HALL-001`):** Added stone manor pavilion with corner slate turret (`-7.2, -11.4`), pinned notes, brass lanterns, and private `localStorage`-persisted `WishWallModal` (`evermore.newyear.wishes.v1`).
- **Map Landmarks:** Added `Christmas Cinema` and `Old Hall & Wish Wall` to `MAP_LANDMARKS` in `src/components/GameModals.tsx`.

### Verification Status
- `AUTOMATED-TESTED`: `vite build` passed, `tsc --noEmit` passed (0 errors), `npx tsx --test src/game/logic.test.ts` **26/26 passed** (5 new V4 regression tests).
- `VISUALLY-VERIFIED` / Touch-Device Recording (`QA-001`): **BLOCKED** — Playwright/Chromium and physical touch device unavailable in this container.
- `POST-003` (cross-player private inbox delivery): **BLOCKED** — requires persistent DB and multi-account authentication.

---

## 2026-12-21 — V3 Rebuild Master Prompt Execution

### Root Causes Fixed
- **Hair Covering Avatar Face (`V3-HAIR-001`):** Replaced the wrapping `hairCap` polar angle (`0.65π`) and full cylinders in `src/game/builders/avatarBuilder.ts` with a crown-only cap (`0..0.44π`), rear scalp dome (`+Z` half), above-brow parted bangs, and open back-only hair shells using synced `hairBackMat` (`DoubleSide`).
- **One-Sided Social Interactions (`V3-SOC-001`):** Updated `triggerEmote()` and `giveGiftToNearestNpc()` in `src/game/EvermoreEngine.ts` so **both** the player and nearest villager rotate face-to-face and perform synchronized reciprocal emotes (`handshake`, `hug`, `bow`, `cheer`, `wave`, `thank_you`).
- **Clipped Tree Star & Prominent Idle Hands (`V3-CAM-001`):** Raised launch camera pitch in `src/game/cameraLogic.ts` (`FPP: -0.01`, `TPP: -0.02`) and tucked idle FPP hands lower so the Grand Christmas Tree star and village skyline open cleanly at spawn.
- **Blown-Out Window Wash & Identical Snowmen (`V3-ARCH-001`):** Softened front window glow sprites and gave the 3 square snowmen distinct scale, scarf colors/tails, coal buttons, and hats (`tophat`, `beanie`, `bucket`).

### Upgraded & Added
- **Illustrated Evermore Village Guide Map (`V3-MAP-001`):** Redesigned the SVG map modal in `src/components/GameModals.tsx` with radial parchment framing, Whispering Woods pine clusters, Frostbell Pond hatching, the real `TRAIN_WAYPOINTS` railway loop, rotated `BUILDINGS` footprints, numbered pins (1–12), live player arrow, compass rose, clickable dashed route line, `1× / 1.5×` zoom, and direct `Visit` button.
- **Distinct English Village Architecture & Landmark Central Station (`V3-ARCH-001`):** Added distinct `victorian` bay windows, `timber` Tudor beams, `chalet` balconies/shutters, `shop` hanging blade signs, and an elevated `CENTRAL STATION` landmark with brick clock pediment, dual-sided illuminated clock face, fascia sign, cast-iron canopy, and arched entrance transom (`src/game/builders/villageBuilder.ts`).
- **Living Village Animals (`V3-LIFE-001`):** Added **Pip** the red-breasted English robin perched on the Notice Board snowy roof (head-tilts & periodic hop) and **Mittens** the ginger tabby cat curled on a burgundy velvet cushion with milk saucer beside The Hearth east window (gentle breathing & sleepy tail sway) in `src/game/builders/newDestinations.ts`.
- **First-Time Welcome Invitation (`V3-UX-001`):** Added a compact, non-blocking, dismissible Victorian welcome invitation card in `src/App.tsx` (persisted under `evermore.welcomed.v1`) with 4 quick stops and crisp control badges.

### Verification Status
- `AUTOMATED-TESTED`: `vite build` passed, `tsc --noEmit` passed (0 errors), `npx tsx --test src/game/logic.test.ts` **21/21 passed** (5 new V3 regression tests).
- `VISUALLY-VERIFIED` (`QA-001`): **BLOCKED** — Playwright/Chromium is unavailable in this container (`NO_BROWSER_BIN` / `PW_MISSING`).
- `POST-003` (cross-player private inbox delivery): **BLOCKED** — requires persistent DB and multi-account authentication.

---

## 2026-12-20 — Master Prompt v2 (Sections 26–31)

### Fixed & Upgraded
- **Strict Snow Globe vs. Stationary Parlor Separation (`GLOBE-004`):** Separated `parlorGroup` (tabletop, contact shadow, glowing windows, bokeh) from `globe.root` in `src/game/builders/globeBuilder.ts`. `EvermoreEngine.ts` mounts `parlorGroup` directly on `this.scene` and rocks only `globeShakePivot` (glass dome, pedestal, interior village, snow).
- **Physical Handheld Evermore Village Guide (`MAP-001`):** Replaced sparse map texture with a 1024×768 Victorian cartographic guide plotting all 12 real destinations (`src/game/textures.ts`). Built thick folded scroll mesh with brass dowel rods (`src/game/builders/avatarBuilder.ts`), raised in **both FPP and TPP** when opening the Map modal, and expanded `MAP_LANDMARKS` in `src/components/GameModals.tsx` to all 12 destinations.
- **20 Emotes & Dances in BOTH FPP and TPP (`EMOTE-002`):** Added real procedural forearm/hand FPP animations for all 20 emotes/dances in `FirstPersonRig.animate`, forwarded `this.activeEmote` from `EvermoreEngine.ts`, and triggered a real physical jump impulse on `happy_jump`.
- **Evermore Gift Shop Counter Wrapping Sequence (`DEST-006`):** Built a full Gift Shop pavilion with Shopkeeper **Greta**, marble wrapping counter, size shelves (`small`/`medium`/`large`), and animated 7-stage counter wrapping (`acknowledge` → `pick_box` → `paper` → `fold` → `ribbon` → `bow_tag` → `handover`). Added the `giftShop` modal (`src/components/ExpansionModals.tsx`) that closes immediately on confirmation, live HUD progress indicator, and single-grant inventory handover in `setGiftShopOrderReadyHandler` (`src/App.tsx`).
- **Central Station & 3 Distinct Train Carriages (`STATION-002`, `TRAIN-008`):** Upgraded Central Station platform (`safeCurb`, framed route map, extra bench, luggage cart, warm lanterns) and upgraded the Alpine Express to **3 distinct playable carriages** (`Standard`, `Observation`, `Festive Family`) with couplings, carpet runners, luggage racks, tables, garlands, live `switchCarriage()` controls, and Next Stop display while aboard.
- **Real WebGL Postcard Snapshots & Village Notice Board (`DEST-005`, `NOTICE-001`):** Implemented `capturePostcardDataUrl(caption, pose)` to render and composite live 640×480 ivory-framed PNG postcard thumbnails in Photo Atelier, and added the 3D Village Notice Board (`i_notice_board`) with live announcements and quest progress.

### Verification Status
- `AUTOMATED-TESTED`: `vite build` passed, `tsc --noEmit` passed (0 errors), `npx tsx --test src/game/logic.test.ts` **16/16 passed**, dev server restarted & live HTTP/API smoke checks returned `200`.
- `VISUALLY-VERIFIED` (`QA-001`): **BLOCKED** — Playwright/Chromium is unavailable in this container.
- `POST-003` (cross-player private inbox delivery): **BLOCKED** — requires persistent DB and multi-account authentication.

---

## 2026-12-20 — 100-to-1000 Expansion & Quality Fixes

### Fixed
- **Train spline building collision (`TRAIN-007`):** Expanded outer `TRAIN_WAYPOINTS` in `src/game/worldData.ts` so the Alpine Express clears `house_w2`, `house_ne1`, `house_e2`, and the Grand Tree with **0 collisions** across 400 sampled points (`1.1m` buffer) and `minDistToGrandTree >= 20m`.
- **Photo Atelier placement:** Moved `i_photo_booth` clear of Frostbell Pond shoreline to `(2.4, 1.0, 15.6)`.
- **Avatar customization isolation (`AVATAR-003`):** Added `patchAvatarField` in `src/game/avatarLogic.ts` and routed all Wardrobe single-field controls through it so changing `hairStyle`, `hairColor`, `eyeColor`, `faceStyle`, or `presentation` never mutates sibling fields.
- **Minor cleanup:** Simplified redundant ternary icon expression in `src/game/avatarLogic.ts` (`dance_sway`).

### Added
- **Tailored Male Silhouette & Expanded Wardrobe (`src/game/builders/avatarBuilder.ts`, `src/components/GameModals.tsx`):** Distinct `maleGroup` greatcoat/trouser rig alongside preserved female flared skirt silhouette; 5 distinct sculpted hair meshes (`wavy`, `long`, `bob`, `braids`, `short`), `eyeColor`, `faceStyle` (`classic`, `cheerful`, `gentle`), and `tophat`.
- **20 Expressive Emotes & Dances (`src/components/EmoteWheel.tsx`, `src/game/avatarLogic.ts`, `src/game/builders/avatarBuilder.ts`):** Tabbed parchment wheel (`Greetings`, `Reactions`, `Holiday`, `Dances`) toggled via HUD icon or `G` key, procedural animations, auto-cancel on movement/seating, and contextual NPC greeting replies.
- **3-Size Mystery Gift Machine & Gift Lifecycle (`server.ts`, `src/components/ExpansionModals.tsx`, `src/App.tsx`):** `small` (3 SF), `medium` (5 SF), and `large` (8 SF) wrapped gift boxes with transparent server-side odds summing to `1.0000`. Supports stepped unwrapping reveal overlay (`ribbon` → `paper` → `lid` → `reward`), giving gifts to nearby NPCs, and placing gifts beneath the Grand Christmas Tree in 3D.
- **New Destinations (`src/game/builders/newDestinations.ts`, `src/components/ExpansionModals.tsx`):**
  - Live 3D **Snowman-Making Garden** (`localStorage` persisted under `evermore.snowman.v1`).
  - **Christmas Radio Parlour Pavilion** with glowing dial and spinning vinyl turntable.
  - **Evergreen Dance Hall** pavilion with octagonal floor, glowing ring, fairy bulbs, and dance console modal.
  - **Winter Conservatory** frosted glass dome and reflection modal.
  - **Photo Atelier Postcard Booth** with local keepsake album (`evermore.photos.v1`).
  - **Gift Shop** interactable (`i_gift_shop`) wired to Workshop crafting & wrapping.
- **Audio & Globe Shake (`src/game/audio.ts`, `src/game/EvermoreEngine.ts`):** Added `jingle_bells` and `dance_swing` radio channels; SFX for snow packing, camera shutter, gift opening, vending dispense, radio tuning, and emote chimes; damped physical tilt oscillation on `globe.root` during `shakeGlobe()`.
- **Regression Tests (`src/game/logic.test.ts`):** Expanded suite from 11 to 14 tests covering train spline building clearance, avatar single-field isolation, and emote catalog completeness.

### Verification Status
- `AUTOMATED-TESTED`: `vite build` passed, `tsc --noEmit` passed (0 errors), `logic.test.ts` **14/14 passed**, HTTP `200` on `/`, `/api/health`, `/api/machines/mystery/odds` (all 3 tiers sum to `1.0000`), `POST /api/machines/mystery` verified for `small`/`medium`/`large`, and live 2-client WebSocket verified (`welcome`, `room:init`, `player:update`, `chat:message`, `player:leave`).
- `VISUALLY-VERIFIED` (`QA-001`): **BLOCKED** — Playwright/Chromium is unavailable in this container.
- `POST-003` (cross-player private inbox delivery): **BLOCKED** — requires persistent DB and multi-account authentication.
- `TRAIN-006` (branch railway tracks) and `STREET-004` (separate hollow Lantern Street interiors): **NOT STARTED**.

---

## 2026-12-20 — World Beautification Pass
- Added 11 procedural `SRGBColorSpace` textures (`src/game/textures.ts`), modular interior/platform dressing (`src/game/builders/interiorDressing.ts`), sculpted brass Square Bell, enriched market stalls, catenary fairy-bulb garlands, painted signpost boards, Hearth painting Z-depth fix, and `setCafeServedItem` mesh disposal.
