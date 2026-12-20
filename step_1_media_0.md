# EVERMORE
## ZERO-TO-ONE-HUNDRED GREENFIELD GAME CREATION MASTER PROMPT
### The Victorian Alpine Christmas Snow Globe

**Project type:** Complete greenfield 3D game and social-world creation  
**Primary visual authority:** The attached image, `EVERMORE_VISUAL_REFERENCE.webp`  
**Target experience:** Premium stylized full-3D third-person Christmas exploration and cozy social life simulation  
**Primary platforms:** Desktop web and mobile web  
**Working title:** EVERMORE — A Little World of Christmas Magic

![MANDATORY VISUAL REFERENCE — reconstruct the globe and the village it contains, not the reference board layout](EVERMORE_VISUAL_REFERENCE.webp)

> **Attachment rule:** This image is embedded here and is also supplied as a separate file in the prompt package. Treat it as the binding visual source of truth throughout the entire build.


---

# READ THIS FIRST — THE MOST IMPORTANT INSTRUCTION

You are being asked to create EVERMORE **from absolute zero**. Assume that no game, codebase, scene, model, asset library, backend, database, UI, or existing implementation has been created. Do not talk about preserving an existing project. Do not assume that a previous prototype exists. Create the complete project structure, choose and configure the technology, build the world, implement the gameplay, connect the required services, and bring the project to a genuinely playable, testable state.

The attached reference image is the **primary and binding visual source of truth**. Study the actual image before designing anything. The goal is to reproduce the visible snow-globe world as faithfully and closely as possible, then turn that exact visual world into a fully explorable, functioning 3D game.

Do not interpret the reference as a loose mood suggestion. Do not create a merely similar generic Christmas village. Match its distinctive composition, overall silhouette, architectural language, density, landmark placement, roof shapes, lighting, palette, materials, snow coverage, miniature-world charm, and emotional atmosphere to the greatest practical degree. Where the image clearly shows a feature, reproduce it. Where a surface or detail is hidden or too small to read, invent only the minimum detail needed to complete it, and ensure that the invented detail is consistent with the reference.

The reference is a design presentation sheet containing a large central snow-globe image and smaller supporting panels. **Do not reproduce the presentation sheet, its text panels, borders, labels, typography, or collage layout as the game.** Extract the actual world and the design language shown in the panels. The deliverable is a living 3D game world, not a poster, mood board, static render, diorama screenshot, or non-interactive scene.

The world must exist in two connected forms:

1. **Outside the globe:** a beautiful, physically convincing, antique Christmas snow globe that can be inspected and manipulated from the outside. Its silhouette, glass dome, ornate base, front medallion, and burgundy bow must closely match the reference.
2. **Inside the globe:** the same miniature village, faithfully reconstructed in three dimensions and then expanded into a full-size, freely explorable third-person world. The playable world must be spatially and visually continuous with the miniature visible from outside. It must not become a different village after the camera enters.

The player should feel that they are entering the exact little world they were admiring through the glass.

---

# 1. CREATIVE NORTH STAR AND NON-NEGOTIABLE DESIGN RULES

## 1.1 The intended feeling

EVERMORE is an intimate, enchanting, densely detailed Victorian Alpine Christmas village preserved inside an antique snow globe. It should feel like a handcrafted European Christmas miniature that has magically come alive. It is cozy and luxurious without becoming ostentatious; adorable without becoming childish; richly detailed without becoming visually noisy; magical without becoming generic fantasy.

The emotional vocabulary is:

- Nostalgic classic Christmas.
- Warm windows on a cold winter evening.
- A tiny European Alpine town with extraordinary craftsmanship.
- Victorian architecture and antique ornamentation.
- A lovingly assembled miniature world.
- Dense but legible exploration.
- A sense of shelter, wonder, discovery, and belonging.
- A place players want to revisit even when they have no task to complete.

## 1.2 Five visual pillars

1. **Victorian Alpine architecture:** steep roofs, gables, dormers, towers, decorative timber, stone bases, ornate windows, chimneys, balconies, and carefully differentiated building silhouettes.
2. **Handcrafted miniature construction:** the town looks composed and assembled by a skilled model maker, not generated as a random landscape. Tiny details are deliberate, coherent, and scaled consistently.
3. **Classic Christmas decoration:** evergreen garlands, wreaths, ribbons, bells, warm lights, glass ornaments, market stalls, gifts, lanterns, and traditional festive colors.
4. **Cinematic winter lighting:** cool blue-violet snow and night ambience contrasted with amber-gold windows, lanterns, shop interiors, and the central Christmas tree.
5. **Premium stylized 3D:** readable, beautiful geometry and materials with a storybook sensibility. It is not flat illustration, generic low-poly, toy-plastic CGI, or photorealistic military-game art.

## 1.3 Non-negotiable rules

- The supplied reference image outranks generic design trends and the AI's personal preferences.
- Do not redesign the village into a different aesthetic.
- Do not replace the Victorian Alpine language with Scandinavian minimalism, modern cabins, fantasy castles, cyberpunk, generic cartoon houses, or an unrelated theme-park style.
- Do not enlarge the map until it becomes empty. The world must remain compact, dense, and rewarding.
- Do not use unrelated asset packs with visibly inconsistent styles.
- Do not use a single beautiful static render as a substitute for a real game.
- Do not make buildings look enterable if they are only decorative shells. Clearly distinguish accessible interiors from visual-only structures.
- Do not fake multiplayer, gift delivery, train travel, character interaction, or private data visibility.
- Do not expose private gifts or messages to other players, even temporarily through client-side payloads.
- Do not claim a feature is complete unless it works and passes its acceptance checks.
- Do not stop after creating a plan, mood board, graybox, or prototype. Continue through the defined implementation phases until the agreed playable scope is delivered or a real external blocker is clearly documented.

---

# 2. FORENSIC READING OF THE REFERENCE IMAGE

Before modeling, create a short internal reference breakdown and use it as the visual checklist for every later milestone. The following observations describe what must be translated into the game.

## 2.1 The snow globe silhouette

The reference shows a large, nearly spherical transparent glass dome. The dome is broad and visually dominant, with a slightly flattened contact area where it meets the base. It has a pronounced curved silhouette, visible edge reflections, soft refraction, and a high-quality glass appearance. The globe is presented at a slightly elevated three-quarter viewpoint, making the village readable while preserving the impression that it is enclosed in glass.

The dome must not look like a simple transparent sphere with a blue outline. It needs convincing thickness, reflections, refractive distortion, subtle highlights, and carefully controlled transparency so the village remains readable. Avoid excessive mirror-like reflections that hide the interior.

## 2.2 The antique base

The base is a substantial dark, warm, antique platform. It is not a plain cylinder. It has layered wooden and bronze/brass-colored ornamentation, carved decorative trim, inset details, a broad foot, and a crafted presentation-object quality. The front center contains a round decorative medallion with a snowflake-like Christmas motif. A large burgundy-red velvet bow is attached at the front, with sculpted loops and hanging tails.

The base should feel like a treasured heirloom music-box or antique snow-globe base. Its materials should read as dark polished wood, aged bronze, antique brass, and velvet—not cheap plastic or flat brown paint.

## 2.3 The miniature town composition

The central image presents a compact, densely arranged European Christmas village inside the globe. It is not a sparse forest with a few houses. The town is packed with distinct buildings, streets, small open spaces, lights, trees, and recognizable landmarks.

Reconstruct the following composition as closely as the image allows:

- A large Christmas tree anchors the central square and acts as the primary focal point.
- A tall, narrow clock tower rises above the roofline near the center-right/rear portion of the town. It is a strong vertical landmark and must remain visually prominent.
- A dramatic Alpine mountain ridge forms the distant backdrop behind the village, with snow-covered peaks and dark evergreen forest shapes.
- Rows and clusters of tightly grouped Victorian/Alpine buildings surround the central square. Their varied rooflines create a rich town silhouette.
- A railway and vintage steam train are visible along the elevated/rear portion of the village, contributing a strong horizontal line and a sense of activity.
- A small fountain or ornamental plaza feature appears toward the right/front portion of the town.
- Small market stalls and striped festive awnings sit in the foreground and around the central square.
- Snow-covered pine trees punctuate streets, open spaces, and the edges of the village.
- Narrow curving streets and pathways connect the architecture; the town should feel walkable and organically composed.
- Warm window light is visible throughout the buildings, making the town glow from within.
- Small decorative objects, street lamps, snowmen, gifts, and festive details make the miniature feel inhabited.

The exact back and hidden sides of the miniature are not fully visible in the reference. Complete them conservatively using the same architecture, palette, materials, density, and composition logic. Do not invent a different district or a large new landmark that changes the silhouette.

## 2.4 Architecture shown in the supporting panels

The smaller reference panels demonstrate the intended architectural language and asset treatment. Translate that language into the playable town:

- Steep Alpine and Victorian roof pitches with thick snow caps.
- Distinctive gables, dormers, chimneys, small towers, and varied roof elevations.
- Multi-story European shopfronts and townhouses with warm illuminated windows.
- Timber framing, stone foundations, brick or plaster walls, carved trim, and dark wooden beams.
- Small, carefully detailed storefronts and street-facing facades.
- Traditional street lanterns and signposts.
- Detailed evergreen trees, market kiosks, snowmen, and miniature environmental props.

Buildings must be individually designed within a consistent architectural family. Repetition must be avoided, but the town must still look like one place.

## 2.5 Color and lighting visible in the reference

The image is dominated by deep winter blues, charcoal-brown architecture, snow whites, dark evergreen, warm amber windows, golden streetlights, burgundy accents, and restrained red/green Christmas decoration. The overall picture is warmly illuminated against a cool winter environment.

Suggested working palette (approximate art-direction values, not a claim of exact pixel sampling):

- Midnight blue: `#18202D`
- Snow shadow blue: `#9BA9BC`
- Soft snow: `#E8E5E1`
- Warm ivory: `#F1E8D9`
- Amber window light: `#E8A64C`
- Golden lantern light: `#F3C578`
- Forest green: `#183B32`
- Deep burgundy: `#681D2A`
- Antique brass: `#A77A45`
- Aged walnut: `#39251F`
- Brick red: `#7F382F`

Use these as a consistent starting palette and refine through side-by-side reference comparison.

---

# 3. THE EXTERIOR EXPERIENCE — THE GLOBE AS A REAL OBJECT

The exterior globe is not a decorative loading screen. It is an interactive opening environment and the signature identity of EVERMORE.

## 3.1 Presentation environment

Present the globe as a cherished antique object in a warm, softly lit winter setting. Use a restrained background: an elegant dark wood surface, a softly blurred Victorian interior or window, warm bokeh, subtle candlelight, and a suggestion of snowy night beyond. The environment must support the globe, not compete with it.

The globe should occupy most of the visual attention. The camera begins with a composed three-quarter view that reveals the entire glass dome, antique base, front medallion, burgundy bow, and the miniature town inside. Do not crop the globe awkwardly. Do not surround it with a large modern HUD.

## 3.2 Exterior object details

Implement:

- A thick, optically convincing glass dome.
- Controlled reflections and refraction.
- A readable view of the whole miniature village through the glass.
- Tiny snow particles suspended and falling inside the dome.
- The layered antique base with carved ornamentation.
- The central front medallion.
- The burgundy velvet bow.
- Subtle scratches, dust, or age variation only where they enhance the heirloom quality; do not make the glass dirty.
- Correct contact and shadow where the dome meets the base.
- Realistic scale and stable proportions.

## 3.3 Globe interactions

The player can:

- Rotate the globe gently around a controlled pivot.
- Inspect it from several angles.
- Zoom closer and farther within limits.
- Shake it with a deliberate drag/touch gesture or a clearly indicated interaction.
- Observe snow swirl and settle naturally after shaking.
- Hear a delicate glass/wood movement sound and soft snow-globe ambience.
- Trigger the entrance transition into the miniature world.

The shaking effect must not simply spawn a white particle burst. Snow should move with an impulse, swirl with believable variation, collide or interact appropriately where feasible, and gradually settle. If full fluid simulation is too expensive, use a carefully designed particle simulation that visually communicates inertia and settling.

## 3.4 Entry transition — the world must remain the same

When the player chooses to enter, the camera approaches the globe, passes through or transitions across the glass, and continues toward the central village. The movement should feel like being drawn into the miniature world.

Critical requirement: the town visible inside the globe and the playable town must be the same environment, based on the same spatial plan and landmark placements. Do not show a tiny static town and then load a separately designed, unrelated village. The transition may use cinematic scaling, camera movement, controlled scene blending, or a carefully hidden level-of-detail/scale transition, but visual landmarks must align.

Once inside, the player controls a full-size third-person avatar. The world is not constrained to miniature movement. It is a genuine navigable 3D game space.

A reverse transition should allow the player to return to the globe presentation when appropriate, without losing progress.

---

# 4. THE PLAYABLE WORLD — A SINGLE COMPACT, DENSE ALPINE VILLAGE

## 4.1 World scale philosophy

Create one compact, cohesive village map with high exploration density. Think of the memorability and point-of-interest density of a small battle-royale map such as Livik, but translate that principle into a peaceful Christmas adventure: many visually distinct places close enough to explore on foot, connected by attractive streets and a functional railway.

Do not create a vast empty open world. Do not scatter isolated buildings across enormous terrain. Prioritize a readable town center, tight lanes, small plazas, a perimeter railway, a frozen-water feature, a forest edge, and a mountain backdrop.

The visible miniature should communicate the map's layout. The playable map should preserve the same broad composition: central tree and square, clock tower, surrounding buildings, rear railway, fountain/plaza feature, market stalls, mountain backdrop, and snowy tree clusters.

## 4.2 Geographic structure

Build the village as connected neighborhoods within one continuous environment:

1. **Grand Christmas Square:** the central plaza and giant tree.
2. **Old Town / Sugarplum Row:** dense Victorian shopfronts and the tiny café.
3. **Post Office Lane:** a charming tucked-away alley containing the Secret Post Office.
4. **Toymaker's Court:** Santa's Workshop and gift-making area.
5. **Central Station Quarter:** the station and connected railway line along the rear/perimeter.
6. **The Hearth Corner:** the shared gathering room in a cozy, accessible building.
7. **Frostbell Pond / Frozen Water Edge:** a small skating and winter-activity space integrated into the compact map.
8. **Whispering Pines Edge:** a short, dense forest trail at the village edge, not a huge separate forest biome.
9. **Starlight Overlook:** a modest elevated viewpoint with sightlines over the village and a view of Santa's route.

These are functional identities, not permission to inflate the map. Keep them close and visually connected. The café, post office, workshop, hearth, station, and tree square must feel like places in the same little town.

## 4.3 Street and path design

- Use narrow, gently curved cobbled or snow-covered streets.
- Maintain believable pedestrian widths and turning radii.
- Use small steps, slopes, bridges, and subtle elevation changes.
- Use street lamps and storefront light to guide the eye naturally.
- Keep primary routes readable without making the town feel like a theme-park grid.
- Add small alleys and short hidden connections for discovery.
- Place decorative elements so that they never block navigation or obscure landmarks.
- Use the giant central tree and clock tower as orientation anchors.

## 4.4 Visual hierarchy

At long distance, players should recognize:

1. The central Christmas tree.
2. The clock tower.
3. The roofscape of the town.
4. The train line and locomotive.
5. The mountain backdrop.

At medium distance, they should discover the market, fountain, café, workshop, station, and distinctive storefronts.

At close range, they should discover door hardware, wreaths, window displays, small signs, snowmen, gift boxes, lantern details, textures, and interactive props.

---

# 5. ARCHITECTURE — BUILD THE TOWN SHOWN IN THE IMAGE

## 5.1 Architectural language

The architecture is a blend of historic Alpine village buildings and Victorian European townhouses. Use steep, snow-loaded roof profiles, timber framing, stone bases, warm plaster or masonry walls, richly framed windows, chimneys, small balconies, and occasional towers or turrets.

The overall skyline should be irregular and charming. The central clock tower provides a vertical landmark. Surrounding buildings step down in height and create a dense layered silhouette.

## 5.2 Required building families

Create a reusable but varied architectural system containing at least:

- Three-story Victorian townhouses with bay windows.
- Narrow gabled shop buildings.
- Alpine chalets with timber balconies.
- Stone-based buildings with plaster upper floors.
- Half-timbered houses.
- Small corner buildings with distinctive roof angles.
- A prominent clock-tower building.
- A historic railway station building.
- Small market kiosks and stalls.
- A tiny post-office building or tucked-in post-office entrance.
- A café storefront with a distinct window display.
- The Toymaker's Workshop with a recognizable workshop facade.
- A cozy building housing The Hearth.
- Small cottages and outbuildings at the village edge.

Each building must have unique silhouette, roof arrangement, facade rhythm, window distribution, trim details, and decorative accents. Reuse modular elements to maintain consistency, not to create clones.

## 5.3 Roofs and snow

Roof design is one of the strongest visual signatures in the reference. Give roofs careful attention:

- Steep pitched roofs and gables.
- Thick but naturally shaped snow caps.
- Snow overhangs at eaves.
- Icicles only in appropriate positions.
- Dormer windows emerging through snow.
- Chimneys with subtle smoke.
- Snow accumulation that follows roof geometry.
- Different roof heights and angles to avoid repetition.

Snow must appear attached to surfaces rather than hovering as white geometry. Use contact-aware placement, vertex/texture blending, or carefully authored snow meshes.

## 5.4 Facades and storefronts

Use warm, rich, aged materials: dark timber, stone, brick, warm cream plaster, muted red, forest green, and restrained gold. Windows should be divided into believable panes and framed with wood or painted trim. Storefronts should contain readable displays, signage, awnings, wreaths, and festive details.

Avoid modern glass curtain walls, generic flat walls, excessively saturated cartoon color, and repeated window modules with no variation.

## 5.5 Interior consistency

Accessible interiors must feel like the inside of the same buildings visible outside. Door placement, windows, floor height, stairs, roof shape, and exterior footprint should logically match the interior. Avoid the common problem where the outside suggests one room but the interior is a disconnected generic box.

---

# 6. THE CENTRAL SQUARE AND SIGNATURE LANDMARKS

## 6.1 Grand Christmas Tree

The central tree is the main emotional and visual anchor. It must be large enough to dominate the square and remain visible from surrounding streets and elevated viewpoints.

Decorate it with warm fairy lights, glass ornaments, traditional red and gold accents, elegant ribbons, and a beautiful star. Its branches should carry snow naturally. It must not look like a flat cone or a generic identical tree asset.

Under and around the tree, place beautifully wrapped gifts as environmental decoration. The owner's private gift-retrieval experience must be handled through a secure interface and server-authorized presentation; do not reveal private gifts to other players standing nearby.

## 6.2 Clock tower

Create a highly recognizable Victorian Alpine clock tower near the rear/center-right portion of the village, consistent with the reference composition. It should rise above the surrounding roofs, have a readable clock face, ornate roof cap, stone or warm masonry detailing, and subtle illumination. The clock may chime at selected in-game moments.

## 6.3 Fountain or ornamental plaza feature

Include the small fountain/ornamental centerpiece suggested in the right-front area of the reference. In winter it may be partially or fully frozen, with sculpted ice, snow edges, and decorative lanterns. It must fit the scale and atmosphere of the square.

## 6.4 Christmas market

Include a small number of highly detailed market stalls with striped awnings, timber frames, garlands, warm lanterns, gift displays, baked goods, ornaments, and seasonal objects. Market stalls should create a lively foreground and plaza edge without cluttering the central tree's silhouette.

## 6.5 Street furniture and props

Create matching benches, lanterns, signposts, bollards, railings, stone planters, post boxes, small carts, barrels, snowmen, wreaths, gift stacks, and decorative street objects. Each object must be scaled consistently and placed intentionally.

---

# 7. SIGNATURE LOCATIONS AND FULL INTERIOR DESIGN

Every signature location must be a real place in the playable map. It must have exterior-to-interior continuity, proper entry/exit, collision, lighting, interactions, and sound.

## 7.1 Sugarplum Café — the tiny Christmas café

The café is a small, irresistible, warmly lit Christmas shop. It should look intimate, not oversized. Its exterior should include a snow-covered roof, warm windows, a small sign, a wreath, festive window displays, a little outdoor bench or standing counter, and carefully layered decorations.

Interior elements:

- A beautifully crafted wood counter.
- Pastry display with seasonal desserts.
- Espresso/hot-drink station.
- Menu board or printed menu.
- Small round tables and chairs.
- Warm lamps and candles.
- A window seat if the floor plan permits.
- Seasonal garlands and miniature ornaments.
- A view of snowy streets through the windows.

Menu examples:

**Drinks:** Peppermint Hot Chocolate, Classic Hot Cocoa, Cinnamon Latte, Gingerbread Latte, Vanilla Snow Latte, Caramel Mocha, Marshmallow Cocoa, Spiced Apple Cider (non-alcoholic).  
**Desserts:** Gingerbread Cookies, Cinnamon Rolls, Christmas Cupcakes, Mini Cheesecakes, Yule Log slices, Snowflake Cookies, Santa-themed strawberry desserts.

Gameplay:

1. Approach the counter or menu.
2. See a contextual interaction prompt.
3. Select an item.
4. Place an order.
5. Watch the barista prepare it using a short, polished sequence.
6. Receive the cup or dessert.
7. Carry it, sit down, consume it, or place it on a valid table surface.
8. Use a suitable eating/drinking animation and audio.

The player must not drink from an invisible cup. Hand attachment, cup orientation, mouth alignment, and animation timing must be correct. Orders may be represented as gameplay items, not just menu text.

Optional special: a limited seasonal drink may be served during a snowfall event. It should be a fun cosmetic/collection reward, not a required progression gate.

## 7.2 Secret Post Office — the hidden elf post office

Place the post office in a small, discoverable side street or tucked-away entrance. It should feel like a charming secret in the town, with warm light, wooden doors, letter slots, brass signage, mail shelves, tiny cubbies, wax seals, ribbons, and elf-sized workstations.

Elf employees should be charming, expressive, and stylistically consistent with the rest of the characters. They should sort letters, carry parcels, move between workstations, and respond to the player.

The system supports the owner's private inbox:

- Other members may send a message, letter, keepsake, or gift **to the designated owner account**.
- Only the owner account can read or open these owner-directed submissions.
- Ordinary members cannot view the owner's mailbox, its contents, sender metadata, gift contents, or delivery history.
- The sender must receive an accurate confirmation of successful submission, but must not be shown the owner's private inbox or private inventory.
- No member-to-member private messaging is required in the initial specification. Public/shared social communication may occur in explicitly shared spaces according to moderation settings.
- The owner may choose whether sender identity is visible to them, whether anonymous submissions are permitted, and whether a submission is accepted, archived, or removed.

Provide a secure, clear submission flow. Do not promise delivery if the server has not accepted and stored the submission.

## 7.3 Santa's Workshop — the adorable toy workshop

The workshop must be richly detailed and more charming than an industrial factory. Use warm timber, red and forest-green accents, cream details, ribbons, little tools, shelves of toys, plush animals, dollhouses, wooden trains, ornaments, gift paper, bows, and animated elves.

Include zones:

- Toy assembly workbench.
- Ornament-making bench.
- Gift-wrapping station.
- Finished toy shelves.
- Ribbon and paper storage.
- Elf workstations.
- A special display of handcrafted keepsakes.

Gameplay:

- Select a simple craft recipe.
- Collect or choose the required pieces.
- Assemble with a short interaction sequence or tactile mini-game.
- Choose color/decoration where appropriate.
- Wrap the gift using paper and ribbon options.
- Add a short gift tag.
- Save the crafted item to inventory or send it through an authorized delivery flow.

Do not overbuild a complex crafting economy. Keep the activity sweet, understandable, and rewarding.

## 7.4 The Hearth — shared fireplace room

The Hearth is an always-available shared gathering place. It should be small and intimate, like a hidden cozy sitting room rather than a giant hall.

Design:

- A beautiful fireplace with a real collision boundary and controlled flame VFX.
- Burgundy or warm neutral upholstered sofas.
- Soft rugs.
- Wooden tables and bookshelves.
- Blankets and cushions.
- Candles and warm lamps.
- A decorated Christmas tree.
- Snowy windows.
- A few interactive seats.
- Optional piano or music corner.

Players can enter, see other players in that room instance, sit, use permitted social interactions, and chat according to the room's settings. The room is not reservation-only. A special Christmas Eve gathering can be scheduled, but the room remains available outside the event.

The character must never walk through the fire, fireplace surround, furniture, or walls. Sitting must align the character correctly to the seat and restore normal movement on exit.

## 7.5 The Holly Radio Room

Create a small vintage radio and listening room, not a large nightclub or modern karaoke venue. Include an antique radio console, record player, vinyl shelves, wooden panels, lamps, a microphone, cozy seating, and restrained Christmas decor.

Features:

- Curated Christmas music playlists using properly licensed or original audio.
- Radio host announcements and short fictional town updates.
- Player-request queue if enabled by the owner/admin.
- Optional sing-along mode with properly licensed lyrics or original songs.
- Volume and accessibility controls.

Do not embed copyrighted commercial recordings or lyrics without the necessary rights. If licensing is unavailable, use commissioned/original instrumental music and original text.

## 7.6 Central Station and train interiors

Build a Victorian Alpine station consistent with the reference's rear railway. Include a clock, platform lamps, signage, waiting area, ticket counter, snow-covered platform, rails, sleepers, and a steam locomotive.

The train is a real moving vehicle/system:

- It follows a defined track loop with branch stops where appropriate.
- It has a schedule and clearly displayed departure/arrival information.
- It slows, stops, opens doors, allows boarding, closes doors, and departs.
- Players can enter and leave at valid stations.
- The player is attached to the train carriage while riding and can move/sit within allowed cabin spaces.
- The carriage camera and windows show the actual moving scenery outside.
- The journey must not be a fake static background or a teleport disguised as a train ride.
- Sound includes steam, wheel rhythm, station bell, brakes, and door movement.

Station examples: Christmas Square, Sugarplum Lane, Frostbell Pond, Whispering Pines, and Workshop Quarter. Keep travel durations appropriate to the compact map. Show real schedule data based on the simulation, not arbitrary hard-coded decorative times.

Train interior:

- Dark polished wood.
- Burgundy seating.
- Brass fittings.
- Warm lamps.
- Large windows.
- Small luggage racks.
- Subtle holiday decoration.
- Clear aisle and seat collision.

## 7.7 Frostbell Pond / frozen water edge

A small skating area integrated into the village's compact map. Include a frozen surface, snowy banks, wooden railings, a little skate rental hut, lanterns, benches, and nearby pine trees. Skating must use suitable movement and collision behavior. Do not let players skate through the banks, kiosks, or each other in an uncontrolled way.

## 7.8 Whispering Pines and Starlight Overlook

The forest must remain a compact edge-of-village discovery area, not a huge disconnected biome. Use layered pine trees, snow-laden branches, small lanterns, a winding trail, hidden collectible points, a little cabin or sheltered nook, and scenic views back toward the warm village.

The overlook must show the town, central tree, and clock tower. It may also provide a clear view of Santa's flying route.

---

# 8. SANTA CLAUS — A LIVING CHARACTER WITH PERSONALIZED DELIVERY

Santa must look like the traditional storybook Santa: recognizable red suit, white beard, gloves, boots, and a large gift sack over his shoulder. His proportions and materials must match the game's premium stylized 3D direction.

He is not a static NPC placed beside a sign.

## 8.1 Walking behavior

Santa should:

- Follow believable pedestrian routes through selected streets and the central square.
- Walk with a natural weighted gait.
- Pause at suitable points.
- Look toward the player when approached.
- Use friendly idle animations.
- Carry and adjust the sack.
- Interact with selected town NPCs.
- Avoid collision with buildings, players, stalls, and street props.
- Never clip through walls or teleport visibly between routes.

## 8.2 Sleigh behavior

Santa may arrive or depart by sleigh. Implement a clear, magical but physically legible sequence:

- Reindeer and sleigh appear along a designated sky route.
- The sleigh approaches the village.
- It descends to a designated safe landing area or follows a believable low-altitude route.
- Santa disembarks and continues on foot.
- Later, Santa returns to the sleigh, boards it, and departs into the sky.
- Sleigh movement, reindeer animation, harness, bells, snow particles, and audio are coordinated.

The sleigh should use a detailed wood, red upholstery, and antique gold design.

## 8.3 Personalized Santa Code

The owner/admin can create individual gift assignments and unique delivery codes for designated players.

Flow:

1. A player discovers or approaches Santa.
2. The player interacts with Santa.
3. The player enters their assigned code in a secure interface.
4. The server validates the code, eligibility, expiry, and redemption state.
5. Santa performs a personalized delivery animation.
6. The correct assigned gift or letter is added to that player's inventory or private delivery area.
7. The code is marked redeemed according to its configuration.

Different players can receive different gifts, letters, keepsakes, or scripted dialogue. The client must never decide which gift belongs to which code. Gift ownership and code validation are server-authoritative.

---

# 9. WISH MACHINE AND MYSTERY GIFT MACHINE

Place the machines as charming physical objects in appropriate streets or the Christmas market. Their design should resemble antique Victorian coin-operated amusement machines, not modern vending machines.

## 9.1 The Wishing Machine

A small machine with glass panels, brass controls, a coin slot, a lever or turning handle, delicate lights, and a tiny output drawer.

Flow:

1. Player approaches.
2. A contextual prompt appears.
3. Player spends an earned in-game coin/credit if required.
4. Player turns the handle or activates the lever.
5. The machine animates and makes a gentle mechanical sound.
6. A small capsule, folded paper, or decorative token appears.
7. The player opens it and receives a short New Year wish.
8. The wish can be saved in the player's own journal if desired.

Use an authored bank of positive, gentle, non-manipulative wishes. Avoid claims of real prediction or fortune-telling. It is a playful fictional experience.

## 9.2 The Mystery Gift Machine

Create a separate gift machine with wrapped presents visible through a display window and a physical delivery hatch.

Possible tiers:

- Little Surprise.
- Lovely Gift.
- Grand Surprise.

Use only earned in-game credits. Do not require real-money payments. Make reward probabilities transparent if randomized. Do not create gambling-like pressure, deceptive scarcity, or pay-to-win mechanics. Essential items and progression must never depend on luck.

The machine should animate a selection, move a gift into the delivery hatch, and allow the player to open it. Each result must be recorded in the server-side inventory.

---

# 10. THE CHRISTMAS TREE — PRIVATE OWNER GIFT RETRIEVAL

Under the central tree, the world may display beautifully wrapped decorative presents to create the festive atmosphere. However, private gifts assigned to a particular player must not be globally visible.

The private retrieval flow:

1. The player approaches the tree.
2. A subtle interaction prompt appears.
3. The player chooses the private gift-retrieval interaction.
4. The player enters their unique code in a secure modal or book-like interface.
5. The server validates the code and owner/player binding.
6. Only gifts authorized for that player are returned to that player.
7. The player sees a polished gift-opening sequence.
8. Gift contents are saved to the appropriate private inventory or keepsake collection.

Players standing beside one another may see the same public tree and public decorative gifts, but must not see another player's private gift contents, private code, private inventory, or private delivery history.

Do not rely on hiding HTML elements or 3D models on the client. Never send unauthorized gift records to another player's client.

---

# 11. AVATAR CREATION AND CHARACTER CUSTOMIZATION

Full avatar customization is part of the initial experience, not a future-only feature.

The first-time player should be able to create an avatar that belongs to the game's art style.

Customization options may include:

- Body/character preset selection.
- Face preset and selected facial details.
- Skin tone options represented neutrally and respectfully.
- Hair style and hair color.
- Eye and brow presets where technically supported.
- Winter coats, knitwear, dresses, sweaters, scarves, gloves, hats, ear warmers, boots, and accessories.
- Color variations within the game's palette.
- Seasonal and collectible cosmetic items.

Do not create photorealistic faces that clash with the stylized world. All outfits must use compatible proportions, skeletons, material response, and animation rigs.

Include a wardrobe screen with a live 3D preview, rotate/zoom controls, outfit save slots, and a clear apply/cancel flow. Keep avatar identity stable between sessions.

---

# 12. THIRD-PERSON GAMEPLAY, MOVEMENT, PHYSICS, AND COLLISION

The player controls a fully realized character in a full 3D environment.

## 12.1 Desktop controls

Provide a clear, remappable default scheme:

- WASD: movement.
- Mouse: camera orbit/look.
- Shift: run.
- Space: jump.
- E: interact/use.
- F or a contextual key: pick up/drop where appropriate.
- M: open foldable map.
- I: inventory/keepsakes.
- J: journal/quests.
- Esc: pause/settings.

Do not force every action to be permanently visible as a large HUD button.

## 12.2 Mobile controls

The mobile version must be genuinely playable, not a shrunk desktop layout.

Provide:

- A left-side virtual movement joystick.
- Right-side camera drag area.
- Contextual jump button.
- Run toggle or hold button.
- Contextual interact button.
- Pick up/use button when relevant.
- Map, journal, and inventory access through compact icons.
- Adjustable control size and placement where practical.
- Settings for camera sensitivity and input options.

The right-side camera gesture must not conflict with pressing interaction controls. Contextual buttons should appear only when useful. Support common mobile aspect ratios and safe areas.

## 12.3 Gamepad

Support a standard gamepad mapping where the platform allows it. Show a correct control hint when a gamepad is detected.

## 12.4 Movement quality

Implement smooth acceleration, deceleration, turning, slope handling, step handling, grounded detection, jump arcs, fall recovery, and animation blending. Avoid sliding feet, sudden snapping, floating, and jerky camera motion.

## 12.5 Collision rules

Every relevant object must have a considered collision definition.

Examples:

- Fireplace flame and solid fireplace surround: inaccessible; the player cannot enter the firebox.
- Walls: solid.
- Closed doors: solid until a valid open action.
- Open doors: collision updates correctly.
- Tables and counters: solid where appropriate; the player cannot walk through them.
- Chairs and sofas: interaction zones align with valid sitting anchors.
- Stairs: walkable with stable step handling.
- Railings and fences: prevent accidental falls where needed.
- Trees and large props: solid trunk/base collision.
- Snow banks: valid terrain boundaries or soft obstacles.
- Frozen pond: walkable/skatable only where the surface is designated.
- Train: boarding areas and carriage collision are well-defined.
- Interiors: ceilings, walls, furniture, and doorways must not trap the camera.

Use suitable simplified collision meshes rather than expensive detailed mesh collision on every small ornament. Validate collision at normal movement speed and during running/jumping.

## 12.6 Context-sensitive interaction taxonomy

Every object should be classified as one or more of:

- Decorative.
- Interactive.
- Collectible.
- Obstacle.
- Usable.
- Sit-able.
- Enterable.
- Carryable.
- Animated.
- Inspectable.

Interaction should require plausible distance and line-of-sight where appropriate. Avoid activating distant objects through walls. Provide clear feedback and a cancel/exit path.

---

# 13. ENVIRONMENTAL INTERACTION AND MICRO-DETAILS

The world must feel tactile. Add small, believable responses to the environment:

- Footprints appear in suitable snow and gradually soften or disappear.
- Footstep sounds vary across snow, cobblestone, wood, carpet, and ice.
- Wind gently moves selected tree branches, garlands, banners, and hanging decorations.
- Chimneys release soft smoke.
- Shop doors and bells react to entry.
- Window glass may show gentle fogging in warm interiors where feasible.
- Candles and lamps have subtle light variation.
- Snow accumulates naturally on surfaces and props.
- The train emits steam and mechanical sound.
- The clock tower chimes at defined moments.
- The central tree lights may have subtle animated patterns.
- A player can pick up suitable objects and see the object correctly attached to the hand.
- A player can sit on valid seats with correctly aligned animations.
- A player can place or return items to valid surfaces where supported.
- Small props may animate or respond when touched, but avoid making everything interactable without purpose.

All effects must be optimized and must not compromise gameplay readability.

---

# 14. NPC LIFE AND WORLD SCHEDULES

The village must not feel empty, but NPCs must not behave like random wandering props.

Create distinct NPC roles:

- Café barista.
- Shopkeepers.
- Postal elves.
- Workshop elves.
- Station attendant.
- Market vendors.
- Santa.
- Town visitors and winter activity characters.

Each NPC should have:

- A defined home/work area.
- A small authored route or schedule.
- Idle, walking, working, interacting, and reacting animations as appropriate.
- Navigation that respects collision and walkable surfaces.
- A sensible response to the player's approach.
- A safe fallback if a route becomes blocked.

Avoid NPCs walking into walls, standing inside furniture, hovering, repeating obvious loops in the same place, or teleporting in the player's view.

Use a modest population appropriate to the compact world and platform performance. Distant NPCs can be simplified or culled.

---

# 15. EXPLORATION, JOURNAL, COLLECTIONS, AND ACTIVITIES

The game should reward curiosity without becoming a grind-heavy checklist.

## 15.1 Discoveries

Create small optional discoveries:

- Hidden Christmas bells.
- Vintage postcards.
- Snow-globe miniatures.
- Music boxes.
- Ornaments.
- Toy collectibles.
- Secret letters.
- Decorative stamps.
- Small forest keepsakes.

Use a personal journal/collection book with beautiful illustrated pages, clear completion status, and a short story or note for selected discoveries.

## 15.2 Gentle quests

Examples:

- Help an elf deliver a parcel.
- Find a missing letter.
- Collect a set of bells.
- Help the café prepare a seasonal order.
- Find a trail of reindeer footprints.
- Help decorate the central tree.
- Deliver post to selected locations.
- Find a hidden music box.
- Help wrap a toy in the workshop.

Quests must be optional and gentle. The player should be free to ignore tasks and simply explore.

## 15.3 Winter activities

Implement a small set of polished activities rather than many shallow ones:

- Ice skating.
- Snowman building.
- Snowball play in a designated safe area.
- Sledding on a short hill if it fits the map.
- Photography or pose mode.
- Gift wrapping/crafting.
- Café visit and consumption.

Each activity should have clear input, feedback, animation, and an exit state.

## 15.4 Progression

Use friendly earned progression such as Snowflakes, Christmas Stars, or discovery stamps. Keep rewards cosmetic and exploratory. Avoid pay-to-win, pressure mechanics, or real-money chance-based rewards.

---

# 16. MULTIPLAYER — SMALL INSTANCES WITH SHARED SPACES

The multiplayer model is explicitly defined as **small player instances plus designated shared spaces**.

Do not create one unbounded global room for the entire population. Do not simulate other members with fake bots and call it multiplayer.

## 16.1 Instance model

- The village exploration world is divided into manageable instances with configurable player capacity.
- Players can join an available instance or create/join a room through a clear entry flow.
- Instance identity and population are authoritative on the server.
- Players in the same instance can see each other's avatars and permitted shared actions in real time.
- When an instance reaches capacity, the system routes the next player to another appropriate instance.
- The owner/admin can configure capacity and access rules.

## 16.2 Shared spaces

The Hearth and designated event spaces can be entered as shared rooms. A player may leave their normal town instance and join a shared room with other members. These spaces are intended for seeing one another, sitting together, and participating in shared events.

The Christmas Eve Gathering is a scheduled shared event. The normal Hearth remains available outside the event.

## 16.3 Player presence

Synchronize only necessary realtime state:

- Player/avatar identity.
- Position and rotation.
- Animation state.
- Relevant interaction state.
- Room/instance membership.
- Optional emotes or public status.

Do not broadcast private inbox contents, gift records, private codes, personal delivery details, or owner-only data to the multiplayer room.

## 16.4 Social interaction

Support lightweight public/shared-space communication as configured by the owner. Include reasonable safety controls such as mute, block, report, rate limits, and moderation tools if public chat is enabled. Do not add member-to-member private messaging unless explicitly requested in a later specification.

---

# 17. OWNER-ONLY PRIVATE INBOX, GIFTS, AND KEEPSAKES

This rule is essential and must be implemented correctly.

The designated project owner has a private account. Other members may send messages, letters, gifts, and keepsakes **to the owner**. The owner is the only person who can view and open those submissions. This is not a shared public mailbox.

## 17.1 Submission options

Members may be able to send:

- A written letter.
- A short greeting or New Year wish.
- A gift chosen from allowed in-game items.
- A workshop-crafted keepsake.
- A postcard or image from an approved safe asset set.
- A short voice note only if the project supports secure audio upload, moderation, size limits, and explicit consent.

## 17.2 Owner inbox

The owner has an admin-only inbox accessible through the Secret Post Office, a private journal/mail screen, or a secure owner dashboard.

The owner can:

- View incoming submissions.
- Read letters.
- Open gifts.
- View sender identity where available and allowed.
- Accept, archive, or delete submissions.
- Configure whether anonymous submissions are allowed.
- Configure allowed item types and limits.
- Create or revoke special delivery codes.

## 17.3 Privacy enforcement

- Use server-side authorization and database row-level policies.
- Only the owner account can query owner-directed message/gift content.
- Other members cannot retrieve records through API calls, guessed IDs, altered client state, or direct database requests.
- Do not send private data to other clients and then hide it visually.
- Keep private owner content out of public chat, public room state, analytics payloads, and client logs.
- Protect uploaded content and signed URLs.
- Validate sender eligibility, content type, size, rate, and moderation status on the server.
- Keep an audit trail of administrative actions without exposing private message content unnecessarily.

## 17.4 Keepsake shelf

The owner may optionally place received keepsakes on a private Memory Shelf inside a personal/private room. The shelf is owner-only. A keepsake is not public unless the owner explicitly chooses to share a display copy in a public area.

---

# 18. OWNER ADMINISTRATION AND GIFT-CODE MANAGEMENT

Build a secure owner/admin dashboard separate from the ordinary player interface.

The owner needs to:

- Create member accounts or approve access, depending on the chosen auth flow.
- Create a player-specific Santa code.
- Assign a specific gift, letter, or scripted delivery to a code.
- Create a separate Christmas Tree retrieval code when needed.
- Set one-time or limited-use redemption rules.
- Set expiration dates.
- Revoke codes.
- See redemption status and timestamp.
- Manage owner inbox submissions.
- Configure public event schedule and room capacity.
- Manage allowed gift catalog items.
- Configure machine reward pools and probabilities.
- Moderate public room content.

The owner dashboard must not expose admin controls to ordinary members.

## 18.1 Code security

- Generate sufficiently unpredictable codes.
- Store only a secure hash or equivalent protected representation where practical.
- Validate codes on the server.
- Apply rate limiting and lockout/backoff for repeated invalid attempts.
- Avoid revealing whether a guessed code belongs to another person.
- Bind each code to an intended recipient and allowed action.
- Support expiry, revocation, and redemption state.
- Log administrative creation/revocation and redemption events.
- Never include raw private codes in public realtime messages or analytics.

---

# 19. WORLD MAP, WAYFINDING, AND ONBOARDING

## 19.1 Foldable paper town map

The map should feel like a beautiful folded tourist map or hand-illustrated Christmas town map, not a generic tactical minimap.

When opened:

- The character may perform a short map-taking animation where feasible.
- The illustrated map displays the current location.
- Discovered locations are marked.
- Undiscovered points may appear as subtle unknown markers.
- Train stations and current schedule information are accessible.
- A player can choose a destination.
- The interface can show a walking route or a valid train route.

Map art must match the same Victorian Alpine visual language. Keep the map legible and do not let decoration hide route information.

## 19.2 First-time tutorial

On first entry, provide a short, interactive, skippable introduction. Do not force the player through long text panels.

Teach through movement and interaction:

1. Move and turn the camera.
2. Approach and interact with one object.
3. Open the paper map.
4. Visit the central square.
5. Learn how the café or station interaction works.
6. Discover the post office or another signature location.
7. Learn the basic menu and privacy rules where relevant.

Allow the player to replay the tutorial from Settings/Journal.

---

# 20. UI/UX DESIGN SYSTEM

The UI must feel like an elegant collection of antique Christmas stationery and small Victorian objects.

## 20.1 Visual language

- Warm ivory/parchment surfaces.
- Deep burgundy accents.
- Forest-green details.
- Antique gold linework.
- Restrained ornamental borders.
- Small illustrated icons.
- Refined serif headings paired with highly legible body text.
- Gentle paper, leather, or book-like textures where appropriate.
- Soft transitions and restrained motion.

Avoid large permanent panels, excessive badges, modern neon, sci-fi HUDs, and clutter. The playable world must remain the dominant visual element.

## 20.2 Main interfaces

Create cohesive screens for:

- Start/entry screen.
- Globe interaction.
- Avatar creation.
- Main pause/settings.
- Foldable town map.
- Journal and quests.
- Collections.
- Inventory.
- Wardrobe.
- Café menu.
- Train timetable and ticket/boarding.
- Post Office submission flow.
- Owner-only inbox.
- Santa code entry.
- Christmas Tree private gift retrieval.
- Wish Machine result.
- Mystery Gift Machine result.
- Workshop crafting/wrapping.
- Shared room/event entry.
- Owner/admin dashboard.

All screens must use one consistent spacing, typography, color, icon, and animation system.

## 20.3 Contextual interaction UI

When the player approaches an interactable, show a small contextual prompt close to the relevant object or in a restrained HUD position. It must communicate the action without obscuring the view. It should disappear when the player moves away or the object is unavailable.

---

# 21. AUDIO AND MUSIC

Sound is a major part of the cozy experience.

Create distinct but coherent soundscapes:

- Central square: warm orchestral/instrumental Christmas ambience, distant bells, market chatter.
- Café: soft piano, cups, espresso machine, oven/baking sounds, door bell.
- Post Office: paper, stamps, parcel handling, tiny elf activity, warm room tone.
- Workshop: wood tools, toy assembly, wrapping paper, bells, cheerful but gentle ambience.
- The Hearth: crackling fire, soft piano, subtle room ambience.
- Station: clock, steam, wheels, brakes, doors, announcements.
- Forest: gentle wind, snow-covered branches, distant town ambience.
- Frozen pond: skate blades, footsteps, soft winter wind.

Use original or properly licensed music and sound effects. Implement smooth audio transitions between spaces. Avoid abrupt volume changes. Provide independent music, ambience, and effect volume controls.

---

# 22. SNOW, WEATHER, DAY/NIGHT, AND ATMOSPHERE

The default signature mood is a winter evening/night with a cool blue environment and warm amber town illumination, matching the reference.

Support controlled variations:

- Gentle snowfall.
- Heavier snowfall.
- Wind-influenced snow.
- Subtle mist.
- Clear cold evening.
- Optional restrained twilight or early-evening variation.

The town's light and warmth must remain readable in every supported weather mode. Do not let weather variation destroy the signature look.

Snow behavior should include:

- Multiple particle sizes and depths.
- Wind response.
- Layered near/far snowfall.
- Roof/tree/prop snow accumulation where appropriate.
- Footprints in suitable surfaces.
- Footprint fading.
- Interior transitions where outside snow becomes quieter and less visible.

Preserve a manual snowfall intensity control, including a heavier-snow option. Make it clear and responsive.

---

# 23. TECHNICAL ARCHITECTURE — GREENFIELD IMPLEMENTATION

Choose a stack that can genuinely support a browser-based full-3D game on desktop and mobile.

Preferred starting architecture, subject to a short technical feasibility check:

- **TypeScript** for application and game logic.
- **React** for menus, account screens, HUD, map, journal, settings, and owner dashboard.
- **Babylon.js** as the primary 3D engine for scenes, camera, materials, animation, rendering, and integration with a suitable physics solution.
- **Vite** or an equivalent modern build tool.
- **Colyseus** or another appropriate authoritative realtime room framework for small multiplayer instances and shared rooms.
- **Supabase/PostgreSQL** or an equivalent secure backend for authentication, persistent records, storage, and row-level authorization.
- **Blender** or an equivalent modeling pipeline for custom 3D assets when available.

Do not treat the list as a reason to add needless dependencies. Verify compatibility and deployment requirements before committing. If a different technology is materially better for the actual environment, document the reason and keep the architecture coherent.

## 23.1 Responsibility boundaries

Game engine owns:

- World scenes and environment.
- Camera and player movement.
- Physics and collision.
- Character rigs and animations.
- Object interactions.
- Weather and particles.
- Train and NPC simulation.
- Local presentation of multiplayer state.

React/UI layer owns:

- Main menus.
- HUD.
- Map, journal, inventory, and wardrobe.
- Dialogues and contextual menus.
- Authentication forms.
- Owner-only inbox interface.
- Admin dashboard.
- Settings and accessibility.

Backend owns:

- Authentication and roles.
- Gift assignments and code validation.
- Owner-only messages and keepsakes.
- Inventories and collection records.
- Quest/progression persistence.
- Train schedule state if persisted.
- Event schedule and instance allocation metadata.
- Secure authorization and moderation records.

Realtime server owns:

- Instance membership.
- Player presence and transforms.
- Shared-room state.
- Public interaction state that needs synchronization.
- Room capacity and lifecycle.

Do not send private mailbox data through realtime room state.

## 23.2 Greenfield project setup

Create a clean, understandable repository with:

- Clear application entry points.
- Separate game and UI modules.
- Feature-oriented folders.
- Shared types and schemas.
- Environment variable templates.
- A documented local development setup.
- Asset source and export folders.
- Database migrations.
- Reproducible build scripts.
- A concise README.

Do not commit credentials or private keys. Use environment variables and documented setup instructions.

## 23.3 Data model

Design clear, typed entities for at least:

- Users and roles.
- Player profiles and avatars.
- Instances and shared rooms.
- Public player presence.
- Gift catalog items.
- Gift assignments.
- Gift redemption codes.
- Redemption events.
- Owner inbox submissions.
- Private keepsakes.
- Player inventory.
- Collection progress.
- Quest progress.
- Train routes/stations/schedules.
- Event schedules.
- Moderation/report records where public interaction exists.

Use stable IDs, timestamps, clear ownership, constraints, and appropriate indexes. Keep public world data separate from private account data.

## 23.4 Security and authorization

Implement role-based access and row-level policies. Every private operation must be checked on the server. Client-side checks are only for user experience and are not security boundaries.

Test direct unauthorized requests, modified IDs, guessed IDs, expired codes, reused codes, and cross-account access. Private owner messages and gifts must never be retrievable by normal member accounts.

---

# 24. ART ASSET PIPELINE AND QUALITY CONTROL

## 24.1 Asset strategy

Create a unified asset library for:

- Architecture modules.
- Roof modules.
- Windows and doors.
- Chimneys and roof props.
- Street furniture.
- Trees and vegetation.
- Snow materials and overlays.
- Market stalls.
- Shop interiors.
- Furniture.
- Christmas decorations.
- Train and railway pieces.
- Character models and clothing.
- Santa and elves.
- Food and drink props.
- Gift boxes and collectibles.
- UI illustrations and icons.

Use modular assets carefully, with authored variations for silhouette and facade rhythm. Do not create a town of repeated prefabs with only color changes.

## 24.2 Source and licensing

Use original assets or assets with clear licenses compatible with the project. Keep a source/license record. Do not silently use unlicensed commercial models, music, or textures. If a needed asset cannot be sourced appropriately, create a coherent original substitute.

## 24.3 Asset review criteria

Every significant asset must be checked for:

- Correct scale.
- Correct origin/pivot.
- Correct normals and UVs.
- Consistent material response.
- Texture resolution.
- Collision requirements.
- Animation/rigger compatibility.
- Visual consistency with the reference.
- Mobile performance impact.

## 24.4 No permanent graybox delivery

Graybox geometry is allowed during the blockout phase only. The final delivered town must use the intended art direction. Do not call a blockout complete because the player can walk through it.

---

# 25. PERFORMANCE, RESPONSIVENESS, AND ACCESSIBILITY

The world should look rich while adapting to device capability.

Use:

- Level of Detail for architecture and props.
- Frustum/occlusion culling where appropriate.
- Instancing for repeated small elements.
- Efficient shadow settings.
- Optimized particle budgets.
- Texture atlases or shared materials where beneficial.
- Asset streaming or progressive loading for large groups.
- Separate quality presets for desktop and mobile.
- Reduced snow particle counts on lower-end devices.
- Scalable shadow distance and resolution.
- Controlled NPC counts and update frequency.

Targets should be measured, not promised blindly:

- Aim for smooth 60 FPS on capable desktop hardware.
- Aim for stable 30 FPS minimum on supported mobile devices, with 60 FPS on capable devices.
- Avoid long blocking loads and memory leaks.
- Provide a clear loading state and recoverable error messages.

Accessibility and comfort:

- Adjustable camera sensitivity.
- Optional camera inversion where supported.
- Adjustable UI scale.
- Clear interaction contrast.
- Subtitles for spoken dialogue/announcements where present.
- Independent audio volume settings.
- Reduced motion option for selected camera/visual effects.
- Remappable desktop controls where practical.
- Touch control placement and sensitivity settings.

---

# 26. BUILD ORDER — COMPLETE THE GAME FROM ZERO TO ONE HUNDRED

Execute the phases in order. Do not skip foundational validation. Do not stop after writing a plan. Each phase must produce a working, testable deliverable that becomes the base for the next phase.

## Phase 0 — Project foundation

- Inspect available development environment and deployment constraints.
- Create the repository and application structure.
- Configure TypeScript, build tooling, linting, and core dependencies.
- Establish the React shell and Babylon.js rendering surface.
- Establish environment variable templates and README.
- Verify an empty 3D scene renders on desktop and mobile browsers.

**Exit criteria:** reproducible local startup and production build; no fake placeholder screenshot.

## Phase 1 — Visual reference reconstruction and blockout

- Analyze the reference image.
- Produce a reference breakdown and proportion guide.
- Block out the globe, antique base, bow, mountain ridge, central square, clock tower, roofscape, rear railway, fountain, market stalls, and tree groups.
- Compare the blockout directly against the reference from the same three-quarter view.
- Correct silhouette, density, and landmark placement before decorating.

**Exit criteria:** the blockout reads unmistakably as the supplied reference composition, not a generic village.

## Phase 2 — Exterior snow globe

- Build the detailed glass dome.
- Build antique base, medallion, bow, and exterior presentation environment.
- Add layered snow simulation and shaking interaction.
- Add camera inspection and controlled zoom/orbit.
- Implement entry transition planning using shared world landmarks.

**Exit criteria:** globe is a convincing, interactive object and the miniature inside is clearly visible.

## Phase 3 — Full 3D playable village

- Build the continuous terrain and town footprint.
- Create the architectural kit and unique signature buildings.
- Build the central square, clock tower, market, fountain, railway, pond, forest edge, and overlook.
- Apply coherent materials, snow, lighting, and environmental props.
- Establish walkable routes and navigation.

**Exit criteria:** the village is fully traversable and closely matches the globe miniature composition.

## Phase 4 — Player character and movement

- Create avatar base and customization.
- Implement third-person camera.
- Implement movement, running, jumping, slopes, stairs, collision, and recovery.
- Implement animation blending and interaction prompts.
- Validate fireplace, wall, furniture, door, tree, stair, and water collision.

**Exit criteria:** responsive movement on desktop and mobile with no obvious clipping or camera failure.

## Phase 5 — Interiors and interaction framework

- Build accessible interiors with exterior-to-interior continuity.
- Implement doors, seats, counters, tables, props, carry/use actions, and contextual prompts.
- Add interaction state definitions and reusable interaction components.

**Exit criteria:** interiors are navigable and the interaction system is reusable rather than individually faked per object.

## Phase 6 — Signature gameplay locations

- Sugarplum Café.
- Santa's Workshop.
- Secret Post Office.
- The Hearth.
- The Holly Radio Room.
- Central Station and train interiors.
- Frostbell Pond and skating.

**Exit criteria:** each location supports its defined core interactions and polished entry/exit.

## Phase 7 — Santa, NPCs, and world simulation

- Build Santa character and movement routes.
- Implement sleigh arrival/departure.
- Implement personalized Santa code delivery.
- Add elf and town NPC schedules.
- Add train schedule and ride behavior.
- Add snow, audio, and town event timing.

**Exit criteria:** NPCs navigate correctly and core world events run without fake triggers.

## Phase 8 — Collections, quests, and machines

- Add journal and collectibles.
- Add gentle quests.
- Add Wish Machine.
- Add Mystery Gift Machine with server-recorded results.
- Add Workshop crafting and gift wrapping.

**Exit criteria:** items and progress persist correctly between sessions.

## Phase 9 — Accounts, owner inbox, gifts, and admin

- Implement authentication and role model.
- Implement owner-only inbox.
- Implement member-to-owner submissions.
- Implement private gifts and keepsakes.
- Implement gift-code creation, validation, redemption, revocation, and expiry.
- Implement owner dashboard.
- Implement database authorization and security tests.

**Exit criteria:** only the owner can read owner-directed content; codes and gifts are validated server-side.

## Phase 10 — Multiplayer instances and shared rooms

- Implement small room instances.
- Implement player presence and avatar synchronization.
- Implement room capacity and instance selection.
- Implement The Hearth shared space.
- Implement event gathering room flow.
- Add mute/block/report and moderation controls if public chat is enabled.

**Exit criteria:** real clients see each other in shared rooms; private content never enters room state.

## Phase 11 — Full UI, onboarding, and mobile polish

- Complete the Victorian stationery UI system.
- Complete foldable map, journal, inventory, wardrobe, and settings.
- Complete contextual prompts and first-time tutorial.
- Refine touch controls, safe areas, and responsive layouts.

**Exit criteria:** new players can understand and use the game without developer assistance on desktop and mobile.

## Phase 12 — Final art, audio, optimization, and release

- Replace remaining graybox assets.
- Perform final lighting/material passes.
- Tune audio transitions and music.
- Optimize performance and loading.
- Test all acceptance criteria.
- Fix high-severity issues.
- Prepare deployment, README, admin setup, and operational notes.

**Exit criteria:** complete, playable, deployed or deployment-ready game with no core feature misrepresented as complete.

---

# 27. ACCEPTANCE TESTS — WHAT MUST ACTUALLY WORK

Use these as mandatory checks, not optional suggestions.

## 27.1 Reference fidelity

- From the opening view, the globe silhouette and base closely resemble the reference.
- The bow and front medallion are present and properly modeled.
- The miniature is dense and legible through the glass.
- The central tree, clock tower, mountain backdrop, rear train, roof clusters, fountain/ornamental feature, market stalls, and snow-covered trees occupy a composition consistent with the reference.
- Architecture, lighting, palette, and material language remain consistent throughout the playable world.
- The image's presentation-board panels are not recreated as game UI.

## 27.2 Globe and transition

- Globe orbit and zoom work within controlled limits.
- Shake produces believable snow movement and settling.
- Glass does not excessively obscure the village.
- Entry transition leads into the same village layout.
- Returning to the globe does not corrupt player state.

## 27.3 World and movement

- Player can walk, run, jump, and use stairs.
- Player cannot walk through walls, fireplace, counters, trees, closed doors, or solid props.
- Player cannot get permanently stuck in corners or on stairs.
- Camera does not clip through interior walls in normal use.
- Character does not float, slide excessively, or snap during ordinary movement.
- Mobile touch controls work without blocking camera gestures.

## 27.4 Interactions

- Café order creates a real item/result and supports correct drink/eating animation.
- Seats align characters correctly.
- Workshop crafting creates a persistent item.
- Wish Machine produces a result and records it where appropriate.
- Mystery Gift Machine produces a server-recorded reward with transparent rules.
- Train boards, moves, stops, and allows disembarking correctly.
- Santa follows routes and can arrive/depart with the sleigh.

## 27.5 Privacy and owner delivery

- A normal member can submit a letter/gift to the owner.
- The owner can see and open it.
- Another normal member cannot retrieve it through UI, API, changed identifiers, room state, or direct database access.
- Santa and tree codes are recipient-bound and server-validated.
- Expired, revoked, or redeemed codes behave according to configured rules.
- Invalid repeated attempts are rate-limited.

## 27.6 Multiplayer

- Two real clients joining the same instance see each other's public avatar presence.
- Room capacity is respected.
- Players can enter a shared Hearth/event room.
- Disconnect/reconnect does not leave ghost players indefinitely.
- Private owner data is absent from public room messages and client state.

## 27.7 Quality and performance

- Build completes reproducibly.
- No critical runtime errors in core flows.
- Loading and error states are understandable.
- Mobile quality settings reduce rendering load.
- No severe memory leak from repeated entering/exiting interiors or rooms.
- Asset licenses and environment setup are documented.

---

# 28. DEVELOPMENT BEHAVIOR — HOW YOU MUST WORK

You are expected to operate as an implementation agent, not merely a prompt interpreter.

1. Start by inspecting the available development environment and creating the greenfield project.
2. Make a concise implementation plan internally or in the project README, then begin building.
3. Work in vertical slices: visual result + actual gameplay + validation.
4. Keep source code modular, typed, documented where useful, and maintainable.
5. Do not install expensive tools or large dependencies without a concrete need.
6. Do not install Playwright merely as a ritual if the environment already provides a suitable way to inspect and validate the application. Use existing browser/preview capabilities and project-native tests first. Add end-to-end tooling only when it materially improves coverage and is justified.
7. Do not fabricate test results, screenshots, assets, multiplayer behavior, or backend success.
8. If an external service requires credentials, create the integration boundary, provide a clear `.env.example`, and document the exact user setup required. Continue all independent work rather than stopping the entire project.
9. If a feature is temporarily blocked, record the blocker precisely, complete other work, and never present the blocked feature as working.
10. Keep a feature status ledger: implemented, tested, partial, blocked, or planned.
11. Keep the reference image available in the project as an art-direction reference. Do not rely on memory of it after the first step.
12. Re-check the result against the image after major environment milestones.
13. Prioritize the world silhouette and art direction before spending time on tiny UI polish.
14. Do not create a fake backend with local arrays and call it persistent multiplayer.
15. Do not make private content secure only by hiding UI.
16. Do not stop after a beautiful opening screen. The player must be able to enter the world and play.
17. Do not stop after the first playable village if the remaining defined features can be implemented in the available environment. Continue systematically.
18. Report what is genuinely complete and what still requires external credentials, hosting, licensed content, or a later production decision.

---

# 29. FINAL DEFINITION OF DONE

EVERMORE is complete for this specification only when all of the following are true:

- The exterior snow globe is a polished, interactive object with a convincing glass dome and ornate antique base matching the reference.
- The miniature town inside is a faithful reconstruction of the reference's visible composition and architecture.
- Entering the globe reveals the same town as a full 3D, third-person explorable environment.
- The world is compact, dense, coherent, and beautiful from both close and distant viewpoints.
- The central Christmas square, giant tree, clock tower, train, fountain/ornamental feature, market, buildings, snow, and mountain backdrop match the visual north star.
- Signature interiors are complete and functional.
- Character movement, collision, camera, and interactions are reliable.
- Santa, sleigh, elves, NPCs, café, workshop, post office, wishing machine, gift machine, train, radio room, and Hearth work as described.
- Avatar customization exists from the initial release.
- Mobile touch controls and desktop controls are usable.
- Small multiplayer instances and shared spaces work with real clients.
- The owner-only inbox and private gifts are secured server-side.
- Gift codes are secure, recipient-bound, and redeemable as configured.
- The town's sound, snow, lighting, and atmosphere feel cohesive.
- The game has been validated against the acceptance tests.
- The project can be run, configured, and deployed using documented instructions.

The result should feel like a tiny, lovingly handcrafted Christmas world that has stepped out of an antique snow globe and become a place people can actually inhabit.

**EVERMORE — A Little World of Christmas Magic.**

**Build the exact spirit and visible world of the reference. Do not settle for a generic interpretation.**

---

# APPENDIX A — HOW TO USE THE REFERENCE FILE

The attached image file is named `EVERMORE_VISUAL_REFERENCE.webp`.

When providing this package to the development AI, provide both:

1. This master prompt document.
2. The original reference image as a separate image attachment if the AI platform supports image attachments.

If the platform accepts only one document, use the DOCX version because it embeds the reference image near the beginning. If using the Markdown file, upload the image alongside it and preserve the filename.

The image is the visual authority for the globe and the village. The text prompt defines how to turn that reference into a complete interactive game.
