# Rebirth Cycle — To-do list

Ideas waiting to be planned. Each one still gets a plan that's approved before it's built.

- [x] **Bank: Compare button on equipment.** Shows the stat differences between the item you're looking at and the item you have equipped in that slot. *(Done in v0.11.0.)*
- [x] **Completion log.** Lists all the areas, items, enemies and so on, with a tracker of what you've found or done. *(Done in v0.11.0, in the new Journal section.)*
- [x] **XP bars in the sidebar.** Each skill in the sidebar shows its XP bar. *(Done in v0.11.0.)*
- [x] **Rebirth shop: auto-explore.** A rebirth shop purchase that unlocks a toggle for auto exploring. *(Done in v0.11.0: Wanderlust.)*
- [x] **Slower HP regen with camp building.** When the camp-building update comes, make HP regen slower. *(Done in v0.18.0: HP regen is always on at 0.25% every 5 seconds, and the Shelter speeds it up at camp.)*
- [x] **Adjust mastery XP.** Retune how fast mastery levels up. *(Done in v0.17.0: about the same up to level 40, then far longer, for many lives. Attributes and Exploration XP were retuned with it.)*
- [ ] **Special arrows.** Arrows counted by quantity that deal magic damage. (Normal bow shots don't use arrows.) *(Now ID7 below, with CR7.)*
- [ ] **Street encounters in towns.** Explore a town's streets and run into people and events, on top of visiting it to shop and steal. (Comes some time after towns, Milestone 15.) *(Now part of TO1 below.)*
- [x] **Hero at camp on the Explore page.** When the hero isn't exploring, show them sitting at a camp on the Explore page. *(Done in v0.11.0.)*

---

## Rework list (added 2026-12-18)

This is the user's list from December 18, kept close to their words. After it come the world plan (WO) and other ideas already waiting in DESIGN.md and earlier talks (ID). We work through all of it one point at a time:
1. Claude presents the point.
2. The user pitches it.
3. Claude asks what it needs to know.
4. Claude drafts it.
5. The user changes the draft (and gets another one) or accepts it.

Nothing is built until a draft is accepted. Each point has a code so it's easy to refer to.

### The order (agreed 2026-12-18)
Claude's suggested order, which the user accepted. A point that's split over two steps says which part is in each, in brackets.

**1. Materials and crafting numbers.** Areas, enemies and crafts all hand these out, so they're settled first. *(Built in v0.25.0. Every point drafted and accepted 2026-12-18. CR6 and CR8 were checked: CR0 covers their XP, and CR5 brings Tailoring's curing and lining.)*
- GA2 Mining: stone
- CA1 (the materials): planks, sand and glass, special stones
- CR2 Cooking: three meats
- GA5 (hide and fur) with CR5 Leatherworking: leather tiers
- CA2 (the seeds) with GA1 bird's nests
- CR0 and CR1 crafting XP and level unlocks, checking CR6 and CR8 along the way
- CR4 Alchemy: bottle sizes and herb effects (it follows on from CA1's vials)

**2. Enemy loot and trophies** *(Built in v0.26.0, with the two hotfixes. Every point drafted and accepted 2026-12-19.)*
- *Hotfix in this build (reported by the user, 2026-12-19):* mining a stone or sand spot while exploring gave Mining XP but trained its own hidden mastery, not the Stone vein's or the Sand Pit's.
  - The fix: they train the Stone vein's or Sand Pit's mastery, like every other spot trains its idle twin, and use it for speed and double hauls.
  - Mastery already earned on Fieldstones, Mossy Boulders and Scree moves to the Stone vein (added together), and Brook Sand, Silt Bank and Black Sand to the Sand Pit.
  - The Completion Log stops listing them separately.
- *Hotfix in this build (reported by the user, 2026-12-19):* since v0.25.0 reordered some unlocks, Jewelcrafting's recipes (and Woodworking's) no longer show in level order. Everywhere they appear (the crafting page, the Bank and the Completion Log), they're put back in recipe-level order.
- FI2 enemy loot
- WO11 combat-only materials *(done: covered by FI2)*
- CR3 Enchanting: magical parts and the new magic types
- FI1 fighting the whole area, EX5 elites and trophies, and BA4 tiered items (meat, treasures, trophies)

**3. Explore: redo the three built regions**
- First, the rules every area follows:
  - EX1 spots that fit the place, EX2 planets in most places, and CA4 (the astrology encounters)
  - GA4 foraging favor, GA6 extracting sites and GA7 thieving in the world
  - GA3 and GA5 (the regional pools)
  - EX6 dungeons
  - TO1 town areas and shops
  - ID3 landmarks and ID4 the wandering trader
- Then each region in turn, with EX3 (its landing area), EX4 (its areas) and EX7 (its new areas, and a secret area). A secret area that needs a questline waits for ID1.
  - Greenmeadow
  - Mirewood
  - The Greyspine (WO1), replacing Cinder

**4. Camp**
- CA1 (the buildings)
- CA2 (farm sections and grow times)
- CA3 the stable and mounts
- ID5 Brewing
- CA4 (the planet rebalance)

**5. Hero**
- HE2 classes and HE1 character creation
- BA2 equipment slots and BA3 more weapons
- CR7 Woodworking and shields, with ID7 special arrows
- ID6 Ward

**6. Lucky Coins and rebirth**
- CL1 coins from the log and CL3 its clean-up
- CL2 repeatable purchases and ID2 unlocks after several rebirths
- ID10 a mastered perk
- AC1 achievements
- ID1 quests
- ID11 retune the life pace, now that the regions and coins have changed

**7. UI pass**
- BA1 the bank
- HE3 the hero screen
- SE1 accent and background colors
- CA0 Astrology to Camp and OT2 an alphabetical sidebar
- OT1 the overall refresh, with OT3 mastery information and OT4 tooltips
- ID8 sound

**8. The new regions**
- ID9 the world's name and story
- WO2 Hollowdeep, WO3 Sunreach, WO4 the Shattered Isles and the boat, and WO5 Frostmarch
- WO6 the planes, WO7 Light and Dark, and WO8 the END
- Each region brings WO9 (its materials) and WO10 (resistances).

### Explore
The bones are good, but it needs a lot of work. Go one region at a time. Redo the areas already built first, then build the new regions using what we learn.

- [ ] **EX1 More spots, and they fit the place.** Spots match how you'd really travel. Down a path you might see a fallen tree by the side and chop it for wood. You wouldn't see a fallen tree in a cave. In the mountains there's stone everywhere, but flora is thin.
- [ ] **EX2 Astrology in most places.** Planets to study turn up in most areas. Most, not all.
- [ ] **EX3 A landing area for each region.** For Greenmeadow it's a footpath through the region.
  - It offers a little of everything and specializes in nothing.
  - On it you can find most things:
    - trees, both standing and fallen
    - flora of every kind
    - the occasional creek or stream to fish
    - rocks to break into stone, with the odd ore or gem
    - wildlife to hunt
    - magical spots to extract
    - planets to study
    - people to steal from
    - maybe a travelling craftsman or farmer who helps with a crafting skill
    - enemies to fight
    - new areas to find
  - Its downside is that it has too much. It takes a while to chart, because it covers the whole region: paths, roads and trails.
- [ ] **EX4 Expand the other areas.** They're mostly set up already and need tuning and more to do. For example, Brookside is a clear brook under the pines, so its flora and fauna are already set.
  - Fishermen would be there, which gives both social and thieving encounters.
  - You could help a fisherman reel in a big fish, fend off an enemy, or steal from them.
  - They might share information that gives a buff.
  - Work out ideas like these for each area as we go through the regions.
- [x] **EX5 Elites and trophies.** Elites stay in every area except the landing area, and they work about the same as now. Find something to do with trophies. *(Trophies built in v0.26.0 (the Trophy Hall); elites stay as they are.)*
- [ ] **EX6 Dungeons.** Boss areas are now called dungeons. They feel alright, but they should feel different from normal areas.
- [ ] **EX7 More areas per region.** Regions don't all need the same number of areas. Make areas that make sense for each region. For Greenmeadow:
  - the footpath, the brook, hills, cairns and a forest
  - an area for each town
  - maybe a secret area that a questline, an item or random conditions unlock

### Fight
- [x] **FI1 Fight the whole area.** Maybe an option to fight all the enemies in an area. Or that's how it works by default, and focusing on one enemy needs something, maybe its trophy. Trophies would then have to be rarer. *(Built in v0.26.0.)*
  **Accepted draft for FI1, EX5 and BA4's trophies (2026-12-19), built with the rest of step 2.** The user pitched the new enemies, the Trophy Hall and the borders.
  - **New enemies:**
    - Brookside: Goblin Scrapper (3).
    - Meadow Hills: Goblin Scout (4), with a bow.
    - Old Cairns: Goblin Hexer (5).
    - Goblin Warren: Scrapper, Scout and Hexer at 6, and Goblin Brute (8).
    - Birchwater: Cutpurse (11), a dagger rogue.
    - The Deep Fen: Sniper (15).
    - The Sunken Court: Trickster (17), a magic rogue.
    - Bandit Stronghold: Cutpurse 19, Sniper 21, Trickster 20 and Guard Dog 20.
    - Cinder waits for its region pass.
  - **Renames:** Road Bandit → Cutpurse and Bandit Archer → Sniper, keeping their kills and mastery.
  - **Enemies in two places:** the same goblin in two areas is two enemies with one name. The Fight page shows each one's level, and each keeps its own kills, finds and mastery. Today's Warren Scrapper and Hexer keep their records as the Warren versions.
  - **Loot (FI2 rules):**
    - Scout: gold, pine bow 3%.
    - Brute: more gold, copper mace 3%, gems.
    - Cutpurse: gold, iron dagger 3%.
    - Sniper: gold, birch bow 3%.
    - Trickster: gold, Greater Essence, Hex Charm 20%.
    - Guard Dog: 2 Meat, Light Hide and Light Fur, Bones 30%.
  - **Stats and weaknesses:** stats like other enemies of their level. Weaknesses are set so each region still evens out.
  - **Charting:** each area gains an enemy to find. If it slows too much, the new enemies need fewer finds (pace bot).
  - **Fighting a whole area:** "Fight the whole area" on the Fight page picks each foe at random from the area's unlocked regular enemies. Picking one enemy stays as it is, and elites stay a separate pick. (Claude's opinion, accepted.)
  - **The Trophy Hall** (a camp building):
    - Levels 1 / 2 / 3 open shelves for Greenmeadow, Mirewood and Cinder.
    - It needs Construction 9 / 18 / 28 and costs 60 / 180 / 360 Planks and 20 / 30 / 40 Bricks.
    - Displaying a trophy uses one up. An elite's trophy gives +3% damage and −3% damage taken in its area; a boss's in its boss area.
    - With all four of a region's trophies up, every bonus doubles (+6% / −6%) and covers the whole region.
    - It starts over at rebirth with the camp.
  - **Trophies:** elites drop theirs on 25% of wins and bosses on 50%. They sell for 4× (elites) and 2× (bosses), so the gold per kill stays the same. Elites still need 3 wins each for the boss area.
  - **Borders:** bosses get today's elite border; elites get a new mid-blue one.
  - **Later:** treasure and gem tiers (the rest of BA4) come in step 3 with the fishing pools.
- [x] **FI2 Enemy loot that fits the enemy.** (The user is excited for this one.) A rat drops what a rat would drop: some meat, bones or fur. Decide which drops are rolled and which are guaranteed for some enemies. *(Built in v0.26.0.)*
  - Enemies with weapons and armor drop weapons and armor.
  - Beasts drop meat, bone, hide, fur, scales or whatever fits.
  - Magical enemies drop magical items.

  **Accepted draft (2026-12-19), built with the rest of step 2:**
  - **Rules:**
    - Beasts always drop their meat (by size, CR2) and their hide, fur or Scales (Light in Greenmeadow and Mirewood, Thick in Cinder). Bones are a rolled extra.
    - Armed people always drop gold, as now. 3% of kills drop a piece of what they carry, from their region's tier, with a quality roll.
    - Magical enemies always drop their region's essence. 20% of kills drop their own magical part.
    - Gems come only from people, golems, elites and bosses, at today's chances.
    - Elites and bosses follow their kind's rules, two to three times bigger, and keep their trophies, gold, uniques and the first-win coin.
    - Drops that don't fit are gone: fish and logs from beasts, and ore and herbs from people.
  - **New items:**
    - **Bones:** they sell for now (step 4 may give them a use).
    - **Scales:** they make Scaled leather (1 leather + 2 Scales) and its own armor set for tiers 2 and 4 (Scaled Leather Cap, Boots, Gloves and Jerkin), as strong as the Studded set. Fire resistance may come later with WO10.
    - **Seven magical parts:** Grave Dust, Hex Charm, Wisp Glow, Witch's Knot, Golem Core, Cinder Ash and Imp Horn. They sell until CR3 decides their use.
  - **Greenmeadow:**
    - Field Rat: 1 Meat, 1 Light Fur; Bones 20%.
    - Brook Crab: 1 Meat.
    - Wild Boar: 1 Thick Meat, 2 Light Hide; Bones 30%.
    - Hill Wolf: 2 Meat, 1 Light Hide, 1 Light Fur; Bones 30%.
    - Restless Bones: 1–2 Lesser Essence, 2–4 Bones; Grave Dust 20%.
    - Cairn Spider: 1–3 Nettle Fibre; Lesser Essence 30%.
    - Goblin Scrapper: 8–20 gold; Copper Dagger or Sword 3%, gem 5%.
    - Goblin Hexer: 10–25 gold, 2–4 Lesser Essence; Hex Charm 20%, gem 6%.
    - Mother Gnaw (elite): Tail, 3 Meat, 3 Light Fur, 2 Bones; gem 6%.
    - Old Tusk (elite): Tusk, 3 Thick Meat, 5 Light Hide, 2 Bones; gem 8%.
    - Cairn Warden (elite): Seal, 3–6 Lesser Essence, Grave Dust, 15–35 gold; gem 10%.
    - The Goblin King (boss): Tooth, 120–180 gold; Copper gear 25%, gem 15%, Gloves 4%.
  - **Mirewood:**
    - Bog Toad: 1 Meat; Bones 20%.
    - Mire Leech: 1 Meat.
    - Marsh Lurker: 1 Thick Meat, 2 Light Hide; Scales 25%, Bones 30%.
    - Will-o'-Wisp: 1–2 Greater Essence; Marshmint 40%, Wisp Glow 20%.
    - Fen Witch: 15–45 gold, 1–2 Greater Essence; Witch's Knot 20%, gem 4%.
    - Drowned Knight: 15–35 gold; Iron armor 3%, Bones 30%, gem 4%.
    - Road Bandit: 25–60 gold; Iron Dagger, Sword, Rapier or Mace 3%, gem 6%.
    - Bandit Archer: 25–60 gold; Birch Shortbow or Longbow 3%, gem 7%.
    - Gulper (elite): Stone, 3 Meat, 2 Bones; gem 10%.
    - Lanternjaw (elite): Lure, 3 Thick Meat, 4 Light Hide, 3 Scales; gem 12%.
    - The Mire King (elite): Crown, 50–130 gold, 3–6 Greater Essence, Grave Dust; gem 12%.
    - Bandit Captain (boss): Badge, 300–500 gold; Iron gear 25%, gem 20%, Sabre 4%.
  - **Cinder:**
    - Cave Bat: 1 Meat, 1 Thick Fur.
    - Ash Lizard: 2 Meat, 1 Scales; Bones 30%.
    - Charred Husk: 1–2 Pure Essence; Oak Log 60%, Cinder Ash 20%.
    - Rock Golem: 2–5 Cobalt Ore, 3–6 Stone; Golem Core 20%, gem 6%.
    - Magma Slug: 2 Meat; Pure Essence 30%.
    - Ember Imp: 40–120 gold, 1–2 Pure Essence; Imp Horn 20%, gem 5%.
    - Cinder Wyrmling: 1 Thick Meat, 2 Scales; Bones 30%.
    - Ash Cultist: 60–140 gold, 2–4 Pure Essence; Oak Staff or Wand 3%, gem 8%.
    - Scorchback (elite): Plate, 3 Thick Meat, 4 Scales; gem 15%.
    - Kiln Golem (elite): Heart, 5–10 Cobalt Ore, 6–12 Stone, Golem Core; gem 15%.
    - Magmaw (elite): Core, 3 Thick Meat, 3–6 Pure Essence; gem 18%.
    - The Cinder Drake (boss): Scale, 3 Prime Meat, 6 Scales, 3 Bones; gem 25%, Crown 4%.
  - **Pace:** fights stop handing out fish, logs and ore (apart from golems). The pace bot checks it.

### Towns
- [ ] **TO1 Town areas unlock shops.** Buying works well. Tie a town's exploring area to the Shop tab.
  - Exploring the town unlocks different shops.
  - Most thieving can happen in town.
  - Each time you run into a shop, you build a relationship with the shopkeeper toward a discount.
  - Add more crafting and social checks here.

  This takes in the older "Street encounters in towns" item.

### Hero
- [ ] **HE1 Character creation.** A page for a new game and for each rebirth.
  - Needed: pick a class before you spawn.
  - Nice to have, if it isn't too much: a small creator with a few hairstyles, hair colors, skin colors, gender and outfits. It's fine to hold off on this.
- [ ] **HE2 Real classes.** Constellations give buffs that carry through lives, but the classes themselves should feel different.
  - A few skills, magic, passives, and weapon and armor restrictions.
  - Maybe different starting stats, or attributes that scale differently by class.
  - Class level shapes the life. Class mastery decides what the hero carries into the next life.
- [ ] **HE3 Hero screen update.** Most of the hero UI should be updated. Most of the rest of the UI gets a light clean-up too (see OT1).

### Bank
- [ ] **BA1 Bank UI.** The biggest UI update of all, with filters to show different kinds of items.
- [ ] **BA2 Equipment slots.** Rework them.
- [ ] **BA3 More weapons.** Add a few.
- [ ] **BA4 Tiered items.** *(Meat done in v0.25.0 and trophies in v0.26.0; treasure and gems come in step 3.)* Rework some tiered items: meat, treasures and trophies in particular.

### Gathering
- [x] **GA1 Woodcutting: bird's nests.** Woodcutting is fine. Maybe add a rare bird's nest: a chest that gives a handful of seeds and the occasional egg. *(Built in v0.25.0.)*
- [x] **GA2 Mining: stone.** Stone becomes a tier 1 mining spot. *(Built in v0.25.0.)*
  - Most areas in region 1 have stone, and one area has a better chance of a copper vein.
  - Every area has stone unless it really isn't likely there.
  - A region's stone has a rare chance of ore up to that region's ore. Region 1 stone has a rare chance of copper ore. Tier 6 stone has a rare chance at any ore up to tier 6.
  - Gems stay a rare mining drop.

  **Accepted draft (2026-12-18), built with the rest of step 1:**
  - **Stone** stays one tier 1 item, and bricks stay 2 Stone → 1 Brick (CA1 may change that).
  - **The idle Stone vein** sits next to Copper, Iron and Cobalt.
    - It works like tier 1: level 1, 3 s, 10 XP and 1 Stone a swing, with mastery as usual.
    - It gives Stone only: no ore and no gems.
    - It unlocks after 4 finds of any stone spot while exploring.
  - **Exploring stone spots,** one kind per region:
    - Fieldstones in Greenmeadow (Mining 1, 3 s / 10 XP).
    - Mossy Boulders in Mirewood (Mining 10, 4 s / 20 XP).
    - Scree in Cinder, later the Greyspine (Mining 20, 5 s / 38 XP).
    - Each gather gives 1 Stone (3 from a rich spot).
    - 5% of gathers also give an ore: Greenmeadow copper; Mirewood iron 60% and copper 40%; Cinder cobalt 50%, iron 30% and copper 20%. Later regions give their own ore half the time, and the rest is shared by the lower ores, rarer as the tier drops.
    - 1% of gathers give a gem, with today's odds.
  - **Charting:** every stone spot counts toward the one idle vein. Once that vein is unlocked, stone spots never hold up charting.
  - **Placement:** every area gets a stone spot for now. Step 3 decides each area by its theme.
  - **Ore veins** give ore, a 10% chance of a Stone (100% before) and a 1% chance of a gem.
    - They stay where they are until step 3.
    - From then on, every region needs at least one area where its vein always shows up.
  - **Chances shown as percentages:** all of the game's "1 in N" text switches. The fractions option comes with SE1.
  - **Old saves:** a hero with any ore vein unlocked gets the Stone vein unlocked too, so charted areas keep their elites.
  - **Pace:** the pace bot checks charting. If it slows too much, stone spots turn up less often than other spots.
- [ ] **GA3 Fishing: regional pools? (undecided)** Not touching fishing this time. The idea: a few fish for each region, and the idle spots fish from that region's fish all together. The worry: that's a lot of fish and cooking recipes to add.
- [ ] **GA4 Foraging.** The user really likes how it came out. Maybe split up the foraging spots, or have each exploring area favor one kind of foraging.
- [ ] **GA5 Hunting.** *(Hide and fur by weight was built in v0.25.0; the regional pool comes in step 3.)* Fine as is. Maybe add a pool spot for each region with its other huntable beasts, like the fish idea. The user is thinking about making hide and fur one thing. Settle that with Leatherworking (CR5).
- [ ] **GA6 Extracting in the world.** Expand it mainly on the exploring side. You come across a magical place and the hero extracts some of its magic. For example:
  - a dryad's grove
  - a crossing of the world's leylines
  - a tree struck by lightning
  - a spot where a magical creature unleashed a massive spell
  - an old arcane device in some ruins

  The sites can have any magical-sounding names, and they all give the same resource. The idle spots keep names like lesser nexus.
- [ ] **GA7 Thieving in the world.** Also mainly on the exploring side, which adds many more people and places to steal from.
  - Most exploring thieving encounters are exploring-only and drop the region's common items and materials.
  - The people with unique and rarer items are met while exploring, and then they also unlock for idle thieving.
  - A few exploring-only spots have unique items too.

### Crafting
- [x] **CR0 Level unlocks and XP across the crafts.** Readjust both. For example, in Jewelcrafting the amulets give far more XP than the rings, even though most rings need a higher level. It feels off when a newly unlocked level 7 recipe gives the same XP as the level 1 recipe. *(Built in v0.25.0.)*
- [x] **CR1 Smithing.** Some work on recipe XP and level unlocks. *(Built in v0.25.0.)*

  **Accepted draft for CR0 and CR1 (2026-12-18), built with the rest of step 1:**
  - **XP rule:** a recipe's XP = materials used × the XP one material is worth at the recipe's level.
    - That worth rises smoothly from one tier's first level to the next: about 8% a level in tier 1, 6.6% in tier 2 and 6% in tier 3.
    - Each tier's first level keeps today's numbers.
    - Time rises the same smooth way, and bigger recipes take longer.
    - Every craft still levels at the same pace per material gathered.
  - **Cheaper recipes unlock first:**
    - Jewelcrafting: rings first, the two amulets last. In tier 1 that's Quartz 1, Garnet 2, Topaz 4, Pearl 5, Sapphire 6, Starstone 7, Amulet of Vigor 9, Amulet of Clarity 10.
    - Woodworking: Club +0, Spear +2, Shortbow +4, Shield +6, Longbow +9.
    - Smithing, Enchanting, Leatherworking, Tailoring and Alchemy keep their order.
  - **So every new unlock in a tier pays more than the ones before it.** Tier 1 examples:
    - Jewelcrafting: 23 / 24 / 28 / 31 / 33 / 36 / 83 / 90.
    - Smithing: 15 / 16 / 19 / 20 / 33 / 36 / 51 / 60.
    - Woodworking: 15 / 26 / 41 / 60 / 105.
  - **Shared levels:** a recipe at a tier's last level pays the next tier's rate per material, so it can out-pay that tier's first recipe per action, but never per material.
  - **Cooking:** fish keep their tier's numbers, and meals follow the rule.
  - **New recipes:** all the new step 1 recipes follow it too.
  - **Pace:** crafts level faster (later recipes pay up to about 1.85× per material), and that's kept. The pace bot reports it.
  - **Saves:** nothing to convert. Mastery stays with each recipe.
- [x] **CR2 Cooking: three meats.** Meat, Thick Meat and Prime Meat. *(Built in v0.25.0.)*
  - Small, weak animals drop Meat, in amounts that depend on their size.
  - Bigger, tougher animals drop Thick Meat, also by size.
  - The biggest, strongest animals drop Prime Meat.
  - Husbandry animals follow the same chart.
  - Recipes change to match. For example, turnip stew could cost 1 turnip and 1 or 2 meat.

  **Accepted draft (2026-12-18), built with the rest of step 1:**
  - **Meats:** the raw meats are Meat, Thick Meat and Prime Meat. They cook into Cooked Meat, Cooked Thick Meat and Cooked Prime Meat.
  - **The animal decides the meat:**
    - Small and weak animals give Meat.
    - Big, tough ones give Thick Meat.
    - The biggest beasts (drakes, great elites, later giants) give Prime Meat.
    - The amount goes by size: small 1, medium 2, large 3. Hunting animals get their numbers in GA5 and enemies in FI2.
  - **Hunting for now:** the Meadow Hare, Marsh Otter and Ember Fox are small and give 1 Meat each.
  - **Husbandry:**
    - Meadow Hen gives 1 Meat, Marsh Goat 2 Meat and Ember Ox 2 Thick Meat. Later, bigger animals give Prime Meat.
    - The named cuts go away.
    - Eggs, milk, wool and the Storehouse are unchanged.
  - **Cooked meats:**
    - Cooked Meat: Cooking 1, heals 25.
    - Cooked Thick Meat: Cooking 20, heals 80.
    - Cooked Prime Meat: Cooking 50, heals about what the tier 6 fish heals.
    - Each has the time and XP of the matching tier's fish (tier 1, 3 and 6), and burns as usual.
  - **Meals** keep their heals:
    - Turnip Stew is 1 Turnip + 1 Meat.
    - Leek Hotpot is 1 Leek + 2 Meat.
    - Pepper Steak is 1 Fire Pepper + 1 Thick Meat.
    - Later meals use more Thick Meat, then Prime Meat.
  - **Until step 2,** Thick Meat comes only from oxen, and Prime Meat has no source yet.
  - **Old saves:**
    - Meat Chunks become Meat, and Cooked Meat Chunks become Cooked Meat.
    - Raw Hen Legs become 1 Meat each, Goat Chops 2 Meat and Ox Steaks 2 Thick Meat.
    - The Meat Chunk's mastery carries over.
    - The Completion Log and achievements use the new names.
- [x] **CR3 Enchanting: new magic types.** At some point, expand it to cover the new magic types, maybe using magical parts from magical beasts. Bird's nests' Wild Eggs (GA1) are meant to be used in Enchanting eventually (decided 2026-12-18). *(Built in v0.26.0.)*
  **Accepted draft (2026-12-19), built with the rest of step 2.** The pitch was Claude's suggestions, accepted by the user.
  - **Six weapon enchantments,** one per element:
    - Flame (Fire): Cinder Ash or Imp Horn.
    - Tide (Water): Witch's Knot.
    - Stone (Earth): Golem Core.
    - Gale (Air): 1 Wild Egg.
    - Radiance (Light): Wisp Glow.
    - Shadow (Dark): Grave Dust or Hex Charm.
  - **Effect:** every hit the weapon lands also deals 10 / 15 / 20 / 25 / 30% of its damage as the element, by essence tier.
    - It counts as magic damage, so enemy magic resistance and the enemy's weakness or resistance to the element apply.
    - On a wand or staff it adds to the channeled element.
  - **Cost:** 20 essence of the tier plus 5 of the element's parts (5 of one kind where there are two). Air takes 1 Wild Egg.
  - **Unlock:** at each tier's level +5 (Enchanting 6 / 15 / 25).
  - **XP and rules:** 100 / 250 / 600 XP, as now. One enchantment per item, and a new one replaces the old. They're listed on the Enchant gear tab, and gear value adds the essence's worth.
  - **Later:** armor wards against the elements come with hero resistances (WO10), using the same parts. No charms or new magic weapons, and the existing four enchantments are unchanged.
- [x] **CR4 Alchemy: bottle sizes and herb effects.** Okay as is for now. An idea from 2026-12-18, while discussing CA1: *(Built in v0.25.0.)*
  - Alchemy could blow bigger glass bottles for higher-tier potions and poisons.
  - Each herb would have its own effect, and a bigger bottle makes a stronger version of that potion or poison.
  - This would expand Alchemy a lot without adding a bunch of new herbs.
  - CA1 brings glass and vials first, so they should leave room for bottle sizes.

  **Accepted draft (2026-12-18), built with the rest of step 1.** The user's pitch was to split Alchemy into skill potions and combat potions.
  - **Slots:**
    - One skill potion slot. It works while doing either of its skills, idle or at exploring spots, and lasts 100 actions.
    - One combat potion slot on the Fight and Explore pages. A potion lasts 10 fights and the Poison lasts 30 hits. It replaces the separate Potion and Poison pickers.
    - Mastery still makes brews last longer.
  - **Plants and bottles:** each plant makes one potion, and the bottle sets its strength.
    - Vial: Alchemy 1, 1 Glass → 5, 2 plants.
    - Flask: Alchemy 20, 1 Glass → 2, 3 plants.
    - Bottle: Alchemy 40, 1 Glass, 4 plants.
    - Decanter: Alchemy 60, 2 Glass, 5 plants.
    - Jug: Alchemy 80, 3 Glass, 6 plants.
    - A recipe's level is the higher of the bottle's level and the plant's tier level. Logs and ore are no longer used.
    - Names follow the bottle: Vial of Might… Jug of Might.
  - **First build (tiers 1–3):**
    - Sunpetal: Might, +10 / 20 / 30 / 40 / 50% damage.
    - Bitterweed: Poison, 1 / 4.5 / 10 / 18 / 29 damage a second for 5 s per hit.
    - Bogshade: Warding, −10 / 20 / 30 / 40 / 50% damage taken.
    - Marshmint: Angler's Brew (Fishing: +25% treasure chance per size; Cooking: burn chance 5 points lower per size).
    - Emberleaf: Forgefire Tonic (Mining: +25% gem chance per size; Smithing: quality as if mastery were 5 levels higher per size).
    - Ashcap: Gatherer's Draught (Foraging: +25% seed and toxic plant chance per size; Alchemy: brews last 10% longer per size).
  - **Later plants:**
    - Frostleaf: Clarity (mana). Moonshade: Arcana (spell damage). Starbloom: Astrology + Exploration. Dreadroot: Precision (hit chance).
    - Tiers 6–10 get names to fit Renewal, Swiftness, Evasion and Resistance, and the skill pairs Woodcutting + Woodworking, Hunting + Leatherworking, Extracting + Enchanting, Thieving + Jewelcrafting, Tailoring + Construction, and Farming + Husbandry.
    - Each skill's buff is set when its plant arrives, never just "faster" or "more". Any plant can swap, for example to bring Woodcutting's potion earlier.
  - **XP** follows CR0, with the plants and the bottle counted as materials.
  - **Old saves:**
    - Old potions and poisons become the new ones, rounding up: tier 1 → Vial, tiers 2–3 → Flask, tiers 4–5 → Bottle.
    - If both a potion and a poison were picked, the potion takes the combat slot.
    - Mastery moves to the matching recipe, keeping the highest.
  - **Pace:** the pace bot checks fights that use potions.
- [x] **CR5 Leatherworking: leather tiers. (The user wants Claude's opinion.)** The user worries this idea may be over-complicated, over-simplified, or both. *(Built in v0.25.0, with GA5's hide and fur.)*
  - Refine hides into tiered leather: Light, Thick, Sturdy and so on.
  - Each weight has a normal leather and a Studded one, which gives two tiers per weight. Higher-tier leather gets its own weight.
  - Or: keep Hare Leather, Otter Leather and the rest, and add a studded version of each.
  - Scaled leather could fit in too.

  **Accepted draft, with GA5's hide and fur (2026-12-18), built with the rest of step 1:**
  - **Weights:** hides and furs come in five weights, each covering two tiers: Light 1–2, Thick 3–4, Sturdy 5–6, Heavy 7–8 and Prime 9–10.
    - Each animal gives one weight, set by its size and toughness, roughly in step with its region.
    - The amount goes by size, like meat: small 1, medium 2, large 3.
    - Hare and Otter give Light; the Ember Fox gives Thick.
  - **Leatherworking:**
    - It tans 1 hide → 1 leather of the same weight at the weight's first level (1 / 20 / 40 / 60 / 80).
    - It turns 1 leather + 2 studs → the next tier's Studded leather (level 10 / 30 / 50 / 70 / 90). Studded Light Leather uses Iron Studs.
    - Scaled leather is 1 leather + 2 Scales, a second route to the even tiers, as strong as Studded. Scales are one item that reptiles and drakes drop, so it arrives in step 2. A fire resistance bonus can come with WO10.
  - **Smithing** turns 1 ore → 5 studs of that ore, at the ore's level.
  - **Tailoring:**
    - It cures 1 fur → 1 fur cloth of the same weight.
    - It turns 1 fur cloth + 2 fibre of the next tier → Lined fur cloth for the even tier. Lined Light Fur Cloth uses Reed Fibre.
    - Fibre cloth doesn't change.
  - **Armor** uses leather or fur cloth instead of hides or fur.
    - Each piece keeps its counts (2 / 2 / 2 / 4), levels and stats.
    - Names follow the material: Light Leather Cap, Studded Leather Cap, Thick Leather Cap, Light Fur Hood, Lined Fur Hood…
  - **The Shelter** takes Light Hides for levels 1–2 and Thick Hides for level 3.
  - **Old saves:**
    - Hare and Otter hides and furs become Light; Fox hides and furs become Thick.
    - Armor keeps its stats and quality under the new names.
    - Recipe mastery carries over.
  - **Pace:** CR0's XP pass evens out the extra steps, and the pace bot checks DEX and INT heroes' gear.
- [x] **CR6 Tailoring.** Fine for now. *(Checked in step 1: CR0 covers its XP, and CR5 brought curing and lining.)*
- [ ] **CR7 Woodworking.** More weapons and armor will help it. Maybe bring normal arrows back as equipment (see Special arrows above). Shields beyond wooden ones: Leatherworking makes a leather-bound shield and Smithing makes metal shields.
- [x] **CR8 Jewelcrafting.** Fine for now. There's no idea yet for expanding it without making it too complicated. *(Checked in step 1: CR0 covers its XP and order.)*

### Camp
- [ ] **CA0 Move Astrology to the Camp section.**
- [ ] **CA1 Construction: a building for each craft, and new materials.** *(The materials half was built in v0.25.0; the buildings come in step 4.)*
  - Split the Workbench into a building for each craft: a smithy for Smithing upgrades, an enchanting table for Enchanting, a better telescope for Astrology, and so on.
  - New materials: sand refined into glass, and glass for potion bottles.
  - Planks become one item instead of a tier of planks. Better wood gives more planks: 1 pine log makes 1 plank and 1 birch log makes 2.
  - Maybe stone works the same way, plus special stones like marble for statues.

  **Accepted draft for the materials half (2026-12-18), built with the rest of step 1:**
  - **Planks:**
    - There's one Plank item. Each wood has its own recipe that saws 1 log into as many planks as the wood's tier: Pine 1 (Construction 1), Birch 2 (10), Oak 3 (20), and so on up to 10. Each recipe has its tier's time and XP.
    - Each recipe keeps its own mastery. The free extra gives another log's worth.
    - Lode's 10% gives that wood's plank count.
    - The Reeve gives "2 Planks or 2 Bricks".
  - **Building costs:** the same logs as today in the tier's wood.
    - Shelter: 60 / 180 / 360 planks.
    - Workbench and Lookout: 80 / 240 / 480.
    - Garden, Pasture and Storehouse: 40 / 120 / 240.
    - The Cookfire still uses no planks.
  - **Bricks** stay 2 Stone → 1 Brick. Special stones and marble come in step 4 with what uses them.
  - **Sand:**
    - Sand is a tier 1 item.
    - Exploring sand spots by water, dug with Mining, one kind per region with the region's level, time and XP. Each gives 1 Sand (3 from a rich spot).
    - For now: Brook Sand in Brookside, Silt Bank in Birchwater and Black Sand in Cinder Caves.
    - The idle Sand Pit: level 1, 3 s, 10 XP and 1 Sand. It unlocks after 4 finds of any sand spot, and after that sand spots never hold up charting.
  - **Glass and vials:**
    - Construction makes 2 Sand → 1 Glass at level 1, like bricks, with the same mastery, Workbench and planet bonuses.
    - Alchemy makes 1 Glass → 5 Glass Vials at level 1.
    - Every potion and poison uses 1 vial. The vial is the smallest bottle, which leaves room for CR4's bigger ones.
  - **Old saves:**
    - Old planks become new planks by the logs that went into them: Pine 2, Birch 4, Oak 6.
    - Plank mastery carries over to the matching wood's recipe.
    - If an area that gets a sand spot is already charted, the Sand Pit starts unlocked.
  - **Pace:** the pace bot checks the new sand spots and the vials.
- [ ] **CA2 Farming: a seed for everything, and separate sections.** *(The seeds half was built in v0.25.0; the sections and grow times come in step 4.)*
  - A seed for every crop, herb, tree and so on.
  - Separate sections: a field for crops, a greenhouse for herbs and a big plot for tree farms. Construction upgrades expand each one.
  - Adjust grow times, so some things take longer, like trees.

  **Accepted draft for the seeds half, with GA1's bird's nests (2026-12-18), built with the rest of step 1:**
  - **A seed for every crop:**
    - Tier 1: Turnip Seeds, Sunpetal Seeds, Pine Cone.
    - Tier 2: Leek Seeds, Marshmint Seeds, Birch Seeds.
    - Tier 3: Fire Pepper Seeds, Emberleaf Seeds, Acorn.
    - Each seed grows only its crop (10 per harvest, on today's timers until step 4).
  - **Sources:**
    - Foraging keeps its 25% seed chance: half the time the picked herb's seed, half the time the tier's vegetable seed.
    - Woodcutting gives the chopped tree's seed 5% of the time.
    - Harvests give their seed back 1% per mastery level of that crop (always at 100).
  - **Bird's Nest:**
    - 1% of chops find one. It's opened from the bank like a chest.
    - It holds 2–4 seeds picked at random from every seed in the game, whatever the tier. A higher-tier seed still needs the Farming level to plant.
    - It also has a 10% chance of a Wild Egg, which sells for now and is meant for Enchanting later (CR3).
  - **Omelette:** 2 Hen Eggs → 1 Omelette at Cooking 1. It heals 30, with tier 1 time and XP and the usual burn chance.
  - **Old saves:** each old mixed seed is split evenly among its tier's three new seeds (any leftover goes to the vegetable). Growing plots keep growing.
- [ ] **CA3 Husbandry: a stable for mounts.** A mount goes in its own equipment slot, but works more like food or potions.
  - A horse makes exploring faster.
  - A mule gives more resources from gathering encounters.
  - Maybe a combat mount.
- [ ] **CA4 Astrology: encounters and even planets.** Astrology encounters while exploring, and the planets' upgrades evened out:
  - **Planets with 1 skill (like Rove):** 5 minor and 3 major upgrades. The extra minors tie exploring to another skill, for example a small % boost to mounts.
  - **Planets with 2 skills:** 3 minor and 2 major for each skill.
  - **Planets with 3 skills:** 3 minor and 1 major for each skill.
  - **Stages:** a minor upgrade has 5 stages and a major has 3. Stages can shift a little so the 1-skill and 3-skill planets don't end up with too few or too many. Use the stages to even out the investment.

### Achievements
- [ ] **AC1 More achievements.** Expand them, one time each per account. Make the easy ones harder to reach.

### Completion log
- [ ] **CL1 The log pays Lucky Coins.** It works like the passes in online games, but resets each life instead of each week. Every 10 entries recorded gives a Lucky Coin, for a steady trickle of coins through each life.
- [ ] **CL2 Repeatable Lucky shop purchases.** Purchases that must be bought again each life, so Lucky Coins don't become useless.
- [ ] **CL3 Remove the Achievements section from the log.**

### Settings
- [ ] **SE1 Two theme choices, and chances as percentages or fractions.** Split the theme into an accent color and a background color. Add an option to show chances as percentages (the default) or fractions (added 2026-12-18, while discussing GA2). There are probably other settings to add too.

### Other
- [ ] **OT1 UI refresh.** A light clean-up across the game, not a big change.
- [ ] **OT2 Sidebar in alphabetical order** within each section.
- [ ] **OT3 Mastery information on everything.** Update what each thing shows about its mastery (added 2026-12-18).
- [ ] **OT4 Tooltips.** Update the mouseover tooltips (added 2026-12-18).

### The world plan (from DESIGN.md §8)
Planned and approved 2026-12-18, not built yet. The regions come after the built regions are redone (see Explore).

- [ ] **WO1 The Greyspine (tier 3).** The mountains replace Cinder.
  - Its areas are Shepherd's Rise, Gentian Meadow and The Echoing Caves.
  - Drake's Roost keeps the Cinder Drake and the Cinder Crown.
  - Mountain creatures of the same strength take over, and Cinder's fire creatures move to the Smoking Isles.
  - Cindergate becomes Highgate.

  This was next in DESIGN's build order, and it fits into redoing the third region.
- [ ] **WO2 Hollowdeep (tier 4).** Caves, fungal forests and lost cities: Crystal Caverns, Glowcap Forest, Deephall Ruins, and The Worm's Gullet with The Hollow Worm.
- [ ] **WO3 Sunreach (tier 5).** Rainforest and savanna to desert: Emerald Canopy, Goldgrass Savanna, The Sunscar Dunes, and the Tomb of the Sun-Eaten King.
- [ ] **WO4 The Shattered Isles (tier 6).** Island chains, volcanoes and a city under the sea: The Coral Chain, The Smoking Isles, Coralspire, and The Abyssal Trench with The Leviathan.
  - Reaching it needs a boat, a new Construction build, as well as Exploration 50.
  - Its port takes the name Cindergate.
- [ ] **WO5 Frostmarch (tier 7).** Snowfields, taiga and tundra: The Pale Taiga, Whitewind Snowfields, Rimewind Tundra, and The Giant's Hall with The Rime Giant.
- [ ] **WO6 The elemental planes (tier 8).** Stone (in Hollowdeep), Storm (Sunreach), Flame (the Smoking Isles) and Tide (Frostmarch). Each holds an elemental titan. They open at Exploration 70.
- [ ] **WO7 Light and Dark (tier 9).** They open once all four titans are beaten, at Exploration 80.
  - The Light realm is Starfall Highlands and The Dawn Throne, in the Greyspine, with The Dawnfather.
  - The Dark realm is The Drowned Abyss and The Night Throne, below Mirewood's Sunken Court, with The Nightmother.
- [ ] **WO8 The END (tier 10).** Through a door in Brookside. It opens once both gods are beaten, at Exploration 90. Its boss is The Creator.
- [ ] **WO9 Materials for tiers 4–10.** Every skill has materials for tiers 1–3 only.
  - Tiers 4–5 are named for gathering: Ashwood, Moonsilver, Glass Eel, Ironbark, Emberite and Ember Koi.
  - Tiers 6–10 still need materials.
  - Each region brings its own tier.
- [ ] **WO10 Hero resistances.** Enemy attacks already have a damage type. Gear that resists them comes with the later regions.
- [x] **WO11 Combat-only materials** for the best gear. *(Covered by FI2: Scales and the magical parts only come from fighting. Marked done by the user, 2026-12-19.)*

### Other ideas waiting (from DESIGN.md and earlier talks)
- [ ] **ID1 Quests,** with guaranteed Lucky Coins as rewards.
- [ ] **ID2 Unlocks after several rebirths.** New skills and areas that open only after several rebirths, and more rebirth shop upgrades.
- [ ] **ID3 Landmarks** that raise an area's discovery. They were cut from Milestone 6.
- [ ] **ID4 A wandering trader,** possible now that there's gold and a shop.
- [ ] **ID5 Brewing,** maybe as part of Cooking. It could use the eggs, milk and wool, which only sell for now.
- [ ] **ID6 Ward,** a spell that shields from damage.
- [ ] **ID7 Special arrows.** Arrows counted by quantity that deal magic damage (the item at the top of this file).
- [ ] **ID8 Sound.** Simple retro sound effects with a mute button. They were left out of Milestone 8.
- [ ] **ID9 The world's name and story.**
- [ ] **ID10 A "mastered" perk** for an action at mastery 100. There's none for now.
- [ ] **ID11 The life pace gap.**
  - v0.24.0 measured 9.9 / 7.4 / 6.7 / 5.6 / 5.6 hours for lives 1–5, against targets of 8 / 5.5 / 4.3 / 2.6.
  - What holds later lives back is redoing the three wins over each elite, Drake's Roost, and the Exploration levels for each area.

### How the points connect
Claude's notes, to help put the list in order.
- **Materials touch many points.** Areas, enemies and crafts hand out these materials, so settling them before the area rebuild means each drop is only written once:
  - stone (GA2)
  - planks, sand and glass (CA1)
  - the three meats (CR2)
  - leather and hides (CR5, GA5)
  - seeds (CA2, GA1)
- **Enemy loot** (FI2) needs the meats, hides and scales, the weapons and armor (BA3, CR7) and magical parts (CR3).
- **Trophies** come up in EX5, FI1 and BA4.
- **Mounts** come up in CA3, in CA4 (the mount boost) and in BA2 (the slot).
- **Classes** (HE1, HE2) touch weapon and armor restrictions (BA2, BA3), rebirth and constellations.
- **Each area's pass** (EX1–EX7) also brings in its extracting sites (GA6), its people to steal from (GA7), its planets (EX2, CA4) and what kind of foraging it favors (GA4). For towns it brings in TO1.
- **The world plan** fits the Explore approach:
  - The Greyspine (WO1) is part of redoing the third region.
  - The new regions (WO2–WO8) come after, one at a time.
  - Each new region brings its own materials (WO9), resistances (WO10), town (TO1), extracting sites, people to steal from and planets.
- **The boat** for the Shattered Isles (WO4) is a Construction build (CA1).
- **Quests** (ID1) could unlock the secret areas (EX7) and pay Lucky Coins, along with the completion log (CL1).
- **The wandering trader** (ID4) is close to the travelling craftsman or farmer on the landing areas (EX3).
- **Brewing** (ID5) goes with the meats and Husbandry goods (CR2, CA3).
- **Special arrows** (ID7) go with Woodworking's normal arrows (CR7).
- **Unlocks after several rebirths** (ID2) go with the repeatable shop purchases (CL2).
- **Fishing and hunting pools** (GA3, GA5) are the same idea and could be decided together.
- **Life pace:**
  - CL1 and CL2 change how many Lucky Coins come in each life, which changes the pace measured in v0.24.0.
  - That pace was 9.9 / 7.4 / 6.7 / 5.6 / 5.6 hours for lives 1–5, against targets of 8 / 5.5 / 4.3 / 2.6.
  - The area rebuild will move the pace a lot too, so the gap (ID11) is probably best retuned after it.
- **UI points** (HE3, BA1, SE1, CA0, CL3, OT1, OT2) could be one pass, or each could go with its feature.
