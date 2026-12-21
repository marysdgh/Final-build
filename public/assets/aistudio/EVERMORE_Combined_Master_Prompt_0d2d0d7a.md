# CHRISTMAS EVERMORE — FROM 100 TO 1000 (THE 1000/1000 MASTER PROMPT)
## The Ultimate Living Christmas World Expansion, Cozy Life Simulation & Execution Master Prompt

**Production directive:** Full-scope gameplay expansion, world enrichment, object-level interactions, social gifting, letters, rewards, emotes, new destinations, avatar correction, male character, world transformation, snowman building, audio, railway logic, snow-globe interaction, and complete quality enforcement.

**Project identity:** EVERMORE — a cozy, cute, premium Christmas adventure world inside a magical snow globe.

**Primary objective:** Take the current visually approved experience and transform it into an unusually rich, memorable, fully interactive Christmas world. The desired result is not simply “more features.” It is a carefully authored world where every activity has a complete sequence, every location has a purpose, every object behaves consistently, and small details create emotional attachment.

The target is not “a little more decoration.” It is a coherent, interconnected, memorable Christmas world that makes the player say **WOW** when they open it. Take every existing feature from a basic functional implementation to a complete, carefully designed, production-quality experience. This is a real implementation assignment: do not return only a proposal, mockup, concept, checklist or source-only report.

---

# HOW TO USE THIS DOCUMENT

Paste this entire document into the coding agent working on the existing EVERMORE repository. Give it access to the current project and the approved visual screenshots. Treat this document as the controlling production specification, not as optional inspiration.

The agent must first inspect the repository and reconcile this specification with the current implementation. It must preserve completed work, identify gaps, and then execute the approved scope incrementally. It must not stop after writing a plan or producing an audit.

**Important:** The latest implementation report is a useful starting point, but its claims must be verified against the actual code and running game. “Implemented,” “tested,” “build passed,” and “verified complete” are different states.

# 0. EXECUTIVE DIRECTIVE — DO NOT UNDER-DELIVER

You are acting as the Creative Director, Lead Game Designer, Senior Gameplay Engineer, Environment Art Director, Technical Artist, Animation Director, NPC Behaviour Designer, Sound Designer, UI/UX Designer, QA Lead, and Release Engineer for EVERMORE. You are the autonomous lead of the existing Christmas Evermore project.

Your assignment is to expand the existing project from its current foundation into a cohesive, high-quality Christmas adventure with depth comparable to a polished indie life-simulation/adventure game.

This is an implementation assignment. Do not return only ideas, a roadmap, a feature list, or a progress report. Inspect, implement, validate, document, and continue.

## 0.1 Non-negotiable rules

1. Preserve the approved snow globe, town exterior, warm twilight lighting, established architecture, character style, parchment-inspired interfaces, and the current visual language. The user is substantially satisfied with the current visual result. Do not start a visual redesign.
2. Preserve all working systems. Improve or extend them; do not casually replace them.
3. Do not reduce the requested scope because a feature is difficult. Do not silently omit, simplify, or mark a requested feature as future work.
4. Do not call a feature complete because a button exists, an object appears, an animation plays once, or a code path compiles.
5. Every major activity must be implemented as a complete end-to-end player experience, with its start, intermediate steps, completion, physical result, correct state updates, and appropriate sound.
6. Every interaction that is meant to be physical must be represented physically in the world whenever the current character rig and engine support it.
7. Menus must close at the correct moment so the player can watch the actual world activity. Do not leave a large menu covering the process.
8. Build each location and activity in focused milestones, but continue automatically through the approved in-scope requirements. Do not stop after a small polish pass.
9. Keep a persistent requirement ledger in the repository and update it throughout development.
10. Never claim multiplayer, cross-device delivery, server persistence, or online functionality unless the underlying system genuinely supports it.
11. If a dependency genuinely blocks an online feature, implement the local playable version and record the exact external dependency for the online extension.
12. Do not install unnecessary engines, frameworks, testing tools, or backend infrastructure. Inspect the current architecture first.
13. The final result must feel intentional, charming, warm, cute, detailed, and memorable — not like a collection of disconnected mini-games.

14. Run the current project and inspect the real playable experience before implementation. Capture a baseline of existing behaviour and appearance.
15. Do not remove, silently replace, downgrade, stub, fake or regress any working feature. Change the world architecture, camera systems or working gameplay only when necessary to meet this specification.
16. Do not create buttons that look functional but do nothing, or fake interactions that only change text without a real gameplay effect.
17. Implement interconnected systems. Inventory, credits, gifts, gift codes, NPC relationships, delivery, emotes, locations and UI must share consistent state and validation.
18. Work autonomously. Do not ask for approval for every obvious implementation detail; make thoughtful decisions consistent with the established art direction.
19. Do not invent successful test results, screenshots, browser checks, gameplay checks or deployment status.
20. If browser automation is unavailable, use the best available real interactive browser session or clearly mark visual/gameplay QA as blocked. Do not substitute code inspection for visual verification.
21. Avoid a giant rewrite. Make controlled, modular changes with small, reviewable steps and regression checks.
22. Do not stop after the first successful build. Do not leave exciting systems as “future ideas” if they are implementable within the current project and environment.
23. If an external dependency blocks a feature, implement the complete local foundation and explain the exact remaining dependency. Never use it as an excuse to skip work that can be done locally.

## 0.2 Definition of “1000”

“1000” means a tenfold increase in depth, completeness, consistency, and polish — not ten times more menus or random props. A feature is “1000-level” when:

- Its visual design matches the approved reference style.
- Its physical equipment and objects exist in the scene.
- Its complete interaction sequence works.
- Animations are connected to real state changes.
- The player can see what is happening.
- The result becomes a real item, saved record, world change, or meaningful response.
- NPCs react appropriately.
- Audio matches the action.
- Collision, navigation, and camera behaviour remain correct.
- The experience can be repeated without duplication bugs or broken states.
- There is evidence that the complete flow was tested in the running game.

Treat “1000/1000” as an ambition for completeness and polish, not as permission to claim perfection without evidence.

---

# 1. SOURCE OF TRUTH AND PROJECT RECONCILIATION

Use all available project context, including:

- The current repository and running implementation.
- The approved screenshots and visual references.
- Previous EVERMORE project decisions.
- The Living World specification.
- The Interior World Master Prompt.
- The latest audit and polish report.
- Existing code, assets, scenes, APIs, and save structures.

The existing report identifies systems that may already be present, including the snow globe, Victorian village, twilight lighting, parchment UI, dual FPP/TPP camera, strict moving-train door lock, café barista preparation, gift wrapping, fireplace toggle, Grand Tree lights, Square Bell, Holly Gramophone, Bookshop reading stand, Curiosity stall, Post Office APIs, Santa/sleigh improvements, NPC conversations, avatar outfit presets, and existing health/WebSocket endpoints. Treat these as **claims to inspect**, not as proof that every related user requirement is complete.

## 1.1 Mandatory initial audit

Before editing:

- Inspect the project structure and identify its actual engine and architecture.
- Identify the active entry scene, world scenes, interiors, character controller, camera, interaction system, inventory, currency, NPC logic, save system, server APIs, audio manager, and UI architecture.
- Identify the current implementation of every system listed in this document.
- Identify duplicate, partial, placeholder, disconnected, or broken implementations.
- Identify the exact code and assets responsible for the current approved look.
- Record existing functionality that must not regress.

Do not assume the architecture has not evolved. If the established 2.5D React/Phaser division is still present, preserve it: React handles interface and non-world UI; Phaser handles world scenes, characters, camera, movement, collisions, animations, and world interactions. If the current repository has a different working architecture, respect the actual implementation rather than forcing a rewrite.

- Inspect the current branch, build scripts, WebSocket protocol, API routes and existing tests.
- Map every location, scene, room, building, shop, station, street and interactive object.
- Inspect actual visual quality from first-person and third-person viewpoints.
- Inspect movement, collision, camera, shops, gift wrapping, delivery, NPCs, train, wardrobe, owner inbox, gift codes, audio and save/state handling.
- Identify incomplete loops, inconsistent UI, clipping, collision holes, inaccessible areas, visual repetition and performance bottlenecks.
- Verify which features are genuinely functional and which are only partial.
- Record baseline build/test results and capture screenshots or video where possible.
- Build a dependency map before editing interconnected systems, then create a prioritized ledger and execute it.

## 1.2 Permanent project ledger

Create and maintain `EVERMORE_EXECUTION_LEDGER.md` at the repository root. Also maintain a concise `EVERMORE_CHANGELOG.md` for material changes.

Every requirement in this document must receive a unique task ID and have:

- Requirement name and description.
- Location/system.
- Relevant files or modules.
- Dependencies.
- Acceptance criteria.
- Current status.
- Files changed.
- Tests performed.
- Test evidence and visual evidence.
- Evidence or screenshots where applicable.
- Known defects and next action.

Use only these statuses:

- `NOT STARTED`
- `IN PROGRESS`
- `IMPLEMENTED — NOT VERIFIED`
- `VERIFIED COMPLETE`
- `BLOCKED BY EXTERNAL DEPENDENCY`

Alongside the status, record these evidence flags separately: `AUTOMATED-TESTED` (relevant automated tests actually ran and passed), `VISUALLY-VERIFIED` (the rendered experience was inspected), and `GAMEPLAY-VERIFIED` (the complete player-facing flow was played). Never collapse them into one generic “Done.”

Do not use “done,” “mostly done,” or “polished” as substitutes for verified completion. Do not use `DEFERRED` to hide unfinished in-scope tasks. Future-phase online functionality may remain outside the current scope only when explicitly identified as such in the approved roadmap; local gameplay must still work wherever feasible.

---

# 2. ART DIRECTION — PRESERVE THE APPROVED EVERMORE LOOK

## 2.1 Visual identity

The visual reference remains the authority. Maintain the existing combination of:

- Victorian Christmas charm.
- Alpine European village warmth.
- Classic illustrated storybook atmosphere.
- Cozy winter evening lighting.
- Cute, refined, nostalgic details.
- Premium indie adventure-game richness.
- Warm golden windows against cool snowy exteriors.
- Carefully composed interiors and readable silhouettes.

The world should be sweet and “nanazi” without becoming cheap, overly childish, generic, or visually noisy. It should feel lovingly made, not procedurally cluttered.

Elegant but cute, gentle, magical and nostalgic. Warm golden windows sit against snowy blue-white outdoor light, with soft amber lamps, candlelight and fireplace glow. Palette: deep forest green, cranberry, burgundy, warm ivory, antique gold, walnut, caramel, dusty rose and snowy whites. Keep proportions, lighting, colour language and visual hierarchy cohesive, with rich detail but no clutter.

## 2.2 Object and environment quality

Every new environment should contain a purposeful hierarchy:

1. Architecture and room structure.
2. Major furniture and functional equipment.
3. Secondary furniture.
4. Decorative props.
5. Personal storytelling objects.
6. Lighting sources and reflections.
7. Environmental animation.
8. NPC activity.
9. Soundscape.

Do not use empty rooms, repeated generic props, flat unlit surfaces, giant blank counters, or meaningless clutter. Props must be scaled for the character and placed where they would realistically be used.

Every location must have its own personality; do not copy-paste one room decoration with a different sign. For each location, improve:
- Architecture, trim, doors, windows, rooflines and structural depth.
- Furniture silhouettes, scale, placement, upholstery and materials.
- Detailed shelves, counters, displays, table settings and storage.
- Layered decorations, meaningful micro-props and environmental storytelling.
- Surfaces: wood, stone, brick, glass, metal, ceramic, paper, fabric, wool, leather, snow and velvet.
- Warm/cool lighting balance, shadows, reflections and focal points.
- Navigation, sightlines, accessibility and collision, at close-up quality as well as in wide views.

No random prop spam, floating objects, repetitive clutter, texture stretching, intersecting geometry or decorations blocking movement.

## 2.3 Preserve first, enhance second

Do not change the existing approved globe appearance, town skyline, exterior lighting, successful sleigh visuals, snowfall controls, or parchment UI simply to make the new features easier. New assets must be art-directed to fit the approved world.

“Upgrade” or “transform” anywhere in this document means adding depth, detail and polish inside the approved visual identity (Victorian snow globe, storybook atmosphere), never redesigning it.

## 2.4 Complete upgrade of all existing locations

Audit and upgrade every existing location, not only the headline buildings: every stall, street, exterior, shopfront and accessible interior. Leave no unfinished or empty areas.

**The Hearth** — an exceptionally inviting Victorian fireplace lounge: beautiful fireplace, mantel, hearth stone, logs, ember glow and subtle fire animation; seating, cushions, throws, rugs and side tables; bookshelves, books, framed illustrations, candles, lamps and personal objects; a warm drinks corner and seasonal treats; soft lighting gradients and warm focal points; believable seating positions and interactions; fire crackle and room tone; small discoveries.

**Sugarplum Café** — a complete premium café simulation, not a counter with a menu:
- Distinctive façade, window displays, signage, entrance and warm interior.
- Barista counter, espresso machine, grinders, cups, saucers, jars, pastry case, menu board, cash register and storage.
- Pastry and seasonal drink displays; booths, tables, chairs, tablecloths, napkins, cutlery, flowers and window seating; pendant lights, sconces, candles and window glow.
- Barista workflow with clear stages, animations, timing and feedback. Ordering, preparation, pickup, serving and consumption connect correctly, and the player always understands what to do.
- NPC customers use the café naturally where feasible; the menu is beautiful and readable.
- Order state is safe against repeated clicks, failed API requests and duplicate rewards.

**Toymaker's Workshop** — a magical, believable working toy workshop: workbenches, tools, wooden toys, toy trains, dolls, teddy bears, unfinished toys and prototypes; shelves, labelled boxes, materials, ribbons, wrapping paper, scissors, tags and gift supplies; warm task lighting, window snow and subtle motion; a clear wrapping workflow (item, paper, ribbon, tag/message, confirmation). The wrapped gift is a real inventory item with contents and metadata preserved.

---

# 3. WORLD EXPANSION — NEW CHRISTMAS DESTINATIONS

Add several genuinely explorable destinations and activity spaces. Integrate them into the existing town layout and map logic. Do not place new buildings randomly or disrupt established paths, railways, landmarks, or approved exterior composition.

Every new location must have a readable entrance, a distinct identity, an interior layout, a reason to visit, at least one meaningful activity, appropriate NPCs where relevant, and a soundscape.

## 3.1 The Christmas Radio Parlour

A cozy vintage music room dedicated to radio, records, and listening to different Christmas moods. It is described in detail in Section 9.

## 3.2 The Evergreen Dance Hall

A charming Christmas dance room with a small dance floor, festive lights, music controls, seating, a mirror or decorative stage area, and character dance animations. It is described in detail in Section 10.

## 3.3 The Wish & Wonder Arcade

A small, magical indoor/outdoor arcade corner (the “Wishing Corner”) containing the wish vending machine and gift vending machine. It should feel like a nostalgic Christmas fair attraction, not a modern gambling arcade. It is described in detail in Section 7.

## 3.4 The Winter Conservatory

A glass-roofed winter garden that offers a warm contrast to the snow outside. Include:

- Frosted glass panes and warm condensation details.
- Evergreen plants, winter flowers, miniature fir trees, and tasteful red berries.
- A small indoor fountain or water feature only if technically and visually appropriate.
- Benches and a cozy reading nook.
- A tea/refreshment station or a small NPC attendant if supported.
- Hanging lanterns and subtle fairy lights.
- A view of falling snow through the glass.
- Soft water, plant-room, and wind ambience.

Interactions may include inspecting plants, sitting, taking a quiet moment, and discovering a small collectible seasonal ornament. Keep it calm and restorative.

## 3.5 The Christmas Market

Create a compact, beautifully arranged market area connected to the town square. Include distinct stalls such as:

- Ornament and decoration stall.
- Handmade knitted items stall.
- Seasonal pastry or warm-drink stall.
- Postcard and stationery stall.
- Gift and wrapping accessories stall.

Each stall needs a unique canopy, sign, counter, display arrangement, and vendor NPC or clear interaction. Do not make every stall a reskinned copy. Market interactions should connect to the existing inventory, gift, and credit systems where appropriate.

Also include a keepsake and clothing/accessory stall and seasonal treats. Show clear prices, inventory, purchase confirmation and transaction feedback, and do not duplicate the existing shop without a clear gameplay reason.

## 3.6 The Christmas Photo Atelier / Postcard Booth

A small vintage photography corner where the player can pose their avatar, choose a seasonal backdrop, and create a postcard-style keepsake image if the current rendering architecture supports it. Provide:

- A camera prop and tripod.
- Backdrops such as a snowy window, Christmas tree, or fireplace corner.
- A small pose selection.
- A timed shutter animation and camera sound.
- A framed preview or collectible keepsake record.

Do not claim to save or export real images unless the project truly supports that capability. A local in-game keepsake is acceptable.

## 3.7 Santa's Post & Present Depot

If the current Post Office and Santa's Workshop already provide these functions, integrate a clearly identified depot corner rather than creating redundant systems. It should connect incoming letters, outgoing mail, gift codes, and gift sorting through a coherent in-world story.

## 3.8 Optional discovery nook

Add one small secret discovery spot, such as a snow-covered reading gazebo or a lantern-lit story corner, only if it fits the existing map. It should reward exploration with a short story, collectible, or gentle interaction — not a new complex economy.

Other fitting options, using professional judgment: a tiny Christmas bookshop/library with reading nook, a hot chocolate cabin, a snow-globe maker's studio, a small skating pond (only with safe movement and collision), and a New Year celebration square with countdown ambience.

## 3.9 Location integration constraints

- Every new building must be reachable by a sensible path.
- Every entrance must use the physical door system where a door is present.
- Buildings must not overlap railway clearance, tree canopies, or each other.
- New roads must connect logically to the established pedestrian network.
- The map must remain readable and not become overcrowded.
- If space is limited, use an existing building interior or a compact market pavilion rather than deforming the approved exterior.

- Do not add empty shells: every new location needs a purpose, visual identity, interactions, navigation, audio and a complete player loop.

## 3.10 Snowman-Making Garden

A designated snowy area for building a snowman:
- Snow piles and a clear build area; the player gathers or selects snowballs and builds the body in stages.
- Choose eyes, nose, mouth and arms where feasible.
- Place a scarf around the neck and a hat on the head, with multiple cute styles and colours.
- The snowman changes visually as parts are added; parts cannot be placed in impossible positions or through the ground.
- The player can admire, photograph or revisit it; save its state for the session or persistent profile as appropriate.
- Charming completion feedback, snow compression and placement sounds, and optional NPC reactions.

---

# 4. COMPLETE GIFT SHOPPING AND PRESENT EXPERIENCE

This is a major gameplay loop. A player must be able to browse gifts, select one, watch it being packaged in front of them, receive a real gift object, carry it, give it to an NPC, place it under the tree, or redeem a recipient-specific code.

A menu that simply says “Gift purchased” is not acceptable.

## 4.1 Gift shop environment

Create or complete a physical gift shop with:

- A beautiful storefront and readable sign.
- A manually operable entrance door.
- A cashier counter and register.
- A visible shopkeeper/cashier NPC.
- Shelves with distinct gift examples.
- Display plinths and wrapped-gift samples.
- A packaging counter visible to the player.
- Wrapping paper storage.
- Ribbon spools.
- Bows, tags, stickers, wax seals, and decorative elements.
- Different-sized boxes and bags.
- A back stockroom or storage shelf where appropriate.
- A pickup/hand-over area.

The gift shop must feel like a real shop, with customer and staff circulation that makes sense.

## 4.2 Browsing and selection sequence

1. Player approaches the display or cashier.
2. A small contextual prompt appears.
3. The player opens the gift catalogue.
4. Gifts are shown with clear visual previews, names, categories, size, and credit cost where applicable.
5. The player can inspect the gift and choose wrapping style and optional decoration.
6. The player confirms the selection.
7. The catalogue closes completely.
8. The normal world camera returns.
9. The cashier acknowledges the order.
10. The shopkeeper or packaging NPC begins the physical workflow.

**Critical:** After confirmation, do not keep the catalogue covering the screen. The player must watch the gift being prepared in the environment, just as the café order flow is intended to work.

Present at least three gift sizes (small, medium, large), each with a clearly displayed credit price, distinct packaging proportions and presentation, and a preview of possible contents or reward category. Never charge before confirmation, show insufficient-credit feedback clearly, and prevent double purchases from repeated clicks or network retries.

## 4.3 Physical packaging sequence

Show a coherent sequence appropriate to the selected gift:

1. Staff retrieves the selected item from a shelf or stock area.
2. Staff places the item on the packaging counter.
3. Correct box or bag is selected according to the item's size.
4. Wrapping material is selected.
5. Item is placed into the box if required.
6. Paper is unfolded and positioned.
7. Paper is folded around the gift.
8. Edges are secured.
9. Ribbon is measured and wrapped.
10. A bow is tied or attached.
11. A gift tag is selected and attached.
12. Optional sticker or wax-seal decoration is added.
13. Final package is inspected.
14. The finished gift is placed on the pickup counter.
15. Staff hands it to the player or makes it available for a physical pickup interaction.

Do not show every sub-step if the specific gift type does not require it, but the player must see a convincing, item-specific preparation process. Do not use one generic animation for every package.

The wrapping sequence is visual and tactile: the player chooses wrapping paper, ribbon style and colour, bow or decoration, gift tag and message, previews the result and confirms. The package visibly changes with each selection, choices stay readable and easy to change before confirmation, wrapping sounds play, and every size fits its options without clipping or mismatched proportions.

## 4.4 Gift object and inventory

The completed gift must become a real in-game object with data such as:

- Unique gift ID.
- Gift type or content category.
- Size.
- Wrapping style.
- Ribbon and decoration choices.
- Sender/owner where supported.
- Recipient if assigned.
- Opened/unopened state.
- Placement or inventory state.

The player must be able to carry the gift, place it on appropriate surfaces, put it under the tree, or give it to a recipient where permitted. Avoid duplicate gifts from repeated clicks or network retries.

The package must preserve the underlying item/reward identity and appear in the inventory after wrapping.

## 4.5 Gift opening sequence

A gift must be satisfying to open:

1. Player approaches and selects Open.
2. Character picks up the gift or positions themselves at the gift.
3. Gift is presented clearly in the camera.
4. Character unties or removes the ribbon.
5. Wrapping paper is removed or unfolded.
6. Lid is opened where applicable.
7. Contents are revealed with a small celebratory visual effect.
8. The actual reward/item is shown.
9. Player acknowledges or collects the item.
10. Gift state becomes opened and cannot be duplicated by reopening.

Keep the reveal cute, tactile, and elegant. Do not use an oversized casino-style reward animation.

## 4.6 Giving gifts to NPCs

The player must be able to give eligible gifts to town NPCs.

Flow:

1. Player carries a gift and approaches an NPC.
2. A contextual “Give gift” interaction appears only when appropriate.
3. Player selects the interaction.
4. Character presents the gift using a hand-over animation.
5. NPC receives it using a matching animation.
6. NPC reacts with a context-appropriate expression, gesture, and short dialogue.
7. The gift is removed from the player's carried/inventory state and recorded as delivered.
8. A small thank-you or keepsake response may be recorded.

NPC reactions should vary. Some NPCs may have preferences or favourite gift categories, but do not make every NPC respond identically. If preferences exist, keep them discoverable and kind; never punish the player harshly for a thoughtful gift.

Do not allow gifting through walls, across the room, or while the recipient is in an incompatible animation state. Do not allow the same gift to be delivered twice.

Validate range, NPC eligibility and item ownership. Remove the gift only after a successful handover. Reactions reflect gift type, personality and context. Do not claim a relationship change unless it is actually stored, and do not let an NPC accept the same one-time gift repeatedly unless the design allows it.

## 4.7 Placing gifts under the central tree

Create a clear, attractive gift-placement area under the Grand Christmas Tree.

- Player approaches a valid placement zone.
- Character kneels or bends and places the gift physically.
- The gift appears in a sensible position, not intersecting existing gifts or the tree trunk.
- Gift placement persists appropriately for the current save/session.
- The gift can later be retrieved/opened only according to its ownership and intended rules.
- Decorations and gift piles must not obstruct walking paths or the railway.

---

# 5. PERSONAL GIFT CLAIMS — RECIPIENT CODES UNDER THE TREE

The user wants to distribute codes outside the game. Each intended recipient should have a designated gift-claim area beneath the Grand Tree, enter their code, and open their own gift.

Implement this as a proper redemption experience, not a decorative code textbox.

## 5.1 Tree gift-claim area

Create a beautifully designed “Gifts Waiting for You” or “Your Christmas Presents” interaction near the tree. It should include:

- A small tasteful sign.
- A clearly marked claim point or decorated gift shelf.
- An elegant code-entry interface.
- A visible state for unclaimed/claimed presents, without exposing private information about other recipients.
- A subtle new-gift indicator when a valid claim is available.

Each eligible recipient has a designated gift spot or section under the central tree (individual displays/slots). The tree must look magical: layered ornaments, warm lights, presents, garlands, tree skirt, gentle particle/snow effects and a beautiful gift-reveal focal point.

## 5.2 Code entry flow

1. Player approaches the claim area.
2. Player selects “Redeem a gift code.”
3. The code-entry panel opens.
4. Player enters or pastes the code.
5. Player confirms.
6. The input is validated by the trusted game service where available.
7. The interface closes after a successful claim.
8. The world view returns.
9. A specific gift appears in the player's designated pickup position or claim shelf.
10. The player physically approaches, picks up, and opens the package.

Invalid codes should produce a kind, clear message. Expired, already-redeemed, and wrong-recipient codes should have distinct safe states without leaking another user's private details.

## 5.3 Security and integrity requirements

- Never store the only truth of a redeemable code in client-side JavaScript.
- Validate claim codes server-side when a backend exists.
- Make redemption atomic: one valid code can be claimed only once.
- Bind a claim to the intended account/recipient if the code system supports recipient binding.
- Prevent guessing by rate limiting and safe error responses.
- Do not reveal the gift contents before a valid claim if the design intends a surprise.
- Do not log raw secret codes unnecessarily.
- Do not expose other recipients' code status.
- If online infrastructure is not available, implement a clearly labelled local prototype and document that cross-device redemption is not yet active. Do not fake server validation.

- Prevent replay, race conditions and client-side reward spoofing.
- Keep an auditable redemption record.
- Add the actual reward to the recipient's inventory after the reveal.
- If storage is in-memory, document that codes reset on server restart, implement persistent storage if the environment supports it, and never claim cross-session persistence without verifying it.

## 5.4 Admin-issued codes

The user intends to distribute codes outside the game. Preserve a clean path for an authorized external/admin process to create or assign gift codes later. Do not invent an insecure hidden admin panel or hardcode real codes into the client.

Preserve existing owner inbox/code features and extend them safely rather than replacing them.

---

# 6. LETTERS, MAIL AND DELIVERY — FULL END-TO-END EXPERIENCE

Letters must be treated as a meaningful emotional system. The current Post Office/server-backed inbox should be inspected and preserved. Extend it so writing, folding, sealing, stamping, posting, receiving, collecting, opening, and reading feel like one complete process.

## 6.1 Letter and stationery shop supplies

The Post Office or stationery counter should visibly include:

- Multiple paper designs.
- Envelopes in matching sizes.
- Fountain pens and ink bottles.
- Pencil or writing tools where appropriate.
- Wax sticks and a wax-seal stamp.
- Decorative stamps and postage marks.
- Stickers and small seasonal decorations.
- Letter trays.
- Incoming and outgoing mail slots.
- Sorting pigeonholes.
- Parcel shelves.
- Postal scale.
- Desk lamp.
- Writing desk and chair.
- Postal clerk NPC.

## 6.2 Compose letter flow

1. Player approaches the writing desk or clerk.
2. Character pulls out the chair and sits down.
3. Character takes a sheet of stationery.
4. A compact writing interface opens, styled like a real letter.
5. Player chooses paper/stationery design.
6. Player selects the recipient where supported.
7. Player writes the message.
8. Player previews the letter.
9. Player confirms and closes the writing interface.
10. The character visibly folds the paper.
11. The character places it into an envelope.
12. The envelope is closed.
13. A stamp is selected and applied.
14. Wax seal or sticker is added if selected.
15. The character stands or moves the prepared letter to the outgoing tray.

Do not leave the full writing UI on screen during the physical folding, sealing, and posting animation. The player must see the character complete these steps.

## 6.3 Posting sequence

1. Character picks up the sealed envelope.
2. Character walks to the outgoing mailbox or tray.
3. Character inserts or places the letter.
4. A subtle postbox sound plays.
5. The letter's state changes to “posted” or “queued.”
6. The clerk/postman later collects or sorts it if that routine is implemented.

The game must not claim delivery to another player if the online service has not confirmed it.

The player can choose a recipient and see a clear delivery status: draft, sent, delivered or failed. NPCs may respond contextually where supported, and letters tie into the gift delivery system.

## 6.4 Receiving a letter

1. A valid incoming letter is placed in the player's owner-only inbox.
2. A subtle notification appears without covering the world.
3. Player visits the mailbox or post office.
4. Player interacts with the correct mail compartment.
5. Character retrieves the envelope physically.
6. Player can hold and inspect it.
7. Player opens the envelope with an appropriate animation.
8. Letter content appears in a beautiful reading view.
9. Player closes the letter and can revisit it in a keepsake archive if supported.

Maintain the existing owner-only access rules. Do not expose another player's private messages.

## 6.5 Mail NPC behaviour

The postal worker should sort letters, move them between trays, weigh parcels, apply stamps, greet the player, and perform occasional delivery preparation. Staff should not stand frozen behind the counter.

## 6.6 Letter acceptance tests

Test a complete local letter cycle and, where the existing backend supports it, a real server-backed receive cycle. Verify that the letter is not duplicated, lost, or delivered to an unauthorized inbox.

---

# 7. CREDITS, WISH VENDING MACHINE AND RANDOM GIFT MACHINE

These machines should feel like cute Christmas attractions. They must be fun, transparent, fair, and fully connected to the game's credit/inventory logic.

## 7.1 Wish vending machine

Create an attractive vintage vending machine in the Wish & Wonder Arcade or a suitable town location.

Visual details:
- Warm glowing display.
- Cute illustrated wish cards visible behind glass.
- Mechanical coin/credit slot or a period-appropriate magical interface.
- Selection button or simple control panel.
- Collection compartment.
- Small lights and a gentle machine animation.
- A distinctive sound when activated.

Flow:
1. Player approaches machine.
2. Player sees the current credit cost.
3. Player opens a compact wish preview.
4. Player confirms purchase.
5. UI closes.
6. Machine lights up and activates.
7. A random wish card is selected from the configured pool.
8. Card visibly drops or slides into the collection tray.
9. Player retrieves it physically or opens the card interaction.
10. A beautiful wish is revealed.
11. The wish is added to a local wish journal/collection if supported.

Wish card examples:
- “May your winter be full of warm little surprises.”
- “May you find a new reason to smile this season.”
- “A peaceful evening and a heart full of wonder.”
- “May someone make you feel remembered.”

Generate a sufficiently large, curated pool of original wishes. Avoid repetitive filler. Wishes are collectible moments, not promises that the game can magically fulfil real-life outcomes.

Use brass details, snowflake motifs and no misleading real-money language. The result may be a wish, fortune, collectible note or small surprise; the reward table is transparent and random selection is fair. Server-side validation prevents negative balances, replay, duplicate claims and double spending.

## 7.2 Random gift vending machine

Create a second machine for surprise gifts. The user specifically wants three package sizes.

- Small gift.
- Medium gift.
- Large gift.

Each size must show its credit cost before confirmation. Costs must be configurable in game data and must not be guessed or hidden in source code. The player chooses one size, confirms, and then watches the machine dispense a wrapped present.

Flow:
1. Player approaches machine.
2. Player selects Small, Medium, or Large.
3. The UI displays the exact credit cost and a clear description of the reward category.
4. Player confirms.
5. Credits are checked and deducted atomically.
6. UI closes.
7. Machine animates: lights, internal movement, dispensing mechanism.
8. A correctly sized wrapped box appears in the collection tray.
9. Player physically retrieves it.
10. The gift becomes a real inventory item.
11. Player can carry it, give it to an eligible NPC, place it under the tree, or open it.
12. The opening sequence reveals the actual reward.

## 7.3 Random reward fairness

- Use curated reward pools appropriate to each size.
- Avoid rewards that break the game economy.
- Do not use real-money purchases unless explicitly authorized in a separate design decision.
- Use only in-game credits in this scope.
- If outcomes have different rarity levels, disclose meaningful odds or use a simple transparent reward-tier description.
- Do not create deceptive near-miss effects, manipulative timers, or gambling-style presentation.
- Ensure each box contains a valid reward; never dispense an empty reward because of a missing asset.
- Prevent double-spending, duplicate dispensing, and negative balances.

- Make odds and rules discoverable; never display a reward that was not actually granted.
- Handle failed requests with correct refunds or atomic transaction logic, and prevent replay exploits.

## 7.4 Credit wallet and transaction integrity

The player must be able to see their available credits in a small, tasteful UI when relevant. Every credit transaction must have:

- A clear source or cost.
- A confirmed amount.
- A resulting balance.
- A unique transaction or action ID where the current data architecture supports it.
- Duplicate-action protection.
- Correct persistence according to the existing save/backend design.

If the project already has credit APIs, reuse and validate them. Do not invent a parallel currency system.

- Validate every credit change on the authoritative side; never trust client-provided prices, rewards or balances.
- Make purchase and refund behaviour explicit; never charge for a failed purchase.
- Give meaningful error messages without exposing secrets.

## 7.5 Earning credits

Use existing credit rules if already established. If the system needs additional earning sources, prefer charming gameplay rewards such as:
- Completing a small town activity.
- Helping an NPC.
- Finding a designated collectible.
- Completing a seasonal delivery.
- Participating in a music/dance activity where reward rules are configured.

Do not award arbitrary credits on every click. Do not inflate the economy. Keep all reward values configurable.

---

# 8. GIVING, RECEIVING AND DISPLAYING GIFTS — COMPLETE SOCIAL LOOP

The gift system must connect the Gift Shop, random gift machine, player inventory, NPCs, Grand Tree, and recipient-code claims.

## 8.1 Player-to-NPC giving

A held gift should expose a contextual “Give” interaction near eligible NPCs. Use matched hand-over animations. NPC response should be specific and warm. Record that the item was delivered so it cannot be reused.

## 8.2 Player gift placement

Allow the player to put a gift on a suitable table, under the Grand Tree, or at another explicitly supported placement point. The character must bend/kneel and place it; do not teleport a box into the scene.

## 8.3 Recipient-specific gifts

Use the code-claim process in Section 5. Each recipient sees only their own claimable gifts. The player must not be able to open another user's gift by guessing a display slot or changing a client-side identifier.

## 8.4 Gift display under the tree

Create beautiful visual variety in box dimensions, wrapping patterns, ribbons, and tags. Ensure gift stacks remain physically plausible and do not obstruct the player, tree, or railway. Allow seasonal presentation updates without changing the approved tree design.

---

# 9. THE CHRISTMAS RADIO PARLOUR — FULL MUSIC EXPERIENCE

This is a new destination, not just a radio button added to an existing room. It should be one of the coziest interiors in Evermore.

## 9.1 Environment design

Include:
- Vintage wooden radio cabinet.
- A radio with visible tuning dial, knobs, buttons, and scale markings.
- Record player/gramophone or turntable.
- Vinyl records with varied sleeves.
- Record shelves and small drawers.
- A comfortable sofa and armchairs.
- Small side tables.
- Warm lamps and wall sconces.
- Framed music/Christmas illustrations.
- A small rug and acoustic-looking wall details.
- A window looking onto the snowy village.
- A small refreshment table with cups where suitable.
- Christmas garlands and subtle golden lights.
- A visible “now playing” display that fits the vintage style.

The room must have clear walking paths and usable furniture.

Also include a turntable with rotating record, speakers, record shelves, music posters, curtains, headphones, sheet music, notes, a mug and labelled storage, with a clear focal point around the radio and soft sound-reactive indicators if feasible.

## 9.2 Radio interaction

The player physically approaches the radio and interacts with it. The character reaches toward the dial or control. The knob rotates or buttons depress where feasible. A brief tuning/static transition may play when changing stations, but should remain gentle and not annoying.

The music interface should show:
- Current channel or playlist.
- Track title.
- Play/pause state.
- Previous/next where supported.
- Volume control.
- A small station/playlist selector.
- A close button.

After the player selects a track or channel, the interface should close or become minimal so the player can enjoy the room. The music must continue as world audio.

Support play, pause, stop, next, previous and volume, keep the current selection visible, and prevent overlapping playback.

## 9.3 Music collection and moods

Provide several distinct, mellow Christmas listening moods, for example:

- Cozy Christmas jazz.
- Gentle piano Christmas.
- Soft orchestral winter themes.
- Vintage holiday swing at a restrained volume.
- Snowy village ambience.
- Traditional carol instrumentals.
- A gentle “Jingle Bells” arrangement.
- A warm instrumental version of familiar public-domain Christmas melodies.

Include “Jingle Bells” as a recognizable festive option, but use an original arrangement or a recording that is public-domain/appropriately licensed. The composition being public domain does not automatically make every recording public domain.

The new overall game soundtrack should be more distinctly Christmas-themed, gentler, warmer, and more relaxed than a generic upbeat loop. Music should support the cozy atmosphere rather than dominate it.

Use only original, public-domain, licensed or otherwise permitted audio; no commercial songs without rights. If real tracks cannot be bundled, build a working architecture with verified, clearly labelled original/permitted placeholder tracks.

## 9.4 Cross-room music behaviour

- Music must have a clear source and priority.
- Radio-room playback should not cause the global soundtrack to stack on top of it at full volume.
- Moving between rooms should use smooth fades/crossfades.
- Closing the radio room should handle playback according to the chosen design: either the radio is audible only nearby and fades with distance, or it remains selected as a personal music source if that is explicitly implemented.
- Avoid abrupt cuts and overlapping loops.
- Respect master, music, ambient, and sound-effects volume settings.
- Remember the player's last selected channel where appropriate.

## 9.5 NPC activity

An NPC may browse records, sit and listen, adjust a radio, or gently tap along to music. Do not make all NPCs dance constantly.

---

# 10. EVERGREEN DANCE HALL — CHRISTMAS DANCE ROOM

Create a cute, warmly decorated dance room where the player can express themselves and enjoy music.

## 10.1 Environment

Include:
- A small wooden or softly illuminated dance floor.
- Christmas garlands and fairy lights.
- A small stage or music console.
- Speakers appropriate to the aesthetic.
- A DJ/radio booth or vintage music controller.
- Seating around the edge.
- Coat hooks or a small entrance area.
- A mirror or decorative photo backdrop.
- Christmas tree and seasonal decorations.
- Warm lighting, subtle coloured lights, and a restrained festive glow.
- Clear space for character movement.

Avoid a nightclub look. This is a cozy village Christmas dance room, not a neon club.

Include beautiful ceiling details, soft spotlights, cozy corners and a small curated dance playlist.

## 10.2 Player interactions

- Enter through a physical door.
- Approach the music console.
- Select a music mood or track.
- Choose a dance emote from the emote wheel.
- Dance on the designated floor.
- Stop or change dance naturally.
- Sit and watch where appropriate.
- Take a photo/postcard pose if the photo feature is available.

The music selector should close after a selection so the player sees the room and character dancing.

Start and stop dancing from a clear interaction point, with graceful transitions into and out of dance mode, optional NPC participation and simple group moments. Dance animations must never move the player through furniture or walls.

## 10.3 Dance animation standards

Create a curated set of cute, readable dances:
- Gentle side-to-side sway.
- Happy little bounce.
- Simple two-step.
- Small twirl.
- Cozy hands-up celebration.
- Festive group sway if NPC or multiplayer support exists.

Each animation must blend into and out of locomotion gracefully. No skating/sliding feet unless the move intentionally requires it. Do not lock the player in a dance indefinitely; allow cancellation.

## 10.4 NPC dance behaviour

NPCs may dance occasionally, clap, sway, or watch. Their timing should be varied and not synchronized unnaturally unless the activity is a planned group dance.

---

# 11. CHARACTER EMOTES AND SOCIAL MOVES — PUBG-LIKE EXPRESSIVENESS, EVERMORE STYLE

The player should have a small expressive emote system inspired by the convenience of popular multiplayer games, but with Evermore's own cute, gentle visual identity. Do not copy proprietary animations or UI; create original movements.

## 11.1 Required emotes

Implement at minimum:

1. Friendly wave / hello.
2. Goodbye wave.
3. Handshake.
4. Thank you gesture.
5. Happy excited little jump.
6. Small clap.
7. Cute heart gesture.
8. Friendly bow or polite greeting.
9. Shy/embarrassed reaction.
10. Laugh or giggle.
11. Cheer / celebration.
12. Dance selection.
13. Sad or disappointed gentle reaction.
14. “Come here” beckoning gesture.
15. Pointing toward a nearby landmark or direction where appropriate.

Add optional variants only if the animation quality remains high.

Also required:
16. Friendly hug, with consent or where contextually appropriate.
17. Merry Christmas greeting.
18. Happy New Year greeting.
19. Sit / relax where appropriate.

Each emote has a distinct animation, clear icon/name and suitable feedback. NPCs respond contextually: wave back, clap, smile, greet, accept a handshake or hug warmly when suitable. Never force NPCs into impossible poses.

## 11.2 Emote wheel

Create a compact radial emote wheel or similarly intuitive selector.

Requirements:
- Easy to open and close.
- Clear illustrated icons or small character previews.
- Categorized emotes if necessary.
- No permanent obstruction of the game view.
- Keyboard/controller support consistent with current input architecture.
- Controller selection should not trigger the underlying world interaction accidentally.
- Closing the wheel should return control to the game.

## 11.3 Animation and state rules

- Emotes must not play while the character is in an incompatible state such as falling, being seated in a non-interruptible action, opening a door, or operating equipment.
- Some emotes may be interruptible; others should finish a short complete motion.
- Movement input should cancel or queue an emote predictably.
- Do not allow repeated input to stack multiple animations.
- Ensure hand and body motion is visible from both supported camera views where possible.
- Add gentle sound only when suitable; do not attach a loud sound to every gesture.

- Avoid snapping, foot sliding, body distortion and clipping; emotes must not bypass movement, collision or gameplay restrictions.
- If full-body animation assets are unavailable, build the best coherent animation with the existing rig and state the limitation honestly.

## 11.4 Handshake interaction

Handshake should be a contextual paired interaction, not a one-sided wave.

- Player approaches an NPC or another player where real multiplayer is supported.
- A handshake request is offered only within appropriate range.
- The other participant must be in an available state and accept where the interaction is social/online.
- Both characters align, reach, shake hands, and release.
- If the other participant is unavailable or declines, no awkward forced animation occurs.
- For NPCs, the NPC can respond automatically according to their behaviour.

Do not fake a handshake with a distant character.

## 11.5 Happy jump

Create a short, adorable jump of excitement with a proper anticipation, airborne, and landing phase. Include a subtle snow/footstep effect only where appropriate. It must not grant unintended movement distance or bypass collision.

---

# 12. CHARACTER SELECT, GENDER PRESENTATION AND HAIR CUSTOMIZATION BUG

The current reported bug must be fixed: changing the hairstyle is changing the character's face/skin colour instead of changing only the hair.

This is a data-binding/state-isolation defect and must be diagnosed, not patched visually.

## 12.1 Male and female character options

Allow the player to choose a male or female character presentation at the character selection/customization stage. Both options must be fully supported and visually polished.

Provide:
- Clear full-body preview.
- Smooth rotation.
- Front, side, and back views where the current camera supports it.
- Correct idle animation.
- Immediate preview updates.
- A clear confirmation/save action.
- Ability to return and edit later where the project supports customization.

Do not assume that selecting a different presentation should reset all appearance choices unless that is an explicit design rule.

Add a distinct male model/rig or properly designed variant (not a simple texture swap if the architecture supports more), with fitting hairstyles, facial appearance, proportions and outfits. Preserve the female character and all her options. Both share movement, emotes, interactions, camera and wardrobe logic; verify retargeting and clothing fit. Switching must not reset inventory, credits or progress.

## 12.2 Separate customization state

Store and update these independently:

- Character presentation/body rig.
- Skin tone.
- Face preset/details.
- Hair style.
- Hair colour.
- Eye appearance if supported.
- Outfit/clothing.
- Accessories.

Selecting hair must only change hair. Selecting hair colour must only change hair colour. Selecting skin tone must only change skin tone. Never reuse an array index or state key across unrelated customization categories.

## 12.3 Fix the hair/skin bug properly

- Trace the selection event from UI to state update to preview renderer.
- Inspect asset IDs, category IDs, model slot mapping, event payloads, and default values.
- Confirm that hair selection cannot mutate skin-tone, face, or body-rig state.
- Add regression tests for switching hair styles and colours while preserving face and skin tone.
- Verify the live preview after every selection.
- Verify the saved character after leaving and re-entering customization.

Do not simply change the label or thumbnail. The actual rendered character must change correctly.

- Verify hairstyle changes never alter eyes, eyebrows or clothing, and that selections persist after reopening the wardrobe and changing camera view.

## 12.4 Clothing preview

Preserve and expand the live 360-degree preview and existing curated presets. The player must see actual clothes on the model immediately, not select from a text list and discover the result later. Ensure male and female rigs have compatible clothing assets or clearly designed alternatives. Prevent obvious clipping and incorrect attachment points.

---

# 13. WORLD SIGNAGE, WAYFINDING AND LOCATION IDENTITY

The town needs charming, readable signs that help players understand where they are and where nearby places are.

## 13.1 Directional street signs

Add cute Victorian/Alpine direction signs at important intersections.

Examples:
- “Sugarplum Café →”
- “Old Bookshop ←”
- “Central Station ↑”
- “Frozen Lake →”
- “Whispering Woods ←”
- “The Hearth ↑”

Use only directions that match the actual map geometry. Do not invent inaccurate arrows.

Sign design should include:
- Readable lettering.
- Appropriate wood/paint/metal materials.
- Small snow caps where appropriate.
- Decorative but restrained Christmas details.
- Proper placement and scale.
- Lighting/readability at night.

Use consistent typography, icons and shapes, readable at real camera distance, with the same destination names in UI and world, and never obstructing the player or scenery.

## 13.2 Building name signs

Every important building should have a more beautiful and distinct sign above or beside its entrance. The sign should match the building identity, not be a generic floating label.

Examples:
- Sugarplum Café: warm pastry/café sign.
- Toymaker's Workshop: carved toy/workshop sign.
- Post Office: traditional postal emblem.
- Radio Parlour: vintage radio/music sign.
- Dance Hall: elegant festive lettering.

Use beautiful materials, lettering, trim, small ornaments and lighting; spell everything correctly; floating labels never replace physical signs.

## 13.3 Sign readability and UI rules

- Avoid oversized floating labels.
- Avoid labels covering the screen.
- Use world-space signs where possible.
- Ensure contrast and legibility.
- Do not show every building name persistently from all angles.
- Use contextual distance-based visibility if appropriate.

## 13.4 Map and directory

A compact in-world town directory may show landmarks and major locations. It must match the parchment aesthetic and reflect real map connectivity. Do not show fake directions or inaccessible destinations.

---

# 14. CENTRAL STATION AND RAILWAY — EXPANDED LOGIC AND PASSENGER EXPERIENCE

Preserve the current strict moving-train door lock. Extend the railway system carefully and fix pathing and collision issues.

## 14.1 Station waiting area

Every major station must have an appropriate waiting area with:

- Benches or seats.
- A readable arrival/departure timetable.
- Station name sign.
- Platform direction signs.
- A clock.
- Warm lamps.
- A covered waiting area where appropriate.
- Christmas decorations.
- Safe access to the platform.
- Clear boarding position markers that do not look like intrusive UI.

The timetable must reflect the actual train schedule/state. Do not show invented arrival times that do not correspond to the train system.

Show next arrival, destination, service state and platform inside the station as well as on the platform. Label simulated times as in-game schedule times. Add clock ticks, distant train sounds and arrival cues.

## 14.2 Train timetable

Display:
- Destination.
- Platform/track where relevant.
- Next arrival or departure.
- Current service status.

If trains operate on a deterministic schedule, calculate the displayed time from that schedule. If the system is event-driven, display the actual next event or a clear “Arriving” state. Never present a fake countdown.

## 14.3 Train route and physical geometry

The train must follow valid rail geometry and never:
- Pass through the Grand Christmas Tree.
- Cut through buildings.
- Clip through platforms or station walls.
- Cross pedestrian-only paths in a visually impossible way.
- Rotate sharply without track geometry.
- Travel off the rails.
- Spawn at an impossible position.

Implement route splines/path segments with suitable turning radius and train clearance. Validate the complete train length, not only its center point. The locomotive and carriages must follow the same route with correct spacing.

Preserve the existing four-station loop unless a better verified route is needed. Turning, braking and station alignment must be physically plausible; no corner cutting. Validate the route with actual geometry and collision, not visual inspection alone.

## 14.4 Tree and landmark safety clearance

Create explicit railway exclusion/clearance zones around:
- Grand Christmas Tree and its decorations.
- Building footprints.
- Platform structures.
- Bridges and other map landmarks.
- Pedestrian gathering areas.

If the existing track conflicts with a tree or structure, correct the route or adjust the non-approved conflicting prop placement carefully without damaging the approved composition. Never accept a train visibly passing through a tree.

## 14.5 Player movement near tracks

The player must not casually walk onto active rails or through a moving train. Define safe pedestrian boundaries and station crossing points. If a crossing is intended, make it explicit, visible, and logically protected. Do not let a hidden collider block normal walking routes.

Use collision, barriers, platform boundaries, warning cues and safe boarding zones; the player must never be trapped by the train.

## 14.6 Boarding and exiting

- Board only at valid stations/platforms.
- Train must be fully stopped.
- Correct carriage door opens.
- Character uses the proper entry animation.
- Player becomes constrained to the carriage interior while moving.
- Player cannot exit while moving.
- Exit is available only at a valid station after the train stops and the door opens.
- Character exits at the correct platform position.
- Do not teleport from the moving train into the world.

## 14.7 Train interior view

Every passenger should see the exterior world moving correctly through the windows. Use a view tied to the train's location and motion, not a static image. Keep window frames, seating, warm lighting, wooden details, luggage, and passenger movement visually coherent.

## 14.8 Train NPCs and sounds

Passengers should sit, look outside, stand when appropriate, and board/leave at valid stops. Add arrival bell, whistle, doors, wheel rhythm, interior rumble, rail clatter, and station ambience with correct distance/indoor attenuation.

---

# 15. SNOW GLOBE PRE-GAME INTERACTION — SHAKE IT BEFORE ENTERING

The snow globe must be interactive before the player enters the town. This is a key part of the magic and must not be replaced by a simple static opening screen.

## 15.1 Pre-entry presentation

The globe is shown as a complete object with visible glass, base, miniature village, tree, buildings, and snow interior. The player should be able to inspect it before entering.

## 15.2 Rotate and inspect

Allow mouse/touch drag or the project's supported input to rotate the globe gently. Rotation should feel smooth and should not make the globe appear to detach from its base. Respect reasonable limits and camera composition.

## 15.3 Shake interaction

Allow the user to shake the globe through an intuitive gesture/input. Show:

- The globe itself responding with a subtle physical shake/tilt.
- Snow particles swirling inside the actual glass volume.
- Particles responding to the direction and intensity of the shake.
- Snow gradually slowing and settling under gravity.
- Particles accumulating naturally on appropriate miniature surfaces where supported.
- A satisfying but restrained sound/visual response.

Do not merely overlay more snow on the screen. The particle behaviour must convincingly belong inside the globe and be constrained by its volume.

Add subtle glass highlights, a beautiful base and sounds for shaking, snow movement and settling. Use real animated scene elements, not a static image or opacity overlay. The village stays coherent, motion is damped with no runaway, and Start/Continue stays accessible: the intro never traps or delays the player.

## 15.4 Globe interaction state

States may include:
- Resting.
- Being inspected/rotated.
- Shake detected.
- Snow swirling.
- Snow settling.
- Ready to enter.

Repeated shakes should behave naturally and not create uncontrolled particle counts or performance problems.

## 15.5 Entering the town

The player must intentionally choose to enter. The globe interaction should transition smoothly into the town experience. The pre-game shake must not accidentally trigger entry. Preserve the successful current entry cinematic.

---

# 16. OVERALL GAME SOUNDTRACK AND AUDIO DIRECTION

The user wants the main game music changed to something more clearly Christmas-themed, softer, and more mellow.

## 16.1 Main soundtrack

Replace or refine the current default music after inspecting the actual track. The new musical identity should be:

- Warm.
- Clearly Christmas-themed.
- Gentle and mellow.
- Cozy rather than loud or overly cheerful.
- Suitable for long play sessions.
- Consistent with the illustrated Victorian/Alpine world.

Possible sound palette: soft piano, celesta, gentle bells, warm strings, light brushed percussion, subtle acoustic textures, and restrained orchestral colour.

Include a gentle “Jingle Bells” option. Use an original arrangement or properly licensed/public-domain recording. Verify the recording rights; do not assume a familiar melody makes every recording free to use.

## 16.2 Music layering

- Main town music should not fight location-specific ambience.
- Interiors may have their own musical identity.
- The Radio Parlour can take audio focus while active.
- Dance Hall music should be localized to that room.
- Moving through doors should change sound naturally.
- Use smooth fades/crossfades.
- Avoid simultaneous full-volume loops.

- Add ambience per place: outdoor wind, snow, distant town and bells; café cups, espresso machine and gentle chatter; workshop paper, ribbon and tools; Hearth fire crackle; station clock, train and bell; snow and accessory sounds; gift paper, ribbon and reveal sounds; restrained emote sounds.
- Use seamless loops and spatial attenuation where supported.

## 16.3 Audio controls

Provide master, music, ambient, and effects volume controls. Save preferences where the existing settings system supports it. Ensure sound can be muted. Do not make every interaction loud.

Prevent duplicate overlapping audio, sudden volume spikes and harsh or repetitive sounds.

---

# 17. CHARACTER, NPC AND WORLD ANIMATION QUALITY

All characters must feel physically connected to their actions.

## 17.1 Player animations

Ensure transitions for:
- Idle.
- Walk/run.
- Turn.
- Stop.
- Door reach/open/close.
- Pick up.
- Carry.
- Place.
- Hand over gift.
- Receive gift.
- Write letter.
- Fold/seal/post letter.
- Sit/stand.
- Drink/eat.
- Radio controls.
- Emotes.
- Dance.
- Skating if already supported.
- Train boarding/exiting.
- Globe interaction where represented by the character.

## 17.2 NPC animation and routines

NPCs must have location-appropriate routines, not random idle animation changes. Shopkeepers operate their counters, baristas use equipment, post workers sort mail, workshop helpers carry gifts, train passengers board and sit, and radio-room visitors listen to music.

## 17.3 Physical alignment

Hands should meet handles, cups, letters, gifts, knobs, tools, and other objects as closely as the rig permits. Feet should align with the floor. Characters should face the object they interact with. Avoid floating, sliding, clipping, and abrupt teleportation.

## 17.4 New Year and Christmas social moments

- NPCs can be greeted with Merry Christmas and Happy New Year and answer contextually.
- A New Year celebration area may have festive lights, gentle fireworks or confetti, countdown ambience and group cheering.
- Add warm social interactions and photo-worthy moments.
- Fireworks are never excessively loud or overwhelming, and seasonal events never break gameplay or run indefinitely in a heavy loop.

---

# 18. GLOBAL PHYSICS, COLLISION, NAVIGATION AND WORLD RULES

This section is mandatory across the entire town and every interior.

## 18.1 Player collision

The character must not:
- Walk through walls.
- Walk through closed doors.
- Walk through shop counters.
- Walk through tables, chairs, shelves, or large props.
- Walk into the fireplace flame or hearth collision zone.
- Walk through trees, poles, or large decorations.
- Walk through the train.
- Walk on active railway tracks unless there is a deliberate safe crossing.
- Walk across water or invalid frozen-lake edges.
- Enter buildings through walls.
- Pass through locked or inaccessible doors.

- Fall through the floor or become stuck in corners, doors or furniture.
- Reach indoor interactables through solid exterior walls or trigger interactions from unreasonable distances.
- Board a train with closed doors or while it moves.

## 18.2 Navigation quality

- Use reasonable collision shapes aligned with visible geometry.
- Keep doorways and ordinary paths navigable.
- Avoid giant invisible colliders.
- Define work zones and staff-only areas clearly.
- Prevent NPCs from walking through furniture and other NPCs.
- Use valid navigation routes for the train and walking NPCs.

- Door collision updates when doors open and close; collision layers and masks are consistent.
- No collision on purely decorative non-solid objects unless intentional; smooth movement and camera.
- Test every entrance, interior boundary, station edge, track area and major furniture arrangement in both FPP and TPP.
- Never solve problems by boxing the player in or blocking whole areas.

## 18.3 World interactions

Objects should have clear interaction radii, line-of-sight or wall-blocking logic where appropriate, and valid interaction states. Do not allow a player to use a vending machine through a wall or give a gift to an NPC across the room.

## 18.4 Moving vehicles

The player must not pass through a moving train or exit it mid-route. The train must not pass through static world geometry. Vehicle collision and clearance must consider all carriages and the full train length.

---

# 19. UI/UX — SMALL, CUTE, CONTEXTUAL, NEVER IN THE WAY

Keep the approved parchment-inspired design language and restrained interface.

- Use contextual prompts near relevant objects.
- Do not leave large fixed labels over the bottom of the screen.
- Do not cover the globe or important character actions.
- Menus should be compact and readable.
- After a confirmed selection, close the menu when the player should observe a physical sequence.
- Use brief, subtle status messages rather than large permanent panels.
- Provide useful feedback for invalid actions without spamming.
- Keep interactions consistent across café, gift shop, Post Office, vending machines, radio, and station.
- Support the project's actual input methods and avoid accidental double activation.

- Every interface belongs to the Evermore world: consistent typography and icons, warm parchment/ivory surfaces, restrained gold, deep green/cranberry details, clear hierarchy and generous spacing.
- Beautiful buttons with hover, focus, pressed and disabled states; smooth, restrained transitions.
- Clear success, error, loading and insufficient-credit states.
- Readable text, strong contrast, responsive layout; no tiny labels, oversized modals or fake controls.
- Shop, wrapping, code redemption, radio, timetable, emote wheel, wardrobe and inventory must be intuitive and complete.

---

# 20. INVENTORY, ITEMS AND STATE CONSISTENCY

All carried and collected items must have a consistent representation and lifecycle.

Examples:
- Gift boxes.
- Opened gift contents.
- Drinks.
- Desserts.
- Letters.
- Wish cards.
- Collectible ornaments.
- Purchased market items.

Each item should have a stable type/ID and appropriate states such as available, held, placed, delivered, consumed, opened, redeemed, or archived.

Do not create separate incompatible inventories for each feature. Reuse the existing item/inventory model where possible. Do not allow duplicates through rapid clicking, retries, scene transitions, or network latency.

The inventory clearly shows unwrapped gifts, wrapped gifts, tags/messages, keepsakes, snowman accessories and other collectibles, each with name, icon, description, quantity and actions.

Credits, purchases, rewards, inventory and codes share one source of truth. Use atomic transactions for spending and reward grants where supported; prevent double-spend, replay and race conditions; never grant twice; keep private codes private; the UI reflects the actual resulting state. If persistence is unavailable, document session-only behaviour and implement the best safe local architecture.

---

# 21. SOCIAL AND ONLINE BOUNDARIES

The current roadmap includes future account, personalization, private gift, Footprints, live presence, shared Hearth, and chat functionality. Preserve those boundaries.

- Local NPC gift-giving should work now.
- Local gift wrapping and gift opening should work now.
- Local letter writing/reading should work now.
- Local wish collection and vending-machine flows should work now.
- Recipient code redemption should use the existing secure backend if available; otherwise provide a clearly labelled local implementation and document the server dependency.
- Real cross-player gift delivery, private inbox delivery, live handshake with another player, and shared dance-room presence must only be claimed when authenticated multiplayer services genuinely support them.

Do not create fake remote players or pretend a local NPC is another user.

---

# 22. TECHNICAL IMPLEMENTATION RULES

1. Inspect before editing.
2. Reuse the current engine and existing architecture.
3. Preserve working modules and IDs.
4. Avoid unrelated dependency installations.
5. Avoid unnecessary backend additions.
6. Keep UI state separate from world simulation state where the architecture requires it.
7. Keep item ownership, credit transactions, gift claims, and mail permissions validated by the trusted service when online.
8. Make actions idempotent where possible to prevent duplicate orders, gifts, credit deductions, and mail.
9. Handle loading, errors, and unavailable services gracefully.
10. Maintain performance with reasonable particle limits, NPC update rates, audio pooling, and scene loading.
11. Do not use placeholder assets for final completion unless explicitly identified and approved.
12. Do not overwrite user work or destroy existing assets.
13. Keep a recoverable history using the repository's existing version-control workflow where available.
14. Do not publish, deploy, or spend external credits without authorization.

15. Keep frame rate stable on supported devices using instancing, batching, LOD, texture sizing and asset reuse, without visibly degrading the art direction unless justified.
16. Avoid excessive dynamic lights, particles, transparent layers and geometry; bound and clean up particle effects.
17. Dispose of resources and listeners; prevent audio leaks, surviving timers and duplicate WebSocket listeners.
18. Maintain TypeScript correctness, modular architecture and safe server validation.
19. Test keyboard/mouse and any supported controller/touch input.

---

# 23. MANDATORY EXECUTION ORDER

Work in the following order, adapting only when a technical dependency requires it. Make parallel improvements only when dependencies are clear. Do not stop at a milestone boundary if the next is feasible, and never silently defer major requirements. Preserve already-complete systems and skip rebuilding them, but still verify them.

## Milestone A — Reconciliation and shared foundations

- Full repository audit and baseline (screenshots, tests, state map).
- Requirement traceability matrix.
- Permanent execution ledger.
- Interaction state model.
- Reusable physical door system.
- Inventory/item lifecycle audit.
- Credit and transaction audit.
- Audio manager and zone audit.
- Collision/navigation audit.
- Avatar customization bug diagnosis.

## Milestone B — Core player correctness

- Fix hair/skin state isolation.
- Add male/female character presentation.
- Validate live wardrobe preview.
- Implement emote framework and initial required emotes.
- Correct global collision and movement defects.
- Fix train route safety.
- Fix state consistency and inventory/economy foundations.

## Milestone B2 — Existing world art transformation

- Upgrade every existing location (Section 2.4), signage, station and exterior.

## Milestone C — Core gifting and mail

- Complete gift shop and packaging flow.
- Complete gift opening flow.
- NPC gift hand-over and reactions.
- Gift placement under the tree.
- Recipient-specific code claim flow.
- Complete letter composition and physical preparation.
- Mail posting and receiving.

## Milestone D — Credits and vending attractions

- Credit wallet integration.
- Wish vending machine.
- Three-size random gift vending machine.
- Dispensing, pickup, inventory, opening, and NPC gifting.
- Transaction and duplicate-spend validation.

## Milestone E — New destinations

- Radio Parlour.
- Evergreen Dance Hall.
- Wish & Wonder Arcade.
- Winter Conservatory.
- Christmas Market.
- Photo Atelier/Postcard Booth.
- Snowman-Making Garden.
- Optional discovery nook and other high-value locations where suitable.

## Milestone F — Railway, town navigation and globe

- Station waiting rooms and seating.
- Accurate train timetable.
- Track/landmark clearance, especially the Grand Tree.
- Full train geometry and route validation.
- Train window scenery and station-only exit.
- World directional signs and building signs.
- Pre-entry globe rotation/shaking and internal snow response.

## Milestone G — Audio and atmosphere

- Mellow Christmas main soundtrack.
- Jingle Bells arrangement with cleared recording rights.
- Radio playlists.
- Dance Hall music.
- Audio zones and crossfades.
- Activity-specific sound synchronization.

## Milestone H — Full integration and regression

- Cross-system gift/inventory integration.
- NPC routine integration.
- Door and interior regression.
- Camera/lighting regression.
- Build/runtime/API checks.
- Complete in-game acceptance tests.
- Update evidence and ledger.
- Actual browser inspection, screenshots, bug fixing and final playable release candidate.

---

# 24. ACCEPTANCE TESTS — END-TO-END SCENARIOS

A feature is not VERIFIED COMPLETE until its relevant scenario passes in the actual running game.

## 24.1 Gift shop scenario

- Enter shop by physically opening the door.
- Browse catalogue.
- Inspect a gift.
- Choose wrapping and tag.
- Confirm order.
- Verify catalogue closes.
- Watch cashier/staff retrieve and package item.
- Watch paper, ribbon, bow, and tag steps.
- Receive the finished physical gift.
- Carry it.
- Give it to an NPC.
- Verify NPC reaction and gift consumption from inventory.

## 24.2 Gift opening scenario

- Obtain an unopened gift.
- Place it or hold it.
- Start opening.
- Observe ribbon/paper/box sequence.
- Reveal actual reward.
- Verify reward enters inventory.
- Attempt to reopen/reclaim and verify no duplication.

## 24.3 Tree code scenario

- Approach recipient gift station.
- Enter a valid test code.
- Verify server/local validation appropriate to the implementation.
- Verify claim is assigned correctly.
- Retrieve and open gift.
- Try the same code again and verify it cannot be redeemed twice.
- Try an invalid code and verify safe feedback.

## 24.4 Letter scenario

- Sit at writing desk.
- Choose stationery.
- Write message.
- Confirm and close text interface.
- Watch fold/envelope/stamp/seal steps.
- Post letter physically.
- Verify outgoing state.
- Receive a test letter through the supported inbox.
- Retrieve, open, read, close, and revisit it.
- Verify ownership and no unauthorized access.

## 24.5 Wish machine scenario

- Check credit balance.
- Approach machine.
- Confirm cost.
- Purchase wish.
- Verify UI closes.
- Watch machine dispense card.
- Retrieve card.
- Read wish.
- Verify balance and journal state.
- Attempt rapid double activation and verify no duplicate spend/reward.

## 24.6 Gift vending scenario

- Test Small, Medium, and Large options.
- Verify each displays its configured cost.
- Confirm purchase.
- Watch correct-size box dispense.
- Retrieve box.
- Open it.
- Verify actual valid reward and balance deduction.
- Test insufficient credits and double-click protection.

## 24.7 NPC gift scenario

- Carry eligible gift to NPC.
- Trigger gift prompt within range.
- Complete paired hand-over animation.
- Observe unique response.
- Verify gift is removed from inventory.
- Attempt to give same gift again and verify prevention.

## 24.8 Radio scenario

- Enter Radio Parlour.
- Open/activate radio physically.
- Choose a playlist/track.
- Verify interface closes or becomes minimal.
- Hear correct music.
- Change track and verify smooth transition.
- Adjust volume.
- Leave room and verify zone behaviour/no stacked music.

## 24.9 Dance scenario

- Enter Dance Hall.
- Choose music.
- Use multiple dances.
- Cancel dance with movement.
- Verify no sliding, animation lock, or input conflict.
- Observe NPCs behaving naturally.

## 24.10 Emote scenario

- Test wave, handshake, thank-you, happy jump, clap, heart, bow, and dance.
- Confirm each animation is visible and correctly aligned.
- Confirm incompatible states block or safely queue emotes.
- Verify emote wheel opens/closes without activating world objects accidentally.

## 24.11 Avatar scenario

- Select male presentation.
- Change hairstyle.
- Verify skin tone and face remain unchanged.
- Change hair colour.
- Verify only hair colour changes.
- Change skin tone deliberately.
- Verify only skin tone changes.
- Save and reload.
- Repeat for female presentation.
- Verify the preview and actual in-world avatar match.

## 24.12 Train scenario

- Sit in station waiting area.
- Check timetable against actual train state.
- Watch train arrive.
- Board correctly.
- Observe moving exterior scenery from windows.
- Attempt to exit mid-route and verify impossible.
- Confirm train does not collide with the Grand Tree or buildings.
- Stop at station.
- Exit only after safe stop and open doors.

## 24.13 Snow globe scenario

- Inspect globe before entry.
- Rotate it.
- Shake it.
- Observe globe motion and internal snow swirl.
- Observe snow settling.
- Shake more than once and verify stable performance.
- Enter town intentionally.
- Verify approved cinematic transition remains intact.

## 24.14 Wayfinding scenario

- Follow directional sign from a major intersection.
- Verify arrow points to the correct reachable location.
- Confirm each major building has the correct attractive sign.
- Verify signs are readable and do not obstruct gameplay.

## 24.15 Complete player journey

Also test one continuous journey, not isolated buttons: snow globe and shake → start → choose and customize character → follow signs → café order → workshop wrapping → buy a random gift and check inventory → give it to an NPC → redeem a tree code (then try invalid and used codes) → radio → dance → emotes and hug → build a snowman with scarf and hat → station, timetable, ride and exit → check train clearance and collisions → visit all other locations → restart/reload and verify the persistence the project actually promises. For each step record expected behaviour, actual result and evidence.

---

# 25. QUALITY GATES AND DEFINITION OF DONE

## 25.1 Functional gate

The feature works end-to-end, including state changes, repeatability, failure states, and integration with inventory/currency/server where applicable.

Cover success, cancellation, invalid input, failure and edge cases.

## 25.2 Visual gate

The feature is inspected in the actual game. It matches the approved aesthetic, uses appropriate assets, and has correct scale, placement, lighting, and readability.

Inspect at real player camera angles: no clipping, placeholders, broken layout or unfinished presentation.

## 25.3 Animation gate

The character/NPC visibly performs the action. The animation is aligned with the object and transitions cleanly.

## 25.4 Audio gate

Correct sounds are triggered at the correct time and mixed appropriately with the location ambience/music.

## 25.5 Collision gate

The player, NPCs, objects, and train respect physical boundaries. No obvious clipping, ghosting, wall traversal, tree collision, or invalid rail movement remains.

## 25.6 Regression gate

Previously approved functionality still works. Snow globe, snow, exterior town, camera, parchment UI, café, sleigh, and other preserved systems have not been damaged.

## 25.7 Evidence gate

Record actual test results and useful screenshots/video evidence where available. A test that was not run must not be reported as passed.

## 25.8 Player experience gate

A real player can understand and complete the flow without confusing or misleading feedback. If any gate is unverified, do not label the requirement fully complete.

---

# 26. COMPLETION REPORT FORMAT

At each milestone, report:

**Milestone:** Name and task IDs.

**Verified complete:** Exact requirements implemented and tested.

**Implemented but unverified:** Exact requirements and missing evidence.

**Not started/in progress:** Exact remaining tasks.

**Blocked:** Exact external dependency and feasible local alternative.

**Regression results:** What existing systems were rechecked.

**Build/runtime/tests:** Actual results, not assumptions.

**Ledger:** Updated path and counts.

Do not write “EVERMORE is complete” while any in-scope task remains incomplete or unverified.

## Final delivery report

Deliver actual repository changes and, whenever supported, a playable build the user can open and test. The final report includes:

1. Every existing location upgraded and what changed.
2. Every new location and its complete interaction loop.
3. Gift shop, wrapping, NPC gifting and gift-code details.
4. Customization fix and male character status.
5. Emotes and animation status.
6. Snow globe interaction status.
7. Audio and music status, with licensing/rights basis.
8. Train route, timetable and collision verification.
9. Player collision and movement verification.
10. Inventory, credits and persistence behaviour.
11. Actual build and test commands with real results.
12. Browser screenshots or other visual evidence.
13. Complete gameplay walkthrough results.
14. Known bugs, blockers and unfinished requirements.
15. Exact playable build or deployment link, only if actually built, opened and verified (deployment still requires authorization).

If a required test cannot be performed, state the precise limitation and the remaining manual test.

---

# 27. STRICT CONTINUATION PROTOCOL

After each milestone, read the ledger and continue to the next highest-priority incomplete in-scope task. Do not ask the user to select the next task. Do not stop after a report. Do not spend time re-auditing already verified work unless a regression or dependency requires it.

If the session or context is about to end:

1. Save all changes.
2. Update the ledger.
3. Record the exact next task ID.
4. Record relevant files and current state.
5. Record any failing tests or known defects.
6. Write explicit resume instructions.

On the next session, resume from the ledger, not from memory and not from scratch.

---

# 28. FINAL CREATIVE DIRECTION — THE “WOW” STANDARD

Imagine a player entering Evermore on a quiet winter evening.

Before entering, they hold and gently shake the snow globe. The miniature village moves inside the glass and the snow swirls around the tiny rooftops before settling. They enter the world.

The new mellow Christmas soundtrack welcomes them. They see warm windows, cute signs pointing to the café, station, lake, radio room, and market. They walk without clipping through props. A train passes along its proper route, safely clear of the Grand Tree.

They open the café door by reaching for its handle. They order hot chocolate. The menu closes. They watch the barista prepare it using the espresso/hot-chocolate station, then receive the cup. They sit beside the window.

They visit the gift shop. They choose a present and wrapping. The catalogue closes. The shopkeeper retrieves the item, wraps it, ties the ribbon, adds a tag, and hands it over. The player gives it to a friendly NPC, who receives it with a delighted reaction.

At the Grand Tree, they enter a personal gift code. Their own present appears. They pick it up and open it with a satisfying little sequence.

They use a wish machine and receive a beautifully illustrated wish card. They choose a small, medium, or large mystery present from the other vending machine using earned in-game credits. They retrieve and open the box.

They visit the Post Office, sit down, write a letter on pretty stationery, fold it, seal it with wax, stamp it, and post it. Later, a letter arrives for them and they physically retrieve it.

They go to the Radio Parlour, choose a gentle Christmas playlist, and listen by the window. Then they visit the dance room, perform a cute happy dance, wave hello to someone, offer a handshake, and do a little excited jump.

They take the train from a warm station waiting room, check the real arrival board, sit by the window, and watch the snowy village pass. The train stops at the correct station. They leave only after it has stopped.

The player returns to The Hearth, opens the door, lights the fire, hears the crackle, sits down, and feels that the world is alive around them.

**That is the standard.** Not a sequence of buttons. Not a pretty mock-up. A complete, coherent Christmas world where the details matter.

## Go beyond the checklist

Add delightful, coherent details that fit the world, have a purpose and can be finished to a high standard (no filler): a hot chocolate stand with steaming cups, a postcard/photo booth, a tiny bookshop with fireplace nook, a snow-globe maker's workshop, a village notice board with daily events, a keepsake collection shelf, a bell tower or clock, a New Year square, hidden seasonal surprises and collectible ornaments, NPCs who notice outfits, gifts or greetings, photo moments by the tree, train or fireplace, chimney smoke, window glow, swaying garlands, fluttering paper, turning signs, falling snow and lantern movement.

## The final standard

Evermore should feel like stepping inside a living Christmas storybook: deeply cozy, exceptionally detailed, visually cohesive, welcoming, full of meaningful activities, social and expressive, easy to understand, technically reliable, rich in small discoveries, and memorable enough that players return.

Every gift should feel special. Every location should feel loved. Every interaction should have satisfying feedback. Every character should feel expressive. Every street should feel like part of a real village. Every system should connect to the others.

**Do not deliver a checklist of promises. Deliver the implemented experience. Do not stop at “it works.” Make it delightful. Do not call it 1000/1000 unless the evidence supports the claim.** Take the time required; prioritize completeness, cohesion, beauty, reliability and a genuinely magical player experience.

---

# FINAL COMMAND TO THE DEVELOPMENT AGENT

Read this entire specification and reconcile it with the actual EVERMORE repository and all approved prior requirements.

Create the permanent execution ledger and a granular requirement traceability matrix. Then implement the complete in-scope work incrementally. Preserve the approved visual identity and all functioning systems. Do not omit, silently simplify, or self-defer requirements. Do not stop at an audit or plan. Do not claim completion without passing the relevant end-to-end acceptance tests and inspecting the actual running game.

**The target is not a prettier demo. The target is a complete, charming, coherent, deeply interactive EVERMORE experience.**

**Every requirement needs an ID. Every feature needs an implementation. Every implementation needs verification. Every remaining gap must stay visible in the ledger. Continue until the full in-scope specification is verified.**
