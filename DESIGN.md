# Rebirth Cycle — Design Document

**Status:** Draft v3.6 · 2026-12-19 · Milestones 1–17, the XP update, the first balance pass, ten tiers with stronger rebirths (v0.24.0), the materials rework (v0.25.0, rework step 1) and enemy loot and trophies (v0.26.0, rework step 2) are live. The world plan for ten tiers is in §8; the rework list and its order are in TODO.md.
**Chances** are written as percentages (5%), never "1 in 20" (decided 2026-12-18). The game shows them that way too; an option to show fractions comes with rework point SE1.
**Rule:** Nothing gets built until its plan has been approved. Any change to this document is proposed first, too.

---

## 1. Overview

**Pitch:** An idle RPG where your hero gathers, crafts, fights and explores. Once the first boss falls, you can choose to be reborn: you start over at level 1, but the Lucky Coins you've found come with you and buy permanent upgrades. Each new life gets further than the last.

| | |
|---|---|
| **Genre** | Idle RPG: skill-based progress, one action at a time, progress continues while the game is closed |
| **Inspiration** | Melvor Idle, for the *genre* only. The world, names, items, enemies and art are all original. |
| **Setting** | Fantasy. World name and story to be decided later. |
| **Platforms** | Web browser on phone and computer |
| **Art** | Original 16×16 pixel art |

---

## 2. Core loop

```
Gather → Craft → Fight / Explore → (drops feed crafting) → … → beat the boss → Rebirth → stronger start
```

- Gathering provides raw materials.
- Crafting turns them into gear, tools and food.
- Gear and food let you fight stronger enemies and explore further.
- Combat drops rare materials that only fighting provides, and the best gear needs them.
- Exploring finds gathering spots and enemies, which unlocks them for idle play (see §8).

---

## 3. Idle rules

- **One action at a time.** For example: chopping trees, *or* smithing, *or* fighting, *or* exploring.
- **Two skills run in the background** (v0.19.0): Farming and Husbandry keep going whatever the hero is doing, offline too (see §5).
- **Offline progress.** When you reopen the game, it works out what the hero did while you were away, up to **12 hours**. **Long Rest** in the rebirth shop adds 4 hours per rank (up to 24).
- **Saving.** The game autosaves every few seconds. A save code you can export and import works as a backup and lets you move a save between devices.

---

## 4. Attributes

Six attributes in a D&D style, with **Luck replacing Charisma**. Every attribute starts at **1** and caps at **100**.

**Attributes do not boost skills** (decided 2026-12-12). Skills train them, but their job is powering the hero in combat.

| Attribute | Combat effects |
|---|---|
| **Strength (STR)** | Heavy weapon damage, critical hit damage |
| **Dexterity (DEX)** | Accuracy, attack speed, evasion, light weapon damage |
| **Constitution (CON)** | Max HP, damage reduction, how much food heals |
| **Intelligence (INT)** | Attack spell damage, max mana |
| **Wisdom (WIS)** | Healing spell power, mana refill speed, magic resistance |
| **Luck (LCK)** | Critical hit chance, item drops, and better treasure caches while exploring (+1% gem or treasure chance per Luck, decided 2026-12-12) |

### How attributes grow
- **STR, DEX, CON, INT and WIS** each have their own level and XP bar. They are trained **only by doing things** (there are no free points to assign), and they level more slowly than skills.
- **How much XP (v0.17.0):** each action gives its main attribute **a third of the skill XP** it pays, and its second attribute **a sixth**. So attributes stay the same distance behind skills in every tier. Fights pay attributes by what happens in them (§6).
- **The curve (v0.24.0):** 150 XP for level 2, then **10% more a level**, so level 100 takes **18,790,246 XP**, more than a skill's 11,270,031, because everything feeds attributes. Up to about level 40 an attribute costs a little less than a skill, then more. (Before v0.24.0: 30 XP for level 2 and 9.6% a level, 2,729,258 for 100, on five tiers.)
- **Every "per level" effect of an attribute doubled in v0.24.0** (§6), since attributes reach each tier in half the levels. A hero at a tier is as strong as before.
- **Luck is different.** Luck is never trained. See **§9 Lucky Coins**.

### Attribute mastery
*(Added in v0.5.0.)*
- **Mastery tracks:** STR, DEX, CON, INT and WIS each have a **mastery track from 0 to 100**. It uses the same curve as action mastery: about 5 million XP for 100 (v0.17.0), which takes several lives.
- **Earning it:** every point of attribute XP earned also counts as mastery XP. The mastery bonus itself doesn't add to mastery.
- **Bonus:** each mastery level gives **+1% XP for that attribute** (v0.24.0; 0.1% before), so 100 doubles it.
- **Never resets,** including on rebirth.
- **Luck mastery** is different: see §9.
- All attributes except Luck reset to 1 when you're reborn.

### What trains each attribute

| Activity | Main | Minor |
|---|---|---|
| Woodcutting | STR | CON |
| Mining | STR | CON |
| Fishing | DEX | WIS |
| Thieving | DEX | INT |
| Smithing | STR | INT |
| Cooking | CON | DEX |
| Enchanting | INT | WIS |
| Construction | CON | STR |
| Farming | CON | WIS |
| Husbandry | WIS | CON |
| Astrology | WIS | INT |
| Exploring | Nothing directly: its encounters train attributes (gathering spots and fights as above; traps train DEX when dodged and CON when they hit) | |
| Combat: damage dealt | The weapon's attribute(s) | |
| Combat: damage taken | CON | |
| Combat: dodges and critical hits | DEX | |
| Combat: attack spell damage | INT | |
| Combat: healing from spells | WIS | |

### Weapon scaling
Each weapon type gets more from certain attributes:
- **Swords and clubs:** STR
- **Daggers and shortbows:** DEX
- **Rapiers, spears and longbows:** STR + DEX
- **Maces:** STR + CON
- **Staves and wands:** INT
- **Scepters and crooks:** WIS

### Build examples
- **Warrior:** STR + CON
- **Rogue:** DEX + LCK
- **Battle mage:** INT + DEX
- **Warrior-priest:** STR + WIS

---

## 5. Skills

More skills are planned: see **§16**. All skills level from **1 to 100**, and a new material tier unlocks every **10 levels** (1, 10, 20 … 90), so each skill has **10 tiers** (v0.24.0; five, every 20 levels, before). Five have materials so far; the rest come with the regions of the world plan (§8).

### Ten tiers (v0.24.0, decided 2026-12-18)
- **The curve:** 200 XP for level 2, then **9% more a level** (6.5% before). Level 100 takes **11,270,031 XP** (1,174,725 before).
- **Tier XP:** each tier's actions pay about **1.5 times the XP per second** of the tier before (about 2 times before). Together, each tier takes about **1.6 times as long** as the last. Working only on a tier's own action, its 10 levels take about 13 minutes for tier 1, 22 for tier 2, 35 for tier 3, and up to 14 hours for tier 10 (38 hours from 1 to 100).
- **Tier stats** (time / XP per action): 3s / 10, 4s / 20, 5s / 38, 6s / 68, 7s / 118, 8s / 200, 9s / 340, 10s / 570, 11s / 940, 12s / 1,540.
- **Every level moved:** levels tied to a tier halved (an old 40 is now 20). Steps inside a tier squeezed into its 10 levels, by about two thirds: Smithing's eight items now open at +0, +1, +3, +4, +5, +6, +7 and +9 (+0 to +14 before), and other crafts the same way. Enemy levels halved, so did the spells' attribute levels and the planets' Astrology levels. Areas still open at **+0 / +3 / +6** from their region's level and elites roam from **+3 / +6 / +9**; towns open at +5 (5, 15, 25).
- **The goal:** the first lives stay in the first half of the tiers. Established heroes spend the middle tiers building mastery, and the last tiers are meant for heroes with many lives of rebirth power behind them.
- **Saves (v24):** each hero keeps their place in their tier. Old levels 1–20 became 1–10, and from there each old level is half a new one (40 → 20, 25 → about 12, 100 → 50). Attributes moved the same way. Exploration never lost an area, elite or town it had reached. Mastery, coins and finds stayed as they were.
- **Pace (pace bot, v0.24.0):** see §14.

### Materials rework (v0.25.0, rework step 1, decided 2026-12-18)
*(Rework points GA2, CA1's materials, CR2, GA5 with CR5, CA2's seeds with GA1, CR0 with CR1, and CR4. The full accepted drafts are in TODO.md.)*
- **Stone (GA2):** Stone is one tier 1 item.
  - **The Stone vein** sits on the Mining page: level 1, 3 s, 10 XP and 1 Stone a swing. It gives nothing else, no ore and no gems.
  - **Ore veins** give a Stone only 10% of the time (every swing before), and a gem 1% of the time.
  - **Each region has its own stone spot while exploring:** Fieldstones (Greenmeadow, Mining 1), Mossy Boulders (Mirewood, 10) and Scree (Cinder, 20). Each pays its region's tier time and XP and gives 1 Stone (3 from a rich spot).
  - **Ore from stone spots:** 5% of gathers also give an ore. It's the region's own ore half the time, and the rest is shared by the lower ores, rarer as the tier drops: Mirewood gives iron 60% and copper 40%; Cinder gives cobalt 50%, iron 30% and copper 20%. Stone spots turn up gems 1% of the time.
  - **Unlocking:** every stone spot's finds count toward the one Stone vein (4 finds). Once it's unlocked, stone spots never hold up charting.
  - **Placement:** for now every area has a stone spot, turning up half as often as its other spots. Step 3 places them by each area's theme, and every region will have at least one area where its ore vein always shows up.
- **Sand, glass and bottles (CA1):**
  - **Sand** is a tier 1 item, dug with Mining. Brook Sand (Brookside), Silt Bank (Birchwater) and Black Sand (Cinder Caves) are found while exploring and unlock the idle **Sand Pit** the same way.
  - **Construction** melts 2 Sand into 1 **Glass** at level 1.
  - **Alchemy** blows Glass into five bottles: Vial (level 1, 1 Glass makes 5), Flask (20, makes 2), Bottle (40), Decanter (60, 2 Glass) and Jug (80, 3 Glass).
- **Planks (CA1):** there's one **Plank** item. Each wood's recipe saws 1 log into as many Planks as its tier: Pine 1 (Construction 1), Birch 2 (10), Oak 3 (20), and on to 10. Each recipe keeps its own mastery. Buildings cost the same logs as before in their tier's wood (see Construction below), and take as long and pay as much as before. Lode's chop gives a log's worth of Planks.
- **The three meats (CR2):** the animal decides its meat. Small, weak animals give **Meat**, big tough ones **Thick Meat**, and the biggest beasts **Prime Meat**. Small animals give 1, medium 2 and large 3.
  - **Hunting:** the Hare, Otter and Fox are small: 1 Meat each.
  - **Husbandry:** hens give 1 Meat, goats 2 Meat and oxen 2 Thick Meat. The cuts are gone.
  - **Cooking each meat:** Cooked Meat (level 1, heals 25), Cooked Thick Meat (20, heals 80) and Cooked Prime Meat (50, about what the tier 6 fish heals). Each has the time and XP of the tier 1, 3 or 6 fish.
  - **Meals** keep their heals: Turnip Stew is a Turnip + 1 Meat, Leek Hotpot a Leek + 2 Meat, Pepper Steak a Fire Pepper + 1 Thick Meat.
  - **Hen Eggs** make an **Omelette** (2 eggs, Cooking 1, heals 30).
- **Hides, fur and leather (GA5, CR5):** hides and furs come in five weights, each covering two tiers: Light (tiers 1–2), Thick (3–4), Sturdy (5–6), Heavy (7–8) and Prime (9–10). The animal's size and toughness decide its weight; the Hare and Otter give Light and the Ember Fox Thick.
  - **Leatherworking** tans 1 hide into 1 leather of its weight at the weight's first level (1 / 20 / 40 / 60 / 80). Leather + 2 studs makes the next tier's **Studded** leather (10 / 30 / 50 / 70 / 90).
  - **Smithing** makes the studs: 1 ore → 5, at the ore's level. Studded Light Leather uses Iron Studs, and Studded Thick uses Moonsilver Studs.
  - **Scaled leather** (leather + 2 Scales, as strong as Studded) comes with enemy loot in step 2.
  - **Tailoring** cures 1 fur into 1 fur cloth; fur cloth + 2 of the next tier's fibre makes **Lined** fur cloth for the even tiers. Fibre cloth is unchanged.
  - **Armor** is made from leather and fur cloth, with the same counts, levels and stats. It's named for its material: Light Leather Cap, Studded Leather Cap, Thick Leather Cap, Light Fur Hood, Lined Fur Hood and so on.
- **Seeds and bird's nests (CA2, GA1):** every crop has its own seed. Tier 1 has Turnip Seeds, Sunpetal Seeds and the Pine Cone; tier 2 Leek Seeds, Marshmint Seeds and Birch Seeds; tier 3 Fire Pepper Seeds, Emberleaf Seeds and the Acorn.
  - **Foraging** keeps its 25% seed chance, split half and half between the herb's seed and the tier's vegetable seed.
  - **Woodcutting** gives the tree's seed 5% of the time.
  - **Harvests** give their seed back 1% of the time per mastery level of the crop, so always at mastery 100.
  - **Bird's Nests:** 1% of chops find one. You open it from the Bank: 2–4 seeds, picked at random from every seed in the game whatever the tier, and a **Wild Egg** 10% of the time. Wild Eggs only sell for now; Enchanting will use them (CR3).
- **Crafting XP (CR0, CR1):** a recipe's XP is the materials it uses × the XP one material is worth at the recipe's level. That worth is ¾ of a gather's XP at each tier's first level and rises smoothly to the next tier's: about 8% a level in tier 1, 6.6% in tier 2 and 6% in tier 3. Time rises the same way. Every craft still levels at the same pace for each material gathered, and the cheaper recipes now unlock first, so every new unlock in a tier pays more than the ones before it. Tier 1's Jewelcrafting pays 23 / 24 / 28 / 31 / 33 / 36 / 83 / 90 (rings, then the two amulets); Smithing 15 / 16 / 19 / 20 / 33 / 36 / 51 / 60; Woodworking 15 / 26 / 41 / 60 / 105.
- **Alchemy (CR4):** see Alchemy below.
- **Old saves (v25):** old planks become Planks by the logs that went into them, animals' hides and furs become their weight's, cuts become Meat or Thick Meat, mixed seeds split among their tier's three seeds, and old potions become the new bottles by strength (rounding up). Mastery and the combat pick follow. A hero who had any ore vein unlocked, or any area charted, gets the Stone vein and Sand Pit, so no area loses its elite.

### Gathering
*(Built in v0.4.0, Milestone 2; Foraging in v0.13.0, Milestone 9.)* All gathering skills share the same times and XP so they level at the same pace:

| Level | Time / XP | Woodcutting | Mining | Fishing | Foraging | Hunting |
|---|---|---|---|---|---|---|
| 1 | 3s / 10 | Pine | Copper | Shiner | Sunpetal (+ Bitterweed, Nettle Fibre) | Meadow Hare |
| 10 | 4s / 20 | Birch | Iron | Trout | Marshmint (+ Bogshade, Reed Fibre) | Marsh Otter |
| 20 | 5s / 38 | Oak | Cobalt | Pike | Emberleaf (+ Ashcap, Ashweb Silk) | Ember Fox |
| 30 | 6s / 68 | Ashwood | Moonsilver | Glass Eel | Frostleaf (+ Moonshade, Frostcotton) | Frost Wolf |
| 40 | 7s / 118 | Ironbark | Emberite | Ember Koi | Starbloom (+ Dreadroot, Starsilk) | Dusk Bear |

- **Woodcutting** gives logs, and its trees drop their own seeds (5%) and Bird's Nests (1%) since v0.25.0. **Mining** gives ore, and since v0.25.0 a Stone 10% of the time; the Stone vein and Sand Pit give Stone and Sand (see Materials rework). **Fishing** gives raw fish.
- **Foraging** (v0.13.0) gives **herbs** from forage patches. **25%** of finds also turn up the tier's **toxic plant**, and (v0.14.0) **33%** a **fibre** for Tailoring (both in brackets above). Since v0.19.0, **25%** also give a **seed** for Farming: since v0.25.0 half the time the herb's and half the time the tier's vegetable's. Trains WIS and some DEX.
- **Hunting** (v0.14.0): animals found while exploring. **Every hunt** gives the animal's **hide** (Leatherworking), its **fur** (Tailoring) and its **meat** (Cooking): since v0.25.0 by weight and size (see Materials rework). Trains DEX and some STR.
- **Extracting** (v0.16.0): draws essence from magic **nexuses** found while exploring: **Lesser** (tier 1), **Greater** (2) and **Pure Essence** (3), then Radiant and Primal in later areas. Essence is tiered, not themed. Same times and XP as the table above. Trains INT and some WIS.
- **Thieving** (v0.20.0): gold, and things people carry. It has its own section below.
- **Tools** (v0.20.0) from the shops in towns make a whole skill 5 / 10 / 15% faster (see Towns below).
- **Spots are found by exploring** (v0.9.0): each tree, rock and fishing spot must be found while exploring before it can be gathered idly (see §8). Tiers 4–5 (level 30 and 40) wait for later areas.
- **Collectibles:** gems and Pearls go into rings (Jewelcrafting, v0.16.0). The other treasure sells for good gold (v0.20.0).
  - **Mining:** about 1% of swings on ore veins and stone spots find a **gem**: Quartz, Garnet, Topaz, Sapphire, or the rare Starstone.
  - **Woodcutting** (v0.25.0): 1% of chops knock down a **Bird's Nest**.
  - **Fishing:** about 1% of casts hook **treasure**: Pearl, Sea Glass, Sealed Bottle, Barnacled Ring, or the rare Old Compass.
  - These chances are flat, and attributes don't change them (skill potions do, v0.25.0).

### Crafting
*(Smithing and Cooking built in v0.6.0, Milestone 3.)*

| Skill | Makes | Trains |
|---|---|---|
| **Smithing** | Ore + logs → weapons and armor; ore → studs for Studded leather (v0.25.0) | STR / INT |
| **Cooking** | Raw fish → cooked food that heals in combat and while exploring. Meat, Thick Meat and Prime Meat cook on their own (v0.25.0). A vegetable and meat make a meal (v0.19.0), and two Hen Eggs an Omelette (v0.25.0) | CON / DEX |
| **Leatherworking** | Hides → leather (v0.25.0), and leather → armor for DEX heroes (built in v0.14.0, see below) | DEX / CON |
| **Tailoring** | Fur → fur cloth (v0.25.0) → robes for INT heroes, and fibre → vestments for WIS heroes (built in v0.14.0, see below) | INT / DEX |
| **Enchanting** | Logs → wands and staves for INT heroes (built in v0.8.0), and logs + a herb → scepters and crooks for WIS heroes (v0.15.0). Essence → enchantments on gear (v0.16.0, see below) | INT / WIS |
| **Alchemy** | Glass → bottles, and plants + a bottle → skill potions and combat potions (built in v0.13.0, reworked in v0.25.0, see below) | INT / WIS |
| **Woodworking** | Logs, fibre and hides → clubs, spears, bows and shields (built in v0.15.0, see below) | STR / DEX |
| **Jewelcrafting** | Ore + a gem → rings, and ore + essence → amulets (built in v0.16.0, see below) | DEX / WIS |
| **Construction** | Logs → Planks, stone → bricks, sand → glass (v0.25.0), and they → the camp's buildings (built in v0.18.0, see below). It has its own **Camp** section in the menus | CON / STR |

### Leather and cloth armor (v0.14.0, Milestone 10)
Three kinds of armor share the **Head, Body, Hands and Feet** slots (renamed from Helmet, Chestplate and Boots; Hands added in v0.23.0), and you can mix them. Each piece needs its attribute at the tier's level (Iron/Otter/Reed tier: 20, and so on). All of them roll quality, which scales every stat.

| Full set | Made by, from | Needs | Tier 1 / 2 / 3 |
|---|---|---|---|
| **Metal** (Helmet, Chestplate, Boots) | Smithing, ore | CON | Armor 9 / 18 / 31.5 |
| **Leather** (Cap, Jerkin, Boots) | Leatherworking, 2 / 4 / 2 leather (hides before v0.25.0) | DEX | Armor 5.4 / 10.8 / 18.9, and **dodge** 4 / 8 / 12% (points off every enemy's hit chance, never below 10%; traps too) |
| **Fur cloth** (Hood, Robe, Shoes) | Tailoring, 2 / 4 / 2 fur cloth (fur before v0.25.0) | INT | Armor 2.7 / 5.4 / 9.5, **magic resist** 8 / 16 / 28, **+8 / 16 / 24% spell damage** |
| **Fibre cloth** (Cowl, Vestments, Sandals) | Tailoring, 2 / 4 / 2 fibre | WIS | Armor 2.7 / 5.4 / 9.5, magic resist 4 / 8 / 14, **+10 / 20 / 30% healing** and **mana refill** |

- **Recipe levels (v0.24.0):** leather and fur pieces at the tier's level, +3 and +6 (head, feet, body); fibre pieces at +1, +4 and +8 (+0 / +5 / +10 and +2 / +7 / +12 before).
- **Hands (v0.23.0):** every set has hand armor too, as strong as its feet piece and with the same extras: leather **Gloves** and fur **Mittens** at +4, fibre **Wraps** at +6, and Smithing's **Gauntlets** at +4 (2 ore, 2 armor at Copper). The set totals above leave them out.
- **Where they show:** the Hero page, the Bank (with Compare rows and chips for each stat) and the Fight page's stat line.

### Woodworking, Wisdom weapons and the off hand (v0.15.0, Milestone 11)
| Item | Made by, from (tier 1) | Level | Needs | Hands | Tier 1 numbers |
|---|---|---|---|---|---|
| **Club** | Woodworking, 2 logs | +0 | STR | One | 4.5 damage every 2.4s |
| **Shortbow** | Woodworking, 3 logs + 1 fibre | +4 | DEX | Two, ranged | 4 every 1.8s (4.5 before v0.22.0) |
| **Shield** | Woodworking, 4 logs + 1 hide | +6 | CON | Off hand | 5 armor, 20% block (3 and 10% before v0.22.0) |
| **Spear** | Woodworking, 3 logs | +2 | STR | Two | 7 every 2.6s |
| **Longbow** | Woodworking, 5 logs + 2 fibre | +9 | DEX | Two, ranged | 8.5 every 3.2s (9 before v0.22.0) |
| **Scepter** | Enchanting, 2 logs + 1 herb | +3 | WIS | One | 4 magic every 2s, +10% healing |
| **Crook** | Enchanting, 4 logs + 1 herb | +9 | WIS | Two | 7 magic every 2.8s, +20% healing, +10% mana refill |

- **Tiers:** damage and armor grow like metal (×1 / 2 / 3.5 / 5.5 / 8). Healing and mana refill grow by the tier (a tier 3 Crook gives +60% and +30%). Block stays 10%. Quality scales all of them.
- **Wands and staves** are still made straight from logs, with no extra step (decided 2026-12-16).
- **Bows don't use up arrows** (decided 2026-12-16): there's no arrow item, and the arrows' damage is part of the bow. **Ranged:** every enemy has to close in, so its first attack comes **2 seconds later**.
- **Off hand:** a new gear slot for a **shield** or a **dagger**.
  - **Two-handed weapons** (bows, spears, staves and crooks) leave no room for it. Equipping one sends the off hand's item back to the Bank.
  - **Shield:** adds armor, and has a chance to **block**, which stops a physical hit completely (it halved it before v0.22.0). Magic can't be blocked.
  - **Off-hand dagger:** every weapon attack is followed by an extra strike at **half the dagger's damage**. It rolls to hit by itself, grows with and trains DEX, and doesn't use up the poison on the main weapon.

### Rings, amulets and enchanted gear (v0.16.0, Milestone 12)
**Rings and amulets** fill two new gear slots, one of each, with no attribute requirement. **Rings give an effect, never attributes** (decided 2026-12-16). They roll quality, which scales the effect.

| Item | From | Level | Effect (tier 1 / 2 / 3) |
|---|---|---|---|
| **Quartz Ring** | 2 ore + 1 gem | +0 | Refills 0.1 / 0.15 / 0.2% of max HP a second, **in fights and while exploring too** (halved in v0.22.0). The cards show it as 0.5 / 0.75 / 1% every 5 seconds, next to every hero's 0.25%. |
| **Garnet Ring** | 2 ore + 1 gem | +1 | 5 / 10 / 15% chance of an extra main-hand attack after each weapon attack (never a chain) |
| **Topaz Ring** | 2 ore + 1 gem | +3 | +5 / 8 / 12 points of hit chance, weapons and spells |
| **Pearl Ring** | 2 ore + 1 Pearl | +4 | +15 / 30 / 45% mana refill |
| **Sapphire Ring** | 2 ore + 1 gem | +5 | 5 / 10 / 15% chance a spell is free: no mana, no cooldown |
| **Starstone Ring** | 2 ore + 1 gem | +6 | +8 / 14 / 20 points of crit chance (+5 / 10 / 15 before v0.22.0; Luck itself is unchanged; the 50% cap stays) |
| **Amulet of Vigor** | 3 ore + 3 essence | +8 | +5 / 10 / 15% max HP |
| **Amulet of Clarity** | 3 ore + 3 essence | +9 | +10 / 20 / 30% max mana |

- **Levels** (v0.25.0): the rings first, the amulets last, so every unlock pays more XP than the one before (rework point CR0).

**Enchant gear** is a tab on the Enchanting page. Pick something you wear or own, pay **20 essence**, and it's done at once, with Enchanting XP (100 / 250 / 600).

| Enchantment | Goes on | Enchanting level | Effect (Lesser / Greater / Pure) |
|---|---|---|---|
| **Sharpness** | Weapons | 3 / 22 / 42 | +10 / 15 / 20% weapon damage |
| **Protection** | Armor and shields | 6 / 25 / 45 | −2 / 3 / 4% damage taken per piece (traps too) |
| **Insight** | Armor | 10 / 29 / 49 | +1 / 2 / 3 points of dodge per piece |
| **Leeching** | Weapons | 14 / 33 / 53 | Heals 3 / 4 / 5% of the weapon damage dealt |
| **Flame, Tide, Stone, Gale, Radiance, Shadow** (v0.26.0) | Weapons | 6 / 15 / 25 | +10 / 15 / 20% of each hit again, as Fire, Water, Earth, Air, Light or Dark magic damage |

- **Elemental enchantments** (v0.26.0, rework point CR3) also take **5 of the element's magical parts**:
  - Fire: Cinder Ash or Imp Horn.
  - Water: Witch's Knot.
  - Earth: Golem Core.
  - Air: a single Wild Egg, from Bird's Nests.
  - Light: Wisp Glow.
  - Dark: Grave Dust or Hex Charm.
- **How the extra damage works:** it's magic damage, so enemy magic resistance cuts it and the enemy's weakness or resistance to the element applies. It adds to a wand's or staff's channeled element.
- **Later:** armor wards against the elements come with hero resistances (WO10), using the same parts.

- **One enchantment per item.** A new one replaces the old. Any tier of essence works on any tier of gear, and quality doesn't change an enchantment.
- An enchanted item is its own stack in the Bank, marked with a small star.
- This replaces the old **gem enchantments** idea (dropped 2026-12-16).

### Construction and the camp (v0.18.0, Milestone 13)
*(Decided 2026-12-16. All numbers are first guesses.)*

- **Planks** (v0.25.0): one Plank for every wood. A log saws into as many Planks as its tier (Pine 1 at level 1, Birch 2 at 10, Oak 3 at 20; 2 logs made 1 plank of that wood before). **Bricks:** 2 Stone → 1 Brick, level 1. **Glass** (v0.25.0): 2 Sand → 1 Glass, level 1. Stone, Sand, Brick and Glass are one item each.
- **Their mastery** gives **+0.2% per level** to make a free extra one (+20% at 100).
- **Seven buildings** (five in v0.18.0; the Garden and Pasture came with v0.19.0), with a level per tier. Each level is built once and takes the place of the one before:

| Building | Construction level | Planks | Bricks | Other | Level 1 / 2 / 3 |
|---|---|---|---|---|---|
| **Shelter** | 1 / 10 / 20 | 60 / 180 / 360 | 10 / 15 / 20 | 20 / 30 / 40 hides | Heals an extra **0.5 / 0.75 / 1%** of max HP a second at camp |
| **Garden** (v0.19.0) | 2 / 11 / 21 | 40 / 120 / 240 | – | 10 / 15 / 20 fibre | Room for **2 / 4 / 6** plots (Farming) |
| **Cookfire** | 3 / 12 / 22 | – | 40 / 60 / 80 | 20 / 30 / 40 ore | **5 / 10 / 15%** chance to cook an extra portion (not of burnt food) |
| **Workbench** | 5 / 14 / 24 | 80 / 240 / 480 | – | 20 / 30 / 40 ore | **3 / 6 / 9%** chance that a craft uses up no materials |
| **Pasture** (v0.19.0) | 6 / 15 / 25 | 40 / 120 / 240 | 10 / 15 / 20 | – | Room for **1 / 2 / 3** pens (Husbandry) |
| **Storehouse** | 7 / 16 / 26 | 40 / 120 / 240 | 20 / 30 / 40 | 20 / 30 / 40 fibre | **3 / 6 / 9%** chance of double materials when gathering, at spots found while exploring too, and of double harvests and meat (not gems, treasure or XP) |
| **Trophy Hall** (v0.26.0) | 9 / 18 / 28 | 60 / 180 / 360 | 20 / 30 / 40 | – | Shelves for Greenmeadow's, then Mirewood's, then Cinder's trophies (see below) |
| **Lookout** | 10 / 19 / 29 | 80 / 240 / 480 | – | 20 / 30 / 40 fibre | **12 / 14 / 16%** of spots found while exploring are rich (10% without it) |

- **Planks** (v0.25.0): each level takes as many as its tier's wood would saw from the logs it took before, so 2 × the tier per old plank (the old plank counts were 30 / 45 / 60 for the Shelter and so on). Time and XP still count the old numbers, so buildings take as long and pay as much as before.
- Hides (by weight: Light for levels 1–2, Thick for 3), ore and fibre come from the matching tier.
- **The Trophy Hall** (v0.26.0, rework point EX5, the user's idea): each level opens a region's shelf.
  - Putting a trophy up uses it, and it then gives **+3% damage and −3% damage taken** in its own area (an elite's in its area, a boss's in its boss area).
  - With all four of a region's trophies up, every bonus doubles to **+6% / −6%** and covers the whole region.
  - The hall starts over with the camp each life. Old Camp from the rebirth shop raises it to level 1 like every building. Materials are used up when the work is done, and the hero stops there.
- **The Workbench** covers every crafting skill, food, planks and bricks. It doesn't cover buildings or enchanting gear, which costs essence rather than a recipe.
- **Time and XP** follow the other crafts: 450 / 1,688 / 5,400 XP per building, and half that for the Garden and Pasture. The five v0.18.0 buildings of a tier take about 40 minutes / 1h 20m / 2h 10m with the gathering, and get you to about the level the next tier needs. The Garden and Pasture add about 5 / 10 / 16 minutes each.
- **No mastery for buildings.** The **camp resets on rebirth**; plank and brick mastery stay.
- **At camp** means any time the hero isn't fighting or exploring, so working counts.
- **Where:** the Construction page has a **Camp** tab (the camp, how fast it heals, the seven buildings) and a **Materials** tab. Buildings also stand in the camp picture on the Explore page; a thin tent stands there until the first Shelter.
- **Later levels** come with later areas. Farming and Husbandry are in the same Camp section.

### Farming and Husbandry (v0.19.0, Milestone 14)
*(Decided 2026-12-16. All numbers are first guesses.)*

Both run **in the background** while the hero does anything else, offline too (up to the usual limit). The player keeps them in seeds and feed.

**Farming** (trains CON, then WIS), in the **Garden's** 2 / 4 / 6 plots:
- **A seed for every crop** (v0.25.0; one mixed seed per tier before). Seeds come from Foraging (the herb's and the vegetable's, 12.5% each), Woodcutting (the tree's, 5%) and Bird's Nests, and harvests give theirs back 1% of the time per mastery level.
- **Pick a crop for each plot.** It harvests and sows itself again while there are seeds, and starts by itself when more turn up.
- **A harvest gives 10** of what was sown. Changing a growing plot gives its seed back.

| Level | Seeds (v0.25.0) | Vegetable | Herb | Tree | Time | XP |
|---|---|---|---|---|---|---|
| 1 | Turnip Seeds, Sunpetal Seeds, Pine Cone | Turnip | Sunpetal | Pine Log | 20 min | 300 |
| 10 | Leek Seeds, Marshmint Seeds, Birch Seeds | Leek | Marshmint | Birch Log | 30 min | 680 (850 before v0.24.0) |
| 20 | Fire Pepper Seeds, Emberleaf Seeds, Acorn | Fire Pepper | Emberleaf | Oak Log | 40 min | 1,360 (2,150 before) |

**Husbandry** (trains WIS, then CON), in the **Pasture's** 1 / 2 / 3 pens:
- **Meadow Hens** (level 1), **Marsh Goats** (10) and **Ember Oxen** (20). They move in once there's a pen: nothing to buy or catch.
- **Each animal eats one vegetable** of its tier and gives its **meat** (v0.25.0: hens 1 Meat, goats 2 Meat, oxen 2 Thick Meat; a cut each before), on the same 20 / 30 / 40 minute timer. 60 / 170 / 430 XP each.
- **Herds grow:** they start at 3 and gain 1 each time they're fed, up to 10. Hungry animals just wait. A new kind of animal starts a new herd.

**Meals** (Cooking): 1 vegetable + meat (v0.25.0: Turnip Stew 1 Meat, Leek Hotpot 2 Meat, Pepper Steak 1 Thick Meat), with the usual burn chance. They heal twice as much as the tier's fish. Their XP follows the crafting rule (Materials rework).

| Meal | Cooking level | Time / XP | Heals |
|---|---|---|---|
| Turnip Stew | 3 | 3s / 15 | 40 |
| Leek Hotpot | 13 | 4s / 30 | 90 |
| Pepper Steak | 23 | 5s / 57 | 160 |

- **Balance:** with every plot on vegetables and full herds, half the vegetables feed the animals and the rest match the meat: about **30 / 40 / 45 meals an hour**.
- **Pace:** a plot trains about 7.5% as fast as a skill the hero works on, and a full pen about 15%. Six plots come to 45%, and so do three full pens. Mastery XP uses the same share.
- **Mastery:** each crop and each animal is **0.25% faster per level**, like gathering, and keeps it through rebirth.
- **The camp helps:** the Storehouse can double harvests and meat, and the Cookfire and Workbench work on meals. Quick Hands doesn't speed up growing.
- Each harvest or fed herd rolls for a Lucky Coin once, like any action.
- **Rebirth** clears the plots and pens with the rest of the camp.
- **Eggs, milk and wool** (v0.20.0): every animal also gives one Hen Egg, Goat Milk or Ox Wool each time it's fed. For now they only sell in towns (5 / 12 / 30 gold). Brewing may use them later.
- Tiers 4 and up come with their areas.

### Towns, gold and tools (v0.20.0, Milestone 15)
*(Decided 2026-12-16. All numbers are first guesses.)*

**Towns** are places the hero visits from the **Towns** page. They aren't explored; street encounters come later (TODO.md). Shopping happens at once and never interrupts the hero.

| Town | Opens at Exploration | Near | Shop sells |
|---|---|---|---|
| **Willowford**, a village | 5 (about 0.3 h) | Greenmeadow | Copper tools, Meadow Seeds 10, Quartz 100, Garnet 200 |
| **Stiltmarket**, a market town | 25 (about 4.3 h) | Mirewood | Iron tools, Marsh Seeds 25, Topaz 500, Pearl 500 |
| **Cindergate**, a city | 45 (about 10.5 h) | Cinder | Cobalt tools, Ember Seeds 60, Sapphire 2,000, Starstone 5,000 |

**Gold** is an item in the Bank. It stays behind at rebirth (the grave keeps a tenth), can't be the heirloom, and never buys Lucky Coins.
- **Selling** from the Bank opens with Willowford. Superior, Masterwork and enchanted gear and one-of-a-kind things ask first.

| What | Sells for |
|---|---|
| Logs, ore, fish, flora, fibre, essence, seeds, vegetables, cuts of meat | 2 / 5 / 12 by tier |
| Hides and fur | 1 / 3 / 6 |
| Stone, Meat Chunks, Burnt Food | 1 |
| Anything crafted | 1.25× its materials. Fine ×1.5, Superior ×2, Masterwork ×3. An enchantment adds what its essence is worth |
| Gems | A fifth of the shop price |
| Sea Glass / Sealed Bottle / Barnacled Ring / Old Compass | 30 / 75 / 150 / 400 |
| Captain's Badge / Mire Crown / Drake Scale | 60 / 250 / 900 |

- **Enemies who'd carry money** drop it. Since v0.23.0 that's the Cairn Warden 15–35, Goblin Scrappers 8–20 and Hexers 10–25, The Goblin King 120–180, Fen Witches 15–45, Drowned Knights 15–35, The Mire King 50–130, Road Bandits and Bandit Archers 25–60, the Bandit Captain 300–500, Ember Imps 40–120 and Ash Cultists 60–140. Animals and beasts don't, and the Cinder Drake keeps its gold in its hoard.

**Tools:** one for each gathering skill (Axe, Pickaxe, Fishing Rod, Sickle, Snare, Siphon, Lockpicks). **Copper 500 gold, 5% faster · Iron 2,500, 10% · Cobalt 12,000, 15%.** A tool works as soon as it's bought, with no slot to fill, at spots found while exploring too. A better one replaces it. Tools are lost at rebirth.

### Thieving (v0.20.0, Milestone 15)
*(Decided 2026-12-16. All numbers are first guesses.)*

| | Greenmeadow (3s, 12.5 XP) | Mirewood (4s, 25 XP) | Cinder (5s, 47.5 XP) |
|---|---|---|---|
| **Person in the area** | Traveller (1): 4–12 gold | Marsh Pilgrim (10): 10–30 | Ash Prospector (20): 16–48 |
| **Town shop** | Market Stall (3): 4–13 | Apothecary (13): 11–33 | Jeweller (23): 18–53 |
| **Important person** | Reeve (6): 5–15 | Moneylender (16): 13–38 | Guildmaster (26): 20–60 |
| **Boss's hideout** | Goblin King's Stash (9): 6–18 | Bandit Camp (19): 15–45 | Drake's Hoard (29): 24–72 |

- **Gold (v0.22.0):** a shop pays 1.1 times the area's person, an important person 1.25 times and a hideout 1.5 times. Ten levels above a mark, stealing pays about 1.5 to 2 times what selling that area's gathering does (it was 2 to 7 times, and a night of it bought every tool). All seven Cobalt tools take about 3.5 hours of stealing at the Drake's Hoard.

- **Unlocking:** area people are found while exploring like any spot, town marks open with their town, and a hideout opens once its region's boss is beaten **in this life** (v0.23.0: The Goblin King's Stash in Greenmeadow, and the Bandit Camp in Mirewood, where the bandits moved. The marks keep their levels, gold, finds and mastery).
- **Getting caught:** 40% at the mark's level, 4 points less per level above it, gone 10 levels later (like burning food; 2 points and 20 levels before v0.24.0). A caught hero gets nothing and lies low for as long as the try took. No fine.
- **Getting caught hurts (v0.22.0):** the mark hits back for **1.6 per level of the mark** (0.8 before v0.24.0, with twice the levels), **at least 3**, reduced by armor and Protection like any physical hit. It trains CON.
  - The hero eats the food picked on the Fight page when HP drops below "Eat below" (Packed Lunch works too).
  - **Stealing isn't resting:** the Shelter doesn't heal a thief, only the always-on regen and a Quartz Ring.
  - At 0 HP the hero stops and goes back to camp to rest, losing nothing, offline too. The same goes for people robbed while exploring, where it counts as a fall.
  - At the Drake's Hoard at its own level, that's about 60 Cooked Pike an hour; ten levels above, half; twenty levels above, never caught.
- **Every mark has finds of its own** on top of the gold (chance per successful steal):

| Mark | Finds |
|---|---|
| Traveller | Turnip Stew, 10% |
| Market Stall | 3 Turnips or 2 Turnip Seeds, 17% |
| Reeve | 2 Planks or 2 Bricks, 12.5% |
| Goblin King's Stash | An Iron Dagger, Sword, Rapier or Mace, 1% · **Sneak's Mask** (the Bandit's Mask before v0.23.0), 0.4% |
| Marsh Pilgrim | Pearl, 1% · **Pilgrim's Candle**, 0.2% |
| Apothecary | A Flask of Might, Warding or Poison, 10% |
| Moneylender | A pawned Iron ring, any gem, 2% · **Weighted Scales**, 0.25% |
| Bandit Camp | Sea Glass, Sealed Bottle, Barnacled Ring or Old Compass, 5% · **Mirewalker Boots**, 0.4% |
| Ash Prospector | Quartz, Garnet or Topaz, 2.5% |
| Jeweller | Sapphire or Starstone, 1% |
| Guildmaster | Cobalt gear, Superior (75%) or Masterwork, 1% |
| Drake's Hoard | Cobalt gear with a tier III enchantment, 1% · **Ashen Cloak**, 0.4% |

- **The thief's outfit** (Mask, Boots, Cloak): the same stats as that tier's leather cap, boots and jerkin, needs the same DEX, and each takes **5 points** off the chance of being caught.
- **Weighted Scales:** everything sold fetches 10% more while they're in the Bank.
- **Pilgrim's Candle:** a shrine's bonus for an hour. Lighting more adds an hour each, up to a day.
- The outfit and the Scales turn up **once per life**, and not while the hero already has one.
- **Mastery** makes a mark 0.25% faster per level. The Storehouse doesn't help with stealing.

### Astrology and the planets (v0.21.0, Milestone 16)
*(Decided 2026-12-17. All numbers are first guesses.)*

**Studying** a planet is a normal action, one at a time, offline too. Nothing has to be found first. It gives **Starlight** every time and, now and then, a **Moonlight**. Trains WIS, then INT.

| Planet's level | Time / XP | Starlight | Moonlight |
|---|---|---|---|
| 1–9 | 3s / 10 | 1 | 1% |
| 10–19 | 4s / 20 | 2 | 2% |
| 20+ | 5s / 38 | 3 | 3% |

- **Mastery:** each planet is 0.5% faster to study per level (v0.24.0; 0.25% before). Quick Hands speeds it up too. The Storehouse doesn't double light, and light can't be sold.
- **Every skill has a planet** with five upgrades: three minor ones for **100 / 200 / 300 Starlight**, then two major ones for **3 / 6 Moonlight** (they need that skill's three minor ones).
- **The minor ones are the same for every skill:** 5% faster, +5% XP and +5% mastery XP. Attributes don't get the extra XP.
- **They work by themselves, and last for one life.** The Astrology level, the planet upgrades and unspent light go at rebirth. Study mastery stays.

| Planet (level) | Skill | First major | Second major |
|---|---|---|---|
| **Rove** (1) | Exploration | 10% chance a find counts twice | Caches and shrines twice as often |
| **Bramble** (5) | Foraging | 10% chance of a second herb | Toxic plants and seeds 33%, not 25% |
| | Fishing | 10% chance of a second fish | Treasure 1.3%, not 1% |
| | Hunting | 10% chance of a second hide and fur | 20% of hunts also give the meat of the tier's farm animal |
| **Kettle** (8) | Alchemy | 10% chance of a second brew | Potions and poisons last 20% longer |
| | Cooking | Food burns half as often | All food heals 10% more |
| **Lode** (10) | Woodcutting | 10% chance of a second log | 10% of chops also give a log's worth of Planks |
| | Mining | 10% chance of a second ore | Gems 1.3%, not 1% |
| **Thimble** (13) | Tailoring, Leatherworking, Smithing | Quality odds as if mastery were 10 higher (up to 110) | 5% chance a craft uses no materials |
| **Rafter** (15) | Woodworking | The same quality boost | 5% chance a craft uses no materials |
| | Construction | 10% chance of an extra plank or brick | Buildings take 10% fewer materials |
| **Furrow** (18) | Farming | Harvests give 12, not 10 | 20% of harvests give their seed back (on top of mastery's) |
| | Husbandry | Herds grow by 2 at a time | Twice the eggs, milk and wool |
| **Magpie** (20) | Thieving | 5 points less chance of being caught | Lie low half as long |
| | Jewelcrafting | The same quality boost | 10% chance to get the gem or essence back |
| **Wisp** (23) | Extracting | 10% chance of a second essence | 1% also give a Moonlight |
| | Enchanting | The same quality boost | Enchanting gear costs 16 essence, not 20 |
| **Zenith** (25) | Astrology | 10% chance of twice the Starlight | Moonlight 25% more often |

### Classes and constellations (v0.21.0, Milestone 16)
*(Decided 2026-12-17. All numbers are first guesses.)*

- **The hero has one class per life.** It's picked on the rebirth screen, or on the Hero page in a first life. It can't change until the next life. It never limits gear or skills.
- **Class level (0–100) never resets.** Every kill made with the class's gear gives it as much as it gives that enemy's mastery, on the same curve.
- **Each class has a constellation** with five upgrades, kept for good. Class levels open them and light buys them. Only a hero of that class can buy them.
- **A hero's own constellation is always on.** They can also **attune** to one other that has upgrades from an earlier life, and get all of those too. Attuning is free and can change any time outside a fight. It resets at rebirth.

| Upgrade | Class level | Price |
|---|---|---|
| Minor 1 / 2 / 3 | 10 / 20 / 30 | 400 / 800 / 1,200 Starlight |
| Major 1 / 2 (need all three minor ones) | 45 / 60 | 12 / 24 Moonlight |

| Constellation | Trains with | Three minor | First major | Second major |
|---|---|---|---|---|
| **Bear**, Warrior | Sword, club, mace, spear | +5% weapon damage · +3 points hit chance · +10 points crit damage | Every 5th weapon attack hits twice as hard | +15% damage below half HP |
| **Tortoise**, Guardian | A shield | +5% max HP · +5% armor · 2% less damage taken | 10% chance that any hit does half damage | Once a fight, dropping below a quarter of max HP heals 20% of it |
| **Fox**, Rogue | Dagger, rapier (main hand) | +2 points dodge · +3 points crit chance · +5% damage to enemies below half HP | The first hit in every fight is a crit | After a dodge, the next hit is a crit |
| **Hawk**, Ranger | Bows | +4 points hit chance · 3% faster weapon attacks · +5% damage to enemies above half HP | Enemies' first attack comes 1 second later | Weapon hits ignore a quarter of armor (magic weapons: magic resist) |
| **Owl**, Mage | Wand, staff | +5% attack spell damage · +10% max mana · spells cost 5% less mana | 10% chance an attack spell hits twice | Spell crits give their mana back |
| **Stag**, Priest | Scepter, crook | +5% healing from spells and food · +10% mana refill · +5 magic resist | Healing spells also deal 25% of their healing as magic damage | Spells and food heal 25% more below half HP |

- **They work with any gear,** so attuning to another class is always worth something.
- **Crit chance** from the Fox follows the same 50% cap. It never changes Luck.
- **Where:** the Astrology page has a tab for planets and one for constellations. The class also shows on the Hero, Fight and Explore pages.

### Alchemy (v0.13.0, Milestone 9; reworked in v0.25.0)
*(Rework point CR4, decided 2026-12-18: the user's split into skill potions and combat potions.)*

- **Two kinds of potion.** **Skill potions** help two partnered skills with a small buff each, never just "faster" or "more". **Combat potions** help in fights, and the Poison is one of them.
- **Each plant makes one potion; the bottle sets its strength.** Alchemy blows Glass into bottles first (see Materials rework), then fills them:

| Bottle | Alchemy level | Glass | Plants to fill it |
|---|---|---|---|
| Vial | 1 | 1 makes 5 | 2 |
| Flask | 20 | 1 makes 2 | 3 |
| Bottle | 40 | 1 | 4 |
| Decanter | 60 | 2 | 5 |
| Jug | 80 | 3 | 6 |

- A recipe's level is the higher of its bottle's level and its plant's tier level. Names follow the bottle: Vial of Might … Jug of Might.
- **The potions so far** (the plants of tiers 1–3):

| Plant | Potion | Vial / Flask / Bottle / Decanter / Jug | Lasts |
|---|---|---|---|
| Sunpetal | **Might** (combat) | +10 / 20 / 30 / 40 / 50% damage, weapons and spells | 10 fights |
| Bitterweed | **Poison** (combat) | 1 / 4.5 / 10 / 18 / 29 damage a second for 5 s after each weapon hit that lands (a new hit restarts it; it doesn't stack). It ignores armor and magic resist and can finish an enemy; spells don't apply it | 30 hits |
| Bogshade | **Warding** (combat) | −10 / 20 / 30 / 40 / 50% damage taken | 10 fights |
| Marshmint | **Angler's Brew**: Fishing + Cooking | Fishing: +25% treasure chance per size. Cooking: burn chance 5 points lower per size | 100 actions |
| Emberleaf | **Forgefire Tonic**: Mining + Smithing | Mining: +25% gem chance per size. Smithing: quality rolls as if mastery were 5 levels higher per size | 100 actions |
| Ashcap | **Gatherer's Draught**: Foraging + Alchemy | Foraging: +25% seed and toxic plant chance per size. Alchemy: brews made while it's active last 10% longer per size | 100 actions |

- **Later plants:** Frostleaf → Clarity (mana), Moonshade → Arcana (spell damage), Starbloom → Astrology + Exploration, Dreadroot → Precision (hit chance). Tiers 6–10 get plants named to fit Renewal (HP regen), Swiftness (attack speed), Evasion (dodge) and Resistance (magic resist), and the skill pairs Woodcutting + Woodworking, Hunting + Leatherworking, Extracting + Enchanting, Thieving + Jewelcrafting, Tailoring + Construction and Farming + Husbandry. Each skill's buff is set when its plant arrives. Any plant can swap, for example to bring Woodcutting's potion earlier.
- **Two slots.** The **Combat potion** slot (Fight and Explore pages, next to Food) holds one potion or the Poison: a potion is drunk when a fight starts and none is active; the Poison coats the weapon when the coating runs out. The **Skill potion** slot (on the pages of the skills a skill potion helps) holds one skill potion: it's drunk when none is active and the hero works one of its skills, idle or at a spot found while exploring, and counts down only on those skills' actions. Both work offline.
- **Recipe mastery** makes what it brews last longer: +0.5% per level, so +50% at mastery 100 (15 fights, 45 hits, 150 actions).
- **Old saves:** old potions became the new ones by strength, rounding up (tier 1 → Vial, 2–3 → Flask, 4–5 → Bottle), and an old poison pick moved into the combat slot.

**Crafting rules:**
- Crafting uses materials from the Bank and stops with a message when you run out, offline too.
- **Recipe mastery does not make crafting faster.** It improves the result instead (see below).
- **Tools** are bought in towns, not made (decided 2026-12-16).

**Smithing:**
- **One step:** ore and logs go straight into an item, with no smelting.
- **Each metal uses its matching log:**

| Level | Metal | Log |
|---|---|---|
| 1 | Copper | Pine |
| 10 | Iron | Birch |
| 20 | Cobalt | Oak |
| 30 | Moonsilver | Ashwood |
| 40 | Emberite | Ironbark |

- **Eight items per metal,** unlocking a few levels apart (+0, +1, +3, +4, +5, +6, +7, +9 levels after the metal's tier since v0.24.0; +0 to +14 before):

| Item | Materials | First-guess stats (Copper) |
|---|---|---|
| Dagger | 1 ore + 1 log | 3 damage, attacks every 1.8s, scales with DEX |
| Helmet | 2 ore | 2 armor |
| Boots | 2 ore | 2 armor |
| Gauntlets (v0.23.0) | 2 ore | 2 armor |
| Sword | 2 ore + 1 log | 5 damage, every 2.4s, scales with STR |
| Rapier | 2 ore + 1 log | 4 damage, every 2.0s, scales with STR + DEX (added in v0.7.1) |
| Mace | 3 ore + 1 log | 7 damage (8 before v0.22.0), every 3.2s, scales with STR + CON |
| Chestplate | 4 ore | 5 armor |

- **Higher metals:** damage and armor are multiplied by ×2 (Iron), ×3.5 (Cobalt), ×5.5 (Moonsilver) and ×8 (Emberite).
- **Time and XP:** smithing gives about ¾ of the XP that gathering its materials gave. Bigger items take a little longer.

**Cooking:**
- Each fish tier has one recipe: 1 raw fish → 1 cooked fish, with the same time and XP as catching it.
- **Burning:** a fresh recipe burns **40%** of the time (no Cooking XP, and it makes Burnt Food). The chance drops 2% per level above the recipe, reaching **0% after 20 levels**.
- **Cooking mastery** makes that food **heal 0.2% more per level** (+20% at mastery 100). The heal amounts themselves get set in Milestone 4.

**Enchanting** *(built in v0.8.0, Milestone 5)*:
- **Logs only:** wands and staves are made from the logs of each wood tier, a second use for logs.
- **Two items per wood,** like Smithing's metals:

| Item | Materials | Unlocks | Pine-tier stats | Attack spell bonus (Pine → Ironbark) |
|---|---|---|---|---|
| Wand | 2 logs | the wood's tier level | 3 magic damage every 1.8s | +10 / 20 / 30 / 40 / 50% |
| Staff | 4 logs | 10 levels later | 5 magic damage every 2.8s | +20 / 40 / 60 / 80 / 100% |

- **Higher woods:** damage is multiplied like metals (×2 Birch, ×3.5 Oak, ×5.5 Ashwood, ×8 Ironbark).
- **Magic weapons** scale with and train INT, need INT 1/20/40/60/80 to equip, and their hits deal **magic damage**.
- **Quality:** like Smithing, Enchanting mastery raises quality odds, and quality boosts both damage and the spell bonus.
- **Enchanting gear** with essence came in v0.16.0 (see "Rings, amulets and enchanted gear").

### Item quality
Smithed gear rolls a quality, and each step up raises the item's damage or armor:

| Quality | Stats |
|---|---|
| Common | ×1 |
| Fine | ×1.15 |
| Superior | ×1.3 |
| Masterwork | ×1.5 |

- **The recipe's mastery raises the odds** (decided 2026-12-12):

| Mastery | Common | Fine | Superior | Masterwork |
|---|---|---|---|---|
| 0 | 90% | 9% | 1% | 0% |
| 100 | 30% | 40% | 20% | 10% |

  Odds change smoothly in between.
- **Bank:** each quality is its own stack, shown with a colored border: grey, green, blue or gold.

### Equipment
*(Built in v0.6.0.)*
- **Slots** on the Hero screen's **Equipment** tab: weapon, off hand, head, body, hands (v0.23.0), feet, amulet and ring. There were four at first: weapon, helmet, chestplate and boots.
- **Equipping** (v0.8.1): on the Equipment tab, each slot has **Change** (lists that slot's items in the Bank, with stats, what changes compared with what you wear, and any unmet requirement; tap one to equip it) and **Unequip**. The Bank's Equip button works too. An equipped item leaves the Bank while it's worn.
- **Compare** (v0.11.0): gear in the Bank has a Compare button: the item and what's worn in that slot side by side (damage, attack speed, spell damage or armor, requirement), plus how the hero's combat totals change.
- **Gear requirements** (for example, Iron gear needing STR 20) will be **decided in Milestone 4** with combat.

### Boss uniques (v0.23.0, Milestone 17)
*(Decided 2026-12-18. All numbers are first guesses.)*

Each region's boss has a piece of gear of its own. It drops with **4%** of wins, in a quality rolled like crafting's, with the boss's mastery in place of a recipe's (90 / 9 / 1 / 0% at mastery 0, 30 / 40 / 20 / 10% at 100). There's no limit: better ones keep coming. **Quality raises everything on it**, its effect too (×1.15 / 1.3 / 1.5). They're lost at rebirth, unless one is the heirloom, and they sell for 300 / 1,500 / 4,000 gold before quality (the Bank asks first).

| Unique | From | Slot | What it does |
|---|---|---|---|
| **Grizzletooth's Grasping Gloves** | The Goblin King | Hands (anyone) | 2 armor. Weapon and spell hits heal **1%** of the damage dealt, plus **1% for every 10% of HP** the hero is missing (6% at half HP, 10% near 0) |
| **Captain's Sabre** | The Bandit Captain | Weapon (STR 30) | A sword: 14 damage every 2.4s, slashing. **10%** of its attacks are a **riposte**: 150% damage, and the enemy's attack timer starts over. It trains Warriors |
| **Cinder Crown** | The Cinder Drake | Head (anyone) | 7 armor. An enemy that attacks the hero up close (not with magic, not from a distance) is **burned for 10% of the damage the hero took, at least 5**, as fire (its weakness or resistance counts). Dodged and blocked attacks still burn for 5 |

### Mastery
*(Added 2026-12-12; built for Woodcutting in v0.2.0.)*

- **Per action:** every action has its own Mastery level: each tree now, and later each ore, fish, recipe and so on.
- **0 to 100:** Mastery starts at **0**, caps at **100**, and is shown as its own XP bar.
- **Earning it:** doing an action earns Mastery XP for that action. Each action pays a fixed amount: **5 for each second of its base time** (Pine, 3 seconds, always gives 15; it was 1 a second before v0.17.0), so every action takes about the same real time to master.
- **Bonus:** depends on the skill:
  - **v0.24.0: mastery is the main source of rebirth power** (decided 2026-12-18). Every action gets **0.5% faster per level** (twice as fast at 100; gathering was 0.25% before, crafting had none).
  - **Gathering** (hunting, extracting and thieving too): also **+1% per level that the haul is doubled** (every haul doubled at 100; thieving doubles the gold). It stacks with the Storehouse.
  - **Recipes:** keep their own bonuses below, and also **0.5% per level to keep the materials**.
  - **Crops and animals:** **+1% per level that a harvest or a herd's cuts and goods are doubled**.
  - **Enemies** (§6), **areas** (§8), **spells** (§7) and **attributes** (§4) have their own bonuses.
  - **Smithing:** better quality odds (see Item quality).
  - **Cooking:** that food heals **0.2% more per level** (+20% at 100).
- **Never resets,** not even on rebirth.
  - **Construction:** planks and bricks have a **0.2% chance per level** of a free extra one (+20% at 100). Buildings have no mastery.
- **No "mastered" perk for now.**
- **The longest climb in the game** (decided 2026-12-16): mastery builds up over many lives, so 100 takes **4,975,481 XP**, about 276 hours on one action, longer than any skill or attribute. Up to about level 40 it's as quick as it was before v0.17.0, so a first life still shows plenty of progress.
- **Mastery total (v0.24.0):** every **100 mastery levels** held, of every kind together (actions, enemies, areas, spells, planets, crops and herds, attributes), add **+1% to all skill and attribute XP**. Class levels don't count. A first life ends with about 1,500.
- **Remembered areas (v0.24.0):** an area with **mastery 25 or more** starts every new life **charted**: its spots and regular enemies are found. Its elite roams once Exploration reaches it, and still needs its 3 wins in that life for the boss area.

| Mastery | Time spent on that one action |
|---|---|
| 10 | about 15 minutes |
| 25 | about 1 hour |
| 50 | about 7 hours |
| 75 | about 45 hours |
| 90 | about 134 hours |
| 100 | about 276 hours |

---

## 6. Combat
*(Built in v0.7.0, Milestone 4.)*

**How a fight works:**
- **Fight tab:** pick an area and an enemy, and the hero battles it automatically and repeatedly. A new enemy appears 3 seconds after each kill. Since v0.26.0, **Fight the whole area** next to each area's name picks each new foe at random from its unlocked regular enemies (not its elite).
- **Borders** (v0.26.0): bosses have a gold double border and elites a mid-blue one.
- **Enemies are found by exploring** (v0.9.0): an enemy appears on the Fight tab once you've found it enough times while exploring its area. **Bosses are only ever fought while exploring** (see §8).
- **One thing at a time:** fighting replaces any skill action, and starting a skill ends the fight.
- **Food slot:** choose a cooked food, and the hero eats it automatically below a HP level you set (10–90%; default 40% for new games since v0.8.0). Eating is **instant** and doesn't use the action bar.
- **One action bar** (v0.8.1): the hero does one thing at a time: a weapon attack or a spell cast (see §7). The enemy attacks on its own timer.
- **Starting weapon (v0.12.1):** every new life starts with a **Copper Dagger** in hand. Saves made before that keep whatever they had.
- **Losing:** at 0 HP the hero **retreats to camp and loses nothing**, and rests there until you choose another action.
- **HP regen** (changed in v0.18.0, decided 2026-12-16): every hero heals **0.25% of max HP every 5 seconds, always**: fighting, exploring, working or resting. A Quartz Ring adds to it everywhere, and the **Shelter** adds to it at camp (see §5). Before, HP came back at 1% a second, but only out of combat.

  | | Empty to full at camp |
  |---|---|
  | No Shelter | 33m 20s |
  | Shelter 1 / 2 / 3 | 3m 02s / 2m 05s / 1m 35s |

- **In combat,** food and support spells heal (see §7), and so does Leeching (v0.16.0).
- **Offline:** fights run offline too. The summary shows kills, food eaten and drops.
- **No Combat level:** fighting trains attributes directly, from what happens in the fight (see below).

### Combat training (decided 2026-12-12, v0.7.1)
Attributes train from fight events, not from time spent:

| Event | Trains | XP (doubled in v0.17.0) |
|---|---|---|
| Dealing damage | The weapon's attribute; split evenly for two-attribute weapons (mace: STR + CON, rapier: STR + DEX) | 0.6 per point of damage |
| Taking damage | CON | 0.3 per point, counted **before armor** so armor doesn't slow it |
| Dodging an attack | DEX | 0.6 per point of the dodged attack's damage |
| Critical hit | DEX, on top of the weapon XP | 0.6 per point of the crit's damage |

- **Rates over time:** v0.12.1 cut the first-guess rates to 60%, because fights raised attributes faster than the gear tiers expected. v0.17.0 doubled them for the much longer attribute curve, so fights keep up with skills. Attributes still reach about 50–65 by the first Cinder Drake win.

- **Overkill doesn't count:** only damage the enemy had left counts, so every kill is worth the same XP.
- **Pace:** about the old time-based pace on Greenmeadow Road, and 2–4× faster in Mirewood and Cinder Caves, since you hit (and get hit) harder there. Combat becomes the quicker way to train STR, CON and DEX later on.
- **Weak enemies** barely train CON, because they rarely hurt you.
- **Crits** come from Luck, so they only add much DEX once you hold some Lucky Coins.

### Hero combat stats
| Stat | Formula (first guess) |
|---|---|
| Max HP | 50 + 10 × CON (v0.24.0: every per-level number in this table doubled, since attributes reach each tier in half the levels) |
| Damage per hit | Weapon damage × (1 + 4% per level of its attribute). Sword: STR; Dagger: DEX; Rapier: average of STR and DEX; Mace: average of STR and CON; bare hands: 1 damage, STR |
| Attack speed | Weapon speed, 0.4% faster per DEX (40% at 100) |
| Hit chance | 80% + 0.8% per DEX above the enemy's level (30–98%), for weapon attacks and attack spells alike |
| Enemy hit chance | 80% + 0.8% per enemy level above your DEX (20–95%), for physical and magic attacks alike |
| Physical damage taken | × (1 − armor ÷ (armor + 40)) |
| Magic resist (v0.8.1) | 1 × WIS (100 at WIS 100); magic damage taken × (1 − magic resist ÷ (magic resist + 40)), so 71% less at WIS 100. Armor doesn't apply to magic |
| Magic damage taken by enemies | × (1 − magic resist ÷ (magic resist + 40)); armor doesn't apply to magic |
| Critical hits | 1% chance per Luck (max 50%), dealing ×1.5 plus 1% per STR |
| Variance | Every hit rolls 85–115% |

### Gear requirements (decided 2026-12-12)
- **Gear needs a level in its attribute:** Copper 1, Iron 10, Cobalt 20, Moonsilver 30, Emberite 40 (v0.24.0; 20 / 40 / 60 / 80 before).
- **Which attribute:** daggers, rapiers and bows need DEX; swords, maces, clubs and spears need STR; wands and staves need INT; scepters and crooks need WIS; metal armor and shields need CON; leather needs DEX, fur cloth INT and fibre cloth WIS.
- **Enforcement:** you can't equip gear until you meet its requirement.

### Enemy mastery (decided 2026-12-12)
- **Mastery per enemy:** each enemy has its own mastery (0–100). Each **kill** pays a fixed amount (decided 2026-12-13, v0.10.1; it was per second of fighting before), about how long that fight takes with fitting gear: Field Rat 25, Wild Boar 75, Road Bandit 125, Bandit Captain 500, Bog Toad 125, Marsh Lurker 225, Fen Witch 325, The Mire King 1,250, Cave Bat 200, Rock Golem 600, Ember Imp 450, Cinder Drake 2,500 (all ×5 in v0.17.0, with the new curve). A fight you lose gives no mastery.
- **Bonus (v0.24.0):** **+1% damage against that enemy per level and 0.5% less damage from it**, so twice the damage and half the hurt at 100 (+0.1% damage before). It never resets.
- **New enemies (v0.23.0)** pay about their fight's length too: 50–600 for the regular ones, 300–2,000 for elites, and 800 / 1,600 / 2,500 for the three region bosses.

### Food healing
| Food | Heals |
|---|---|
| Shiner | 20 |
| Trout | 45 |
| Pike | 80 |
| Glass Eel | 130 |
| Ember Koi | 200 |
| Turnip Stew / Leek Hotpot / Pepper Steak (v0.19.0) | 40 / 90 / 160 |

Cooking mastery adds up to +20% on top.

When the chosen food runs out, the hero is out of food. With **Packed Lunch** from the rebirth shop (v0.19.0), they switch to the food in the Bank that heals the most.

### Regions and areas (v0.23.0)
Each gear tier is a **region** of three normal areas and a **boss area** (see §8 for how they open). Levels are the v0.24.0 ones (enemy levels halved, areas at +0 / +3 / +6 from 1, 10 and 20). The bandits moved from Greenmeadow to Mirewood's boss area; Greenmeadow's is the goblins'. The Mire King is an elite now.

**Greenmeadow** (Copper gear)

| Area | Opens | Spots | Enemies | Elite or boss |
|---|---|---|---|---|
| Brookside | Exploration 1 | Pine, Shiner, Sunpetal, Fieldstones, Brook Sand | Field Rat (1), Brook Crab (2), Goblin Scrapper (3) | Mother Gnaw (4), from Exploration 4 |
| Meadow Hills | Exploration 4 | Copper, Meadow Hare, Sunpetal, Fieldstones | Wild Boar (3), Hill Wolf (4), Goblin Scout (4) | Old Tusk (6), from Exploration 7 |
| Old Cairns | Exploration 7 | Lesser Nexus, Traveller, Pine, Fieldstones | Restless Bones (5), Cairn Spider (6), Goblin Hexer (5) | Cairn Warden (8), from Exploration 10 |
| **Goblin Warren** | Elites beaten 3 times each | Copper, Fieldstones | Goblin Scrapper, Scout and Hexer (6), Goblin Brute (8) | **The Goblin King** (9) |

**Mirewood** (Iron gear)

| Area | Opens | Spots | Enemies | Elite or boss |
|---|---|---|---|---|
| Birchwater | Exploration 10 | Birch, Marsh Otter, Marsh Pilgrim, Mossy Boulders, Silt Bank | Bog Toad (11), Mire Leech (13), Cutpurse (11) | Gulper (15), from Exploration 13 |
| The Deep Fen | Exploration 13 | Iron, Trout, Marshmint, Mossy Boulders | Marsh Lurker (14), Will-o'-Wisp (16), Sniper (15) | Lanternjaw (18), from Exploration 16 |
| The Sunken Court | Exploration 16 | Greater Nexus, Birch, Marshmint, Mossy Boulders | Fen Witch (17), Drowned Knight (19), Trickster (17) | The Mire King (20), from Exploration 19 |
| **Bandit Stronghold** | Elites beaten 3 times each | Iron, Mossy Boulders | Cutpurse (19), Sniper (21), Trickster (20), Guard Dog (20) | **Bandit Captain** (23) |

**Cinder** (Cobalt gear)

| Area | Opens | Spots | Enemies | Elite or boss |
|---|---|---|---|---|
| Scorched Slopes | Exploration 20 | Cobalt, Ember Fox, Ash Prospector, Scree | Cave Bat (21), Ash Lizard (23) | Scorchback (25), from Exploration 23 |
| Smoulderwood | Exploration 23 | Oak, Emberleaf, Ember Fox, Scree | Charred Husk (24), Rock Golem (25) | Kiln Golem (27), from Exploration 26 |
| Cinder Caves | Exploration 26 | Pike, Pure Nexus, Cobalt, Scree, Black Sand | Magma Slug (27), Ember Imp (28) | Magmaw (30), from Exploration 29 |
| **Drake's Roost** | Elites beaten 3 times each | Pure Nexus, Scree | Cinder Wyrmling (29), Ash Cultist (31) | **Cinder Drake** (33) |

- **Tougher Mirewood and Cinder (v0.12.1, Milestone 8 tuning):** their regular enemies hit 30% harder (Bog Toad 16, Marsh Lurker 23, Fen Witch 31, Cave Bat 34, Rock Golem 52, Ember Imp 59). The Mire King hits for **56** with **1,170 HP**, and the Cinder Drake hits for **96** with **3,120 HP**. Food is eaten instantly, so any gear can win given enough food; the point is the cost. With the gear and food for the area, the Drake takes about 20–40 Pike. One tier lower, it takes about twice that (Iron and Pike) or 3–5 times (Iron and Trout), and the Mire King takes 70–120 Shiners in Copper gear against 20–30 Trout in Iron.

- **Magic resistance** (v0.8.0): every enemy has armor and magic resistance, so some are better fought with spells and some with weapons. Rock Golem: 40 armor, 5 magic resist. Fen Witch: 8 armor, 25 magic resist. Ember Imp: 15 armor, 35 magic resist.
- **Attack types** (v0.8.1): each enemy's attack is **physical** (reduced by your armor) or **magic** (reduced by your magic resist). Both can be dodged. The **Fen Witch** and **Ember Imp** attack with magic (v0.9.0); the rest are physical.
### Damage types (v0.22.0)
*(Decided 2026-12-17. All numbers are first guesses.)*

Every hit has a type: three kinds of **physical** damage, as in D&D, and the magic **elements**.

| Type | Comes from |
|---|---|
| Slashing | Swords, daggers (an off-hand dagger too) |
| Piercing | Rapiers, spears, bows |
| Bludgeoning | Maces, clubs, bare hands |
| Fire / Water / Earth / Air | Ember Dart / Frost Needle / Stone Spear / Storm Lance |
| Light | Starfall, scepters, crooks, and the Stag's burn |
| Dark | Nothing of the hero's yet; the Fen Witch attacks with it |

- **Wands and staves channel** the element of the attack spell in the hero's slot, and do plain magic damage without one.
- **Every enemy is weak to some types and resists others:** **+25%** damage from types it's weak to and **−25%** from types it resists, on top of armor and magic resist. Poison has no type.
- **Each region evens out (v0.23.0; each area before):** every kind of physical damage, and every attack spell its heroes have, is weak on one enemy there and resisted by another, so no type comes out ahead overall (the oldest spell may be resisted more). Fire is resisted all through Cinder. Light (Starfall, scepters, crooks) is resisted by a few of the new enemies, and Dark is the hero's too since v0.23.0 (Dusk Shard). Enemy cards show what it's weak to and resists, and what its attacks are. The Fight and Explore pages show how the hero's weapon, off-hand dagger and attack spell match the enemy, and the fight log says when an enemy is weak to a hit or resists it.
- **The hero has no resistances yet.** Enemy attacks already have a type, for gear that resists them later (decided 2026-12-18: with the later regions, not this overhaul).

| Enemy | Level | HP | Hits | Attacks with | Weak to | Resists |
|---|---|---|---|---|---|---|
| Field Rat | 1 | 20 | 2 | Piercing | Slashing | Bludgeoning |
| Brook Crab | 2 | 32 | 3 | Bludgeoning | Bludgeoning | Slashing |
| Mother Gnaw (elite) | 4 | 110 | 5 | Piercing | Fire | Piercing |
| Wild Boar | 3 | 45 | 5 | Piercing | Piercing | Slashing |
| Hill Wolf | 4 | 60 | 6 | Piercing | Fire | Piercing |
| Old Tusk (elite) | 6 | 190 | 9 | Piercing | Piercing | Bludgeoning |
| Restless Bones | 5 | 75 | 8 | Slashing | Bludgeoning, Light | Piercing |
| Cairn Spider | 6 | 90 | 8 | Piercing | Slashing | Fire |
| Cairn Warden (elite) | 8 | 260 | 11 | Slashing | Bludgeoning, Light | Slashing |
| Goblin Scrapper (Brookside, v0.26.0) | 3 | 45 | 5 | Slashing | Piercing | Slashing |
| Goblin Scout (Meadow Hills, v0.26.0) | 4 | 50 | 6, ranged | Piercing | Slashing | Piercing |
| Goblin Hexer (Old Cairns, v0.26.0) | 5 | 70 | 8 magic | Dark | Slashing | Fire |
| Goblin Scrapper (Warren) | 6 | 95 | 9 | Slashing | Piercing | Fire |
| Goblin Scout (Warren, v0.26.0) | 6 | 85 | 9, ranged | Piercing | Bludgeoning | Piercing |
| Goblin Hexer (Warren) | 6 | 100 | 10 magic | Dark | Slashing | Fire |
| Goblin Brute (v0.26.0) | 8 | 160 | 14 | Bludgeoning | Fire | Slashing |
| The Goblin King (boss) | 9 | 420 | 13 | Bludgeoning | Fire | Bludgeoning |
| Bog Toad | 11 | 150 | 16 | Bludgeoning | Slashing | Water |
| Mire Leech | 13 | 180 | 18 | Piercing | Fire | Bludgeoning |
| Gulper (elite) | 15 | 560 | 28 | Bludgeoning | Piercing | Dark, Slashing |
| Marsh Lurker | 14 | 240 | 23 | Piercing | Piercing, Fire | Bludgeoning |
| Will-o'-Wisp | 16 | 220 | 26 magic | Light | Dark, Water | Light, Piercing |
| Lanternjaw (elite) | 18 | 700 | 36 | Piercing | Slashing, Light | Fire |
| Fen Witch | 17 | 320 | 31 magic | Dark | Bludgeoning, Light | Fire, Slashing |
| Drowned Knight | 19 | 400 | 36 | Slashing | Bludgeoning, Light | Slashing, Dark |
| The Mire King (elite) | 20 | 1,170 | 56 | Bludgeoning | Water | Piercing |
| Cutpurse (Birchwater, v0.26.0) | 11 | 140 | 15 | Slashing | Bludgeoning | Piercing |
| Sniper (The Deep Fen, v0.26.0) | 15 | 200 | 24, ranged | Piercing | Slashing | Water |
| Trickster (The Sunken Court, v0.26.0) | 17 | 280 | 30 magic | Dark | Piercing, Light | Dark |
| Cutpurse (Stronghold; the Road Bandit before v0.26.0) | 19 | 380 | 38 | Slashing | Bludgeoning | Piercing |
| Sniper (Stronghold; the Bandit Archer before v0.26.0) | 21 | 360 | 40 | Piercing | Slashing | Water |
| Trickster (Stronghold, v0.26.0) | 20 | 380 | 38 magic | Dark | Piercing, Light | Dark |
| Guard Dog (v0.26.0) | 20 | 400 | 36 | Piercing | Fire | Piercing |
| Bandit Captain (boss) | 23 | 1,500 | 62 | Slashing | Piercing, Dark | Bludgeoning |
| Cave Bat | 21 | 350 | 34 | Piercing | Piercing, Light | Earth |
| Ash Lizard | 23 | 520 | 42 | Piercing | Bludgeoning | Fire, Slashing |
| Scorchback (elite) | 25 | 1,050 | 56 | Slashing | Water | Fire, Piercing |
| Charred Husk | 24 | 600 | 46 | Bludgeoning | Slashing, Water | Fire, Dark |
| Rock Golem | 25 | 800 | 52 | Bludgeoning | Bludgeoning | Slashing, Piercing, Water |
| Kiln Golem (elite) | 27 | 1,300 | 64 | Bludgeoning | Earth | Fire, Slashing |
| Magma Slug | 27 | 600 | 46 | Bludgeoning | Earth, Piercing | Fire, Bludgeoning |
| Ember Imp | 28 | 650 | 59 magic | Fire | Water, Slashing | Fire |
| Magmaw (elite) | 30 | 1,500 | 70 magic | Fire | Piercing, Dark | Fire, Water |
| Cinder Wyrmling | 29 | 680 | 60 | Slashing | Dark, Slashing | Fire, Light |
| Ash Cultist | 31 | 620 | 64 magic | Dark | Light, Bludgeoning | Dark, Earth |
| Cinder Drake (boss) | 33 | 3,120 | 96 | Slashing | Earth | Fire, Bludgeoning |

- **Classes come out close:** with their usual gear, the best attack spell for the area and a healing spell, every class kills within about 10% of the others in each area, except the Guardian. A shield makes it about 20% slower but it takes the least damage (pace sims, v0.22.0).

- **Bosses** are only found while exploring (v0.9.0). Since v0.23.0, each region's boss is only met in its boss area, and the **elites** are met in the normal areas and fought on the Fight page once beaten enough (see §8).
- **Moonsilver and Emberite regions** come later.

### Drops
*(Reworked in v0.26.0, rework point FI2, decided 2026-12-19: loot fits the enemy. The full table is in TODO.md under FI2.)*
- **Beasts** always drop their meat (Meat, Thick Meat or Prime Meat by size) and their hide, fur or **Scales** (Light in Greenmeadow and Mirewood, Thick in Cinder), and sometimes **Bones**. A Field Rat drops 1 Meat and 1 Light Fur, and Bones 20% of the time.
- **Armed people** always drop gold, and 3% of the time a piece of what they carry from their region's tier, with a quality roll: Goblin Scrappers copper daggers and swords, Scouts pine bows, Brutes copper maces, Cutpurses iron daggers, Snipers birch bows, Drowned Knights iron armor and Ash Cultists oak staves and wands.
- **Magical enemies** always drop their region's essence, and 20% of the time their own **magical part**: Grave Dust, Hex Charm, Wisp Glow, Witch's Knot, Golem Core, Cinder Ash or Imp Horn. Enchanting uses them (see Enchant gear).
- **Gems** only from people, golems, elites and bosses. Drops that didn't fit (a rat's fish and logs) are gone; Rock and Kiln Golems still drop ore and Stone.
- **Elites and bosses** follow their kind's rules, two to three times bigger, with gold and gems. Their **trophies** drop on 25% of wins (elites) and 50% (bosses), and sell for 4× and 2× what they did (every win before), so the gold is the same. Bosses also drop a piece of their region's metal gear 25% of the time.
- **Every kill:** counts as an action for the Lucky Coin roll.
- **Region bosses** (v0.23.0: The Goblin King, the Bandit Captain and the Cinder Drake): a **guaranteed Lucky Coin the first time in each life** you beat each one, and their unique with 4% of wins.
- **Combat-only materials** (WO11): Scales and the magical parts only come from fighting.
- **Bones** only sell for now.

---

## 7. Magic (available from the start)
*(Built in v0.8.0, Milestone 5; one action bar and cooldowns in v0.8.1. All numbers are first guesses.)*

- **Spell slots:** one **attack spell** and one **support spell**, picked in the **Spellbook** tab on the Hero screen (moved there from the Fight tab in v0.8.1). New saves start with Ember Dart and Mend slotted.
- **Unlocking:** attack spells unlock with **Intelligence** levels and support spells with **Wisdom** levels (decided 2026-12-12).
- **Mana:** max mana = **20 + 2 × INT**. Mana refills at **0.3 + 0.01 × WIS per second**, in and out of combat.

### One action bar (decided 2026-12-12, v0.8.1)
Spells and weapon attacks share the hero's single action bar, so they never happen at the same time. Each time the bar is free, the hero picks:
1. **The support spell,** if HP is below "Heal below", it's off cooldown and there's enough mana.
2. **The attack spell,** if it's off cooldown and there's enough mana (keeping the reserve below).
3. **Otherwise a weapon attack.**

- The bar fills over the weapon's attack time or the spell's **cast time**. DEX speeds up weapon attacks only, not casting.
- Mana is paid when the cast starts. The **cooldown** starts when the spell goes off.
- Between enemies, the hero can still cast the support spell.
- Food is instant and doesn't use the bar.

### Attack spells (INT)
Attack spells always **keep enough mana for one support spell**, so healing gets the first claim on mana (added during testing, 2026-12-12). They **roll to hit like weapon attacks** (decided 2026-12-12, v0.8.1; before that they always hit), and **magic resistance** (not armor) reduces their damage. Crits work as usual. Since a spell takes the place of a weapon attack, they hit about twice as hard as in v0.8.0.

| Spell | Needs INT | Damage | Cast | Cooldown | Mana |
|---|---|---|---|---|---|
| Ember Dart | 1 | 10 | 2s | 4s | 3 |
| Frost Needle | 10 | 20 | 2s | 5s | 5 |
| Dusk Shard (v0.23.0, Dark) | 15 | 27 | 2s | 5.5s | 6 |
| Stone Spear | 20 | 35 | 2.5s | 6s | 8 |
| Storm Lance | 30 | 55 | 2.5s | 7s | 12 |
| Starfall | 40 | 80 | 3s | 8s | 16 |

Damage × (1 + 4% per INT, 2% before v0.24.0) × (1 + wand or staff bonus).

### Support spells (WIS)
Cast on the action bar when HP is below **"Heal below"** (default 60%, set on the Fight page next to "Eat below"). Food has its own "Eat below" (default 40%) and is eaten instantly.

| Spell | Needs WIS | Heals | Cast | Cooldown | Mana |
|---|---|---|---|---|---|
| Mend | 1 | 12 at once | 1.5s | 6s | 4 |
| Renewal | 10 | 30 over 5s | 1.5s | 10s | 6 |
| Restore | 20 | 50 at once | 2s | 8s | 10 |
| Verdant Tide | 30 | 80 over 5s | 2s | 12s | 14 |
| Dawnlight | 40 | 120 at once | 2.5s | 10s | 20 |

Healing × (1 + 2% per WIS, 1% before v0.24.0). Food still heals more per use; spells are limited only by mana.

### Spell mastery (decided 2026-12-12)
- Each spell has its own mastery (0–100), earned at **10 XP per mana spent** casting it (2 before v0.17.0).
- **+1% damage or healing per level** (v0.24.0; twice as strong at 100, +10% before). Never resets.

### Training
- **Attack spell damage** trains INT (0.6 XP per point since v0.17.0; overkill doesn't count). Spell crits train DEX like weapon crits.
- **Healing from spells** trains WIS (0.6 XP per HP actually restored since v0.17.0; healing past full HP doesn't count).
- **Ward** (a damage shield) comes later.

---

## 8. Exploration
*(Built in v0.9.0, Milestone 6. All numbers are first guesses.)*

- **What you explore:** twelve areas in three regions (v0.23.0; the three Fight areas before). See **Regions, elites and boss areas** below.
- **The action:** exploring is an action like any other (one thing at a time). The hero walks for **5 seconds**, then something turns up. It runs offline too.
- **Fully automatic:** encounters resolve on their own and nothing pauses for input.
- **Supplies:** HP only comes back at the slow always-on rate while exploring (see §6), without the Shelter. Mana refills as usual. Food, "Eat below", "Heal below" and the spell slots are the same as on the Fight page, and the hero can cast the support spell while walking.
- **Falling:** at 0 HP the hero retreats to camp, loses nothing, and **rests at camp until you choose another action** (decided 2026-12-12). HP refills while resting, faster with a better Shelter (see §5), offline too.
- **Auto-explore** (v0.11.0, needs **Wanderlust** from the rebirth shop): a switch on the Explore page. When it's on and the hero falls, they rest until HP is full, then head back out to the same area, offline too. Stopping yourself or starting anything else cancels the return.
- **Display:** a pixel-art strip shows the hero walking past the area's scenery, with whatever turned up ahead. Below it are the hero's bars, the area's finds, and a **trip log** of the last 30 events (renamed from "journal" in v0.11.0, since Journal is now a sidebar section). From v0.12.0 the trip log is part of the save, so it survives reloads and shows what happened while you were away; a new life starts it empty.
- **Camp** (v0.11.0; buildings since v0.18.0): when the hero isn't exploring, the strip shows them sitting by the fire with every building that stands and (v0.19.0) the animals, with their HP and how long until it's full (or what they're busy with).

### Exploration skill and area mastery (decided 2026-12-12)
- **Exploration** is a skill (level 1–100, resets on rebirth). Exploring itself pays a fixed amount per encounter, and **whatever turns up adds more** (decided 2026-12-16, v0.17.0; before, every encounter paid a flat 6 / 25 / 80):

  | Area | Exploring itself | Spot, cache, trap or shrine | Enemies | Boss | Average |
  |---|---|---|---|---|---|
  | Area | Exploring itself | Spot, cache, trap or shrine | Enemies | Boss | Average |
  |---|---|---|---|---|---|
  | Greenmeadow | 7 | +3.3 | +1.6 / 3.6 / 6.4 | +34 | about 11 |
  | Mirewood | 18 | +6.7 | +12 / 19 / 26 | +120 | about 27 |
  | Cinder | 70 | +12.7 | +28 / 64 / 52 | +250 | about 95 |

  - v0.24.0 numbers (2 / 20 / 100 for exploring itself before, and a tenth of an enemy's max HP). A spot gives a third of its own skill XP (a rich spot triple, and one you can't work yet still counts). An enemy gives 8% of its max HP.
  - In a whole first life (pace bot, v0.23.0), the hero beats The Goblin King at about 3.5 h, reaches Mirewood at 4.3 h and Cinder at 9.8 h, opens Drake's Roost at about 16 h and beats the Cinder Drake at about **17.7 h** (15.5 h before the regions). Later lives take about **14.5 h** (12.5 to 12.8 before). A hero in a hurry can skip the Bandit Captain: about 6 in 10 test lives beat him before moving on to Cinder. Exploration 100 takes about 85 hours of exploring.
  - **v0.24.0 pace** (pace bot, first lives): Exploration 10 at about 1.7 h, 20 at about 5.1 h, Drake's Roost open at 9 h and the Cinder Drake beaten at about **9.9 h**.
- **Walking trains nothing else:** skill and attribute XP come from the encounters.
- **New regions:** Mirewood opens at **Exploration 10** and Cinder at **20** (their first areas; 20 and 40 before v0.24.0). The world plan's later regions follow every 10 levels.
- **Enemies turn up gradually (v0.12.1, decided 2026-12-13):** since v0.23.0 the areas themselves open at those levels (Greenmeadow 1 / 4 / 7, Mirewood 10 / 13 / 16, Cinder 20 / 23 / 26), with two enemies each. A brand-new hero only meets Field Rats and Brook Crabs.
- **Elites** need two things (v0.23.0; bosses worked this way from v0.10.1): the area must be **charted** (every spot and regular enemy there unlocked for idle play) **and** Exploration must reach the elite's level (+3 / +6 / +9 from the region's level). Then about **25%** of enemy encounters there is the elite. The Explore page shows what an elite is still waiting on, and a pop-up says when it starts to roam.
- **Area mastery** (0–100 per area, never resets; each of the twelve areas has its own since v0.23.0, and saves copied the old area's to all four of its region): a fixed **75 / 150 / 250** mastery XP per encounter (Greenmeadow Road / Mirewood Marsh / Cinder Caves), on the usual curve. Each level makes walking **0.5% faster** (half the time at 100; 0.25% before v0.24.0), which also means more encounters an hour. At 25, the area starts every new life charted (§5, Mastery).

### Finds unlock idle play (decided 2026-12-12)
- Every gathering spot and regular enemy must be **found while exploring** before it can be done idly on the Skills or Fight pages.
- **How many finds:** **4 / 5 / 6** by tier (v0.24.0; 6 / 8 / 10 in v0.23.0, 10 / 15 / 20 before), for each spot and regular enemy, and as many **wins** over an elite. A normal area has three spots and two enemies to chart, a boss area one spot and two enemies.
- A find counts the moment the encounter appears, win or lose.
- Skill levels still apply: idle Birch needs 15 finds **and** Woodcutting 20. A spot you're too low for still counts as a find, but the hero can't work it.
- **Bosses are only found while exploring.** They aren't on the Fight page.
- **Gathering tiers 4–5** (Ashwood, Moonsilver, Glass Eel, Ironbark, Emberite, Ember Koi) wait for later areas.
- **Finds reset** when you're reborn, along with the Exploration level. **Old Trails** in the rebirth shop needs 2 fewer finds per rank (Greenmeadow 6 → 4 → 2; elites too).

### Encounters
| Encounter | Chance | What happens |
|---|---|---|
| Enemy | 31% (33% before v0.20.0) | A normal fight on the shared action bar: combat training, drops, enemy mastery and kill count. After the kill, the hero walks on. |
| Gathering spot | 64% (60% before v0.20.0; raised with each new spot so charting doesn't slow down much) | One normal gather: the spot's usual time, materials, skill XP, mastery and attribute XP. **10%** (more with a Lookout) is a **rich spot**: 3× materials and 3× skill and attribute XP (mastery stays normal). |
| Treasure cache | 2% (3% before v0.20.0) | Two handfuls (1–3 each) of the area's materials or some gold, and a **10% + 1% per Luck** chance of a gem or a piece of treasure. |
| Trap | 2% (3% before v0.20.0) | A DEX dodge roll, like an enemy of the area's level. A dodge trains DEX; a hit costs 10% of max HP and trains CON. A trap alone never knocks the hero out. |
| Wayside shrine | 1% | +25% skill and attribute XP for 10 minutes. A new shrine restarts the timer, unless a Pilgrim's Candle has more left. |

- **Six spots (v0.16.0):** charting takes about 10% more encounters than with five. Giving spots an even bigger share wouldn't help, since enemies then become the slow part. The weights get another look once all the skills and their spots are in (decided 2026-12-16).
- **Seven spots (v0.20.0):** someone to rob joined. A hero who gets caught out there lies low before walking on. Charting takes about as long as before.
- **Your past life's grave** (v0.10.0): after a rebirth, about **0.1%** of encounters are your last life's grave, **once per life**, in any area. It holds **10% of each Bank stack** that life left behind (rounded down). Only the newest grave counts: being reborn again before finding it replaces it.
- **Lucky Coins:** every encounter rolls **2×** the usual coin chance. The kill or gather itself doesn't roll again.
- **Luck** improves treasure caches (above). It never changes Lucky Coin odds.

### Regions, elites and boss areas (v0.23.0, Milestone 17)
*(Decided 2026-12-18. All numbers are first guesses.)*

- **Regions:** each gear tier is a region of **three normal areas** and a **boss area** (tables in §6). Each region's seven spots are spread over its areas, so no area has wood, ore and fish together. A spot can be in two areas, and its finds count in both.
- **Normal areas** open with Exploration, each with two enemies and an **elite**: a stronger enemy that roams once the area is charted (above). An elite's finds are **wins**; enough of them (6 / 8 / 10) and it can be fought on the Fight page too.
- **Boss areas** open once each of the region's three elites has been beaten **3 times in this life**. They have one spot (two since v0.25.0, with its stone spot), rich 25% of the time, and more fights (70% of encounters), with better drops.
- **The boss comes around** after **10 kills** of the boss area's enemies, while exploring it. Then each enemy met there has a **25%** chance to be the boss. Every win puts the count up by **10** (10, then 20, then 30…). Kills on the Fight page don't count.
- **The count resets** after **30 minutes in a row** away from the boss area (anything but exploring it, offline too). Coming back sooner keeps it, and the 30 minutes start over the next time the hero leaves. The Explore and Fight pages show the count and the time left.
- **Rewards:** see Drops in §6, and Boss uniques in §5.
- **Pace (pace bot):** a first life beats The Goblin King at about 3.5 h, reaches Mirewood at 4.3 h and Cinder at 9.8 h, opens Drake's Roost at about 16 h and beats the Cinder Drake at about **17.7 h** (15.5 h before the regions). Later lives take about **14.5 h** (12.5 to 12.8 before). A hero in a hurry can skip the Bandit Captain: about 6 in 10 test lives beat him before moving on to Cinder.

### Ideas for later (not built)
- **Landmarks** that raise an area's discovery (cut from Milestone 6, decided 2026-12-12).
- **Wandering trader:** possible now that there's gold and a shop.
- **Street encounters in towns** (decided 2026-12-16: later).
- More exploration areas, with their own bosses: planned in the world plan below.

### The world plan (decided 2026-12-18, not built yet)
*(The themes and the gates are the user's; the area names are Claude's, approved 2026-12-18. Built one region at a time, after the new level curve.)*

- **Ten tiers,** one every 10 levels (1, 10, 20 … 90), on a new level curve planned with them.
- **Tiers 1–7 are regions** of the physical world, each with three normal areas and a boss area, as now.
- **Tiers 8–10 aren't regions.** Their areas open inside the regions where they fit best.
- **The first lives** are meant to stay in the first half of the tiers. The last tiers are for heroes with several lives of rebirth power behind them.

| Region (theme) | Tier | Normal areas | Boss area: boss | Later area there |
|---|---|---|---|---|
| **Greenmeadow** (Heartland: grasslands and forests) | 1 | Brookside, Meadow Hills, Old Cairns | Goblin Warren: The Goblin King | **The END** (tier 10), through a door in Brookside, where every life begins |
| **Mirewood** (Wetlands) | 2 | Birchwater, The Deep Fen, The Sunken Court | Bandit Stronghold: Bandit Captain | **The Drowned Abyss** and **The Night Throne** (tier 9, Dark), below the Sunken Court |
| **The Greyspine** (Mountain Range: foothills, alpine meadows, caves) | 3 | Shepherd's Rise, Gentian Meadow, The Echoing Caves | Drake's Roost: the Cinder Drake | **Starfall Highlands** and **The Dawn Throne** (tier 9, Light) |
| **Hollowdeep** (caves and caverns, fungal forests, lost cities) | 4 | Crystal Caverns, Glowcap Forest, Deephall Ruins | The Worm's Gullet: The Hollow Worm | **The Plane of Stone** (tier 8) |
| **Sunreach** (Tropics and Rainshadow: rainforest and savanna to desert) | 5 | Emerald Canopy, Goldgrass Savanna, The Sunscar Dunes | Tomb of the Sun-Eaten King: The Sun-Eaten King | **The Plane of Storm** (tier 8), behind a sandstorm that never ends |
| **The Shattered Isles** (Ocean: island chains, volcanoes, a city under the sea) | 6 | The Coral Chain, The Smoking Isles, Coralspire | The Abyssal Trench: The Leviathan | **The Plane of Flame** (tier 8), in the Smoking Isles |
| **Frostmarch** (snowfields, taiga and tundra) | 7 | The Pale Taiga, Whitewind Snowfields, Rimewind Tundra | The Giant's Hall: The Rime Giant | **The Plane of Tide** (tier 8), under the frozen sea |

- **Tier 8, the elemental planes:** Stone, Storm, Flame and Tide, open from Exploration 70. Each holds one of the four elemental **titans**, met like a region's boss.
- **Tier 9, the realms of Light and Dark:** open once **all four titans** are beaten, and Exploration 80.
  - The Light realm is Starfall Highlands and The Dawn Throne, where **The Dawnfather** waits.
  - The Dark realm is The Drowned Abyss and The Night Throne, where **The Nightmother** waits.
- **Tier 10, the END:** opens once **both gods** are beaten, and Exploration 90. Its boss is **The Creator**.
- **The Shattered Isles** need a **boat**, a new Construction build, on top of Exploration 50. Its details are planned with the region.
- **The Greyspine replaces Cinder** as tier 3.
  - Cinder's fire creatures (the Ash Lizard, Ember Imp, Magma Slug and the rest) move to the Smoking Isles.
  - Mountain creatures of the same strength take their place, so the pace barely changes.
  - The Cinder Drake keeps its name, its lair at Drake's Roost and the Cinder Crown.
- **Towns:**
  - Cindergate becomes **Highgate**, the Greyspine's town.
  - The name Cindergate is kept for a port in the Smoking Isles.
  - The other regions' towns are named when they're built.
- **Build order:**
  1. The new level curve and stronger rebirths, as one update.
  2. The Greyspine.
  3. Hollowdeep and onward, one region at a time.

---

## 9. Lucky Coins and Luck

- **Lucky Coins** are an extremely rare item, and the game's **only rebirth currency**.
- **Your Luck equals the coins you're holding.** Luck starts at 1, and each coin you hold adds +1.
- **Spending coins lowers your Luck.** At every rebirth you choose between spending coins on permanent upgrades and holding them to keep your Luck high.
- **Coins survive rebirth.**
- **Luck does not raise the chance of finding coins**, which keeps it from snowballing.
- **Drops are pure chance:** every action has a **0.04% chance times its tier** to drop a coin (v0.24.0): 0.04% at tier 1, 0.12% at tier 3, 0.4% at tier 10. It was 0.02% everywhere before. **Exploring:** every encounter rolls twice the usual chance for its area's tier (v0.9.0). There's no bad-luck protection.
  - The plan was 0.02% times the tier, for about 8–10 coins in each later life. The pace bot found that gave about 3, so the base was doubled: about 12 coins in a first life (half from achievements) and about 6 in each later life, with the Cinder Drake as the only boss beaten. Each other boss beaten adds one.
- **Luck mastery** *(added in v0.5.0)*:
  - **Equals the total Lucky Coins ever found on this save.** It has no cap, never goes down when you spend coins, and survives rebirth.
  - **Bonus:** each coin found makes coins **0.001% more likely**, as a relative increase. 10,000 coins found means 10% better odds.
  - Luck itself (coins held) still doesn't affect the coin chance. Only Luck mastery does.
- **Guaranteed coins:**
  - **Bosses:** one coin the **first time you beat each boss in each life** (v0.24.0; the first time ever before).
  - **Achievements:** coins paid **once per save** (see §11). Boss and achievement coins count toward Luck mastery like any coin found.
  - **Quests:** later (see §14).

---

## 10. Rebirth
*(Built in v0.10.0, Milestone 7. Prices and numbers are first guesses.)*

- **Unlocks** the first time you beat the **Cinder Drake** in Cinder Caves (decided 2026-12-12). After that, it's always available and always **your choice**. There's no timer and no aging.
- **Time to first rebirth** is however long it takes to beat the Cinder Drake: about **10 hours** since v0.24.0 (17 to 18 in v0.23.0, see §14).
- **Every life is clearly stronger than the last (decided 2026-12-18, replacing "rebirth payoff is meant to be modest"):** "The game is about rebirthing with more power than you had in the last life." Each life makes gathering more bountiful, faster and easier, and combat less of a chore, mostly through mastery (§5), with the shop speeding up the start of each life. The first couple of lives live in the first half of the tiers; the last tiers need many lives of power.
- **Where:** the Hero page's **Rebirth** tab (it appears once rebirth unlocks). It shows your life number, coins held and Luck, the upgrades you own, and what you lose and keep.
- **The rebirth screen:** **Begin rebirth…** opens the shop. Buy and undo freely: your Luck after spending updates as you go. The next life's class is picked there too (v0.21.0), or later on the Hero page. **Not yet** closes it and refunds everything. **Be reborn** asks you to confirm ("This can't be undone"), then Life 2 (3, 4…) begins.

| You lose | You keep |
|---|---|
| Skill levels, Exploration too | Lucky Coins you don't spend (and the Luck they give) |
| Attribute levels (STR, DEX, CON, INT, WIS) | Everything bought in the rebirth shop |
| The Bank, gold, tools (v0.20.0; kept with Toolbelt) and worn gear (except coins and the heirlooms) | Achievements |
| The camp's buildings (v0.18.0; level 1 with Old Camp), crops and herds (v0.19.0) | Class levels and constellation upgrades (v0.21.0) |
| Planet upgrades, unspent light, and the class and attunement (v0.21.0) | |
| Finds (spots and enemies lock again, except in areas at mastery 25 or more) | **Mastery**: every action's, enemy's, spell's, area's and attribute's, and Luck mastery |
| The current action, the shrine blessing, the food slot | Lifetime stats, boss first-win coins already claimed, settings |

### Rebirth shop
- **Open only during rebirth.** Saving coins up and cashing them in is the reason to be reborn.

| Upgrade | Each rank | Ranks | Cost per rank (coins) |
|---|---|---|---|
| **Quick Hands** | Gathering, crafting and (v0.21.0) studying 5% faster | **10** (3 before v0.24.0) | 2 / 4 / 6 … 20 |
| **Quick Study** | +10% skill XP (including Exploration) and, since v0.24.0, attribute XP | **10** (3 before) | 2 / 4 / 6 … 20 |
| **Born Strong** | STR, DEX, CON, INT and WIS start each life at level 3 / 6 / 9 (5 / 10 / 15 before v0.24.0, the same place in the tiers) | 3 | 3 / 6 / 9 |
| **Head Start** (v0.24.0) | Every skill, Exploration too, starts each life at level 3 / 6 / 9 | 3 | 3 / 6 / 9 |
| **Toolbelt** (v0.24.0) | Your tools come with you into each new life | 1 | 6 |
| **Old Camp** (v0.24.0) | Every camp building starts each life at level 1 | 1 | 8 |
| **Long Rest** | +4 hours offline time (16 / 20 / 24) | 3 | 1 / 2 / 3 |
| **Old Trails** | 2 fewer finds needed per spot or enemy | 2 | 3 / 6 |
| **Heirloom** | Keep **one item per rank** through each rebirth (picked on the rebirth screen; they go to the new life's Bank) | **3** (1 before v0.24.0) | 5 / 10 / 15 |
| **Wanderlust** (v0.11.0) | Unlocks the **Auto-explore** switch (see §8) | 1 | 4 |
| **Packed Lunch** (v0.19.0) | When the chosen food runs out, switch to the food that heals the most | 1 | 3 |

- **Everything:** 322 coins (69 before v0.24.0), so it stretches over many lives. Luck still equals the coins held, so spending is still a choice.
- **Later:** new skills and areas that unlock after several rebirths.

### Your past life's grave
- When you're reborn, the game keeps a grave holding **10% of each Bank stack you left behind**, rounded down. Exploring can turn it up in the next life (see §8).

---

## 11. Achievements
*(Built in v0.10.0.)*

- One-time goals that pay **Lucky Coins once per save**, kept through rebirth. Goals already met when the update loads are paid then.
- Shown on the **Achievements** page (Journal section, v0.11.0; it was a Hero tab before) with progress (e.g. "Woodcutting 18 / 25"). Each one pops up when earned; several at once show in one window.
- **31 achievements, 32 coins:**

| Achievement | Goal | Coins |
|---|---|---|
| Apprentice / Journeyman / Expert | Any skill to level 25 / 50 / 75 | 1 each |
| Grandmaster | Any skill to level 100 | 1 (2 before v0.11.1) |
| Jack of All Trades | Every skill except Exploration to 25 | 1 |
| Toughened / Hardened | Any attribute to 25 / 50 | 1 each |
| Strong / Quick / Hardy / Smart / Wise (v0.11.1) | Strength / Dexterity / Constitution / Intelligence / Wisdom to 100, within one life (attributes reset on rebirth) | 1 each |
| Masterwork | Craft your first Masterwork | 1 |
| Fully Equipped | Have a weapon, and wear something on your head, body and feet (the off hand doesn't count, so two-handed heroes can earn it) | 1 |
| Home Sweet Home (v0.18.0) | Have all seven camp buildings standing at once (five before v0.19.0) | 1 |
| Green Thumb (v0.19.0) | Harvest 500 crops, over any number of lives | 1 |
| Good Shepherd (v0.19.0) | Have full herds of hens, goats and oxen at once | 1 |
| Light Fingers (v0.20.0) | Steal successfully 500 times, over any number of lives | 1 |
| Tools of the Trade (v0.20.0) | Have a Cobalt tool for every gathering skill at once | 1 |
| Full Orbit (v0.21.0) | Own every upgrade of one planet | 1 |
| Second Sign (v0.21.0) | Attune to another class's constellation | 1 |
| Monster Hunter / Monster Slayer | 100 / 1,000 kills | 1 each |
| Bossbreaker | Beat The Goblin King, the Bandit Captain and the Cinder Drake (the three old bosses before v0.23.0) | 1 |
| (Region) Charted | Unlock every spot and enemy in all four areas of Greenmeadow, Mirewood, Cinder (one area each before v0.23.0; earned ones stay earned) | 1 each |
| Practiced Hands | Any gathering or crafting action to mastery 50 | 1 |
| True Master | Any gathering or crafting action to mastery 100 | 2 |
| Born Again | Your first rebirth | 1 |
| Cycle of Ages | Your 5th rebirth | 1 (2 before v0.11.1) |

### Completion Log
*(Built in v0.11.0, in the Journal section.)*

- Everything in the game so far, with a tracker: an overall completion % and a counter per section. Things you haven't done yet are dimmed.
- **Sections:** Areas (charted, and its boss beaten) · Enemies (defeated once) · Towns (reached once) · Gathering spots (gathered or robbed once) · Tools (bought once, or a better one) · Recipes (crafted once) · Camp (each building level built once, in any life) · Crops and animals (harvested or raised once) · Planets (studied once) · Constellations (all five upgrades bought) · Spells (cast once) · Items (obtained once) · Achievements. 461 things in all today.
- **Lifetime:** kept through rebirth. Items are tracked from v0.11.0 on; older saves count what's in the Bank and worn.
- Things that only come from areas not in the game yet (the tier 4–5 woods, ores, fish and their gear) are left out until those areas exist.

---

## 12. Art and sound

- **Pixel art:** original 16×16 sprites for items, enemies, the hero and skill icons, in a small fixed color palette and scaled up crisply. They're drawn in code, so any of them can be replaced with hand-made art later.
- **Sound:** simple retro sound effects generated in the browser, with a mute button. Left out of Milestone 8 for now (decided 2026-12-13).
- **Fight effects (v0.12.0):** numbers float up over whoever was hit (damage, critical hits, heals, "Miss" and "Dodge"). The one hit flashes and the attacker lunges forward. A defeated enemy fades until the next one arrives. The hero sprite stands in the Fight page's battle panel. These work on the Fight page and in the Explore page's scene.
- **Level-up glow (v0.12.0):** the XP bar glows briefly when a skill or attribute levels up (the sidebar, the page header, the Skills list and the attribute cards).
- **Attribute icons (v0.12.0):** a fist (Strength), a feather (Dexterity), a heart (Constitution), an eye (Intelligence) and an owl (Wisdom), on the attribute cards and the level-100 achievements.
- **Reduced motion:** when the device asks for reduced motion, floating numbers, flashes, lunges and glows are all off.

---

## 13. Tech and platform

- **Web game:** TypeScript + Vite. Menus are HTML/CSS, which keeps text crisp on a phone, and pixel sprites provide the art.
- **Layout:** built for phones first.
  - **Phones:** the bottom bar is **Skills · Fight · Explore · Towns · Bank · Hero · Journal** (Explore added in v0.9.0, Journal in v0.11.0, Towns in v0.20.0). The Skills page lists every skill. Journal opens the last Journal page used, with tabs for Achievements, Completion Log and Settings.
  - **Computers:** a sidebar lists every skill directly, each with a thin XP bar under its name (v0.11.0).
    - **It scrolls by itself (v0.23.1),** so the page never moves. Before, a long sidebar scrolled the whole page and slid the game out of view.
    - **From the top (v0.23.1):** Explore (with its level and XP bar), Fight, Towns, Hero and Bank.
    - **Then the skills,** in four groups: Gathering · Crafting · Camp · Study. Each skill is a short row with its level and a thin XP bar.
    - **The groups fold** with a click on the heading, remembered per device. A folded group keeps the open page's row, and its heading shows the working dot while one of its skills is busy.
    - **At the foot:** Achievements, the Completion Log and Settings as three small buttons that always show.
  - **Working indicator:** a pulsing dot marks the skill the hero is working on. On phones it appears on the Skills button. Fight and Explore get the dot while fighting or exploring.
  - **Resting:** after a fall, the top strip shows "Resting at camp" with the hero's HP until you pick something to do.
  - **Hero page tabs:** Equipment · Spellbook · Attributes · Rebirth (Rebirth appears once the Cinder Drake falls). After a rebirth the page title shows the life number.
- **Pop-ups (v0.7.1):** Settings has switches for the corner pop-ups: Skill levels (with unlocks), Attribute levels, Mastery levels (action, enemy and attribute, and class levels), and Items (every item gained, with its icon; rare finds and Fine-or-better crafts stand out). A sub-switch adds the Bank total to item pop-ups. All start on and are saved per device. Warnings, replies to your own buttons, Lucky Coins and achievements always show. **Lucky Coin window** switch (v0.11.0): on, each coin opens a window; off, a gold corner notification instead. The window has the same switch as a checkbox. The first Cinder Drake win always opens the window, because it carries the rebirth news. A **Gold** switch (v0.20.0) covers gold from enemies and stealing.
- **Pop-ups update in place (v0.7.2):** a pop-up for the same thing (the same item, skill, attribute, mastery or message) updates while it is still showing instead of stacking, restarts its timer and gives a small bump. Item pop-ups add up while showing ("+3 Pine Log") and start over once they disappear. At most 4 show at once.
- **Pop-up timer (v0.7.2):** a "Pop-ups last" slider in Settings, 1–10 seconds in half-second steps (default 3.5), for every pop-up including warnings. Saved per device.
- **Page intros (v0.12.0):** long page explanations (Fight, Explore, Spellbook, Attributes) show one short line, with the rest folded under **How it works**. Open or closed is remembered per page, per device.
- **Themes:** six color themes in Settings: Ember (default), Forest, Ocean, Amethyst, Rose and Frost. Each sets an accent color and tints the backgrounds. The theme is saved per device and isn't part of the save code.
- **Saves:** stored in the browser on each device, with an export/import save code to move them between devices.
- **Save guard:** an outdated copy of the page never loads or overwrites a save made by a newer version. It shows "Update needed" with a refresh button instead (v0.4.1).
- **Hosting:** GitHub. The setup details are proposed separately and need approval.

---

## 14. Build order

You approve each milestone's plan before it's built, and get a playable test build after each one.

1. ✅ **Skeleton:** project setup, layout for phone and computer, save/load, offline progress, Woodcutting end to end
2. ✅ **Gathering:** Mining, Fishing, the Bank, the attribute system (Hero screen), Lucky Coin drops, gem and treasure collectibles
3. ✅ **Crafting:** Smithing, Cooking, equipment, item quality (mastery-driven), burnt food
4. ✅ **Combat:** the Fight tab, combat areas, enemies, food, drops, combat stats from attributes
5. ✅ **Magic:** attack spells (INT), healing spells (WIS), mana, magic resistance, spell mastery, Enchanting
6. ✅ **Exploration:** exploring the three areas, finds that unlock idle spots and enemies, events, bosses only in exploring, the Exploration skill and area mastery
7. ✅ **Rebirth:** unlocked by the first Cinder Drake win; the rebirth shop, achievements, the past-life grave event
8. **Polish:** balance and visual polish (sound left out for now)
   - ✅ Part 1, pace report: a headless bot plays a first life to the Cinder Drake and records when things happen (`scripts/pacebot.ts`). Results and the open balance questions are in **PACE-REPORT.md**.
   - ✅ Part 2, visual polish (v0.12.0): fight effects, the hero sprite in fights, level-up glow, folding page intros, the saved trip log, attribute icons and a phone-width check of every page.
   - ✅ Part 3, tuning (v0.12.1): fight attribute XP cut to 60%, a starting Copper Dagger, tougher Mirewood and Cinder enemies, and enemies that turn up gradually by Exploration level. Rebirth payoff deliberately left as it is. Before and after are in **PACE-REPORT.md**.
9. ✅ **Foraging + Alchemy** (v0.13.0): the first two skills from §16. Forage spots in every area, herbs and toxic plants, potions of Might and Warding, weapon poisons, and Potion and Poison pickers for fights and exploring. Charting and boss times stayed the same (pace bot).
10. ✅ **Hunting + Leatherworking + Tailoring** (v0.14.0): hunting grounds in every area (hide, fur and a Meat Chunk per hunt), fibre from Foraging, leather armor (DEX, dodge), fur cloth (INT, magic resist and spell damage) and fibre cloth (WIS, healing and mana), and Cooked Meat Chunks. Charting and boss times stayed about the same (pace bot).
11. ✅ **Woodworking** (v0.15.0): clubs, spears, bows and shields; scepters and crooks for WIS heroes in Enchanting; and the off-hand slot for a shield or a dagger. Boss times stayed about the same (pace bot).
12. ✅ **Extracting + Jewelcrafting + enchanting gear** (v0.16.0): a magic nexus in every area, three tiers of essence, rings and amulets in two new slots, and four gear enchantments. First Drake win in about 17 h with the new gear, 18 h without it (pace bot; 18 h before).
13. ✅ **XP update** (v0.17.0): attributes now take longer than skills, and mastery longer than both. Attribute XP follows skill XP, and everything found while exploring gives Exploration XP. Older saves keep every level. First Cinder Drake win in about 18 h (17 h before), and about 8% sooner in the second life (pace bot, 84 lives).
14. ✅ **Construction** (v0.18.0, Milestone 13): Stone from every mining swing, planks and bricks, five camp buildings with three levels each, and HP regen as an always-on stat with the Shelter speeding it up at camp. First Cinder Drake win in about 18 h when building as you go and 21 h when never building; about 16 h in the second life (pace bot, 100 and 60 lives).
15. ✅ **Farming + Husbandry** (v0.19.0, Milestone 14): crops and herds that grow in the background, seeds from Foraging, three meals, the Garden and Pasture, and Packed Lunch in the rebirth shop. First Cinder Drake win in about 17.6 h (about 18 h without farming), and 15.6 h in the second life (pace bot, 200 lives each).
16. ✅ **Towns, gold, shops + Thieving** (v0.20.0, Milestone 15): three towns, gold and selling, seven tools in three tiers, twelve marks with loot of their own, and goods from the animals. First Cinder Drake win in about 17.8 h, the same as before, whether the hero only sells and shops or also steals about a tenth of the time. Second life 15.3 h without stealing and 16 h with it (15.4 h before). Selling alone buys every Copper and Iron tool; the Cobalt ones take stealing (pace bot, 200 lives each).
17. ✅ **Astrology + classes** (v0.21.0, Milestone 16): ten planets to study, Starlight and Moonlight, 100 planet upgrades for one life, six classes with a level that never resets, and constellations whose upgrades are kept for good. First Cinder Drake win in about 16.8 h when studying now and then (17.9 h before), 13.6 h in the second life as another class (15.2 h before) and 13.5 h in the third (14.8 h before). About an hour of the first life's gain comes from the bot sticking to its class's weapons. With every constellation finished, a hero would be about 16% faster at most. A first life reaches about class level 49, enough for four of the five upgrades; the fifth comes in about the third life as the same class (pace bot, 200 sets of three lives; 100 for the last two).

18. ✅ **Balance pass** (v0.22.0): poison halved; shortbow, longbow and mace a little weaker; shields stronger and blocks stop the whole hit; the Quartz Ring halved and the Starstone Ring stronger; stealing pays less and getting caught hurts; and damage types for every weapon, spell and enemy. First Cinder Drake win in about 15.5 h (16.9 h before), and 12.5 h in the second and third lives as other classes (13.5 and 13.7 h before). Nearly all of that comes from the stronger shields: the test hero carries one, and falls about 5 times a life instead of 7 (17.5 h with shields as they were). Stealing about a tenth of the time: 16.8 h (17.8 h before), with about 20,000 gold stolen in a life instead of 34,000 (pace bot, 200 sets of three lives and 150 single lives each).

19. ✅ **Regions** (v0.23.0, Milestone 17): each tier became a region of three areas and a boss area, with 15 new enemies, 9 elites (the Mire King among them), The Goblin King, the bandits moved to Mirewood, three boss uniques, the hands slot with hand armor for every set, and Dusk Shard, the first Dark spell. Tuned with the pace bot: finds 6 / 8 / 10 (8 / 12 / 16 in the plan), elites 25% of an area's enemies once it's charted (10% in the plan), Cinder's elites and Drake's Roost's enemies a little weaker, and the Magma Slug's hits physical. First Cinder Drake win in about 17.7 h (15.5 h before), and about 14.5 h in the second and third lives (12.8 and 12.5 h before), studying now and then; stealing about a tenth of the time, 18.4 h (16.8 h before). Test heroes fall about 1.6 times a life (pace bot, 200 sets of three lives, 150 stealing lives and 100 first lives).

20. ✅ **Screen fixes** (v0.23.1): the computer sidebar scrolls by itself instead of scrolling the whole page, the most used pages come first, the skill groups fold, and the skill rows are shorter. Phones are unchanged.

21. ✅ **Ten tiers and rebirth power** (v0.24.0): ten tiers every 10 levels on a steeper curve, every level in the game moved to match, much stronger mastery, the mastery total, remembered areas, coins by tier and a boss coin every life, and a rebirth shop of 322 coins with Head Start, Toolbelt and Old Camp. Saves keep each hero's place in their tier. Pace (pace bot, 60 first lives and 20 runs of five lives, pushing on to the Drake): first Cinder Drake win in about **9.9 h** (17.7 h before), then **7.4 h, 6.7 h, 5.6 h and 5.6 h** in lives 2–5 (14.5 h each before). The plan's targets were 8, 5.5, 4.3 and 2.6 h: the first two regions are on target, but Cinder takes about 6 hours, and later lives are held back by what every life must do again: three wins over each elite, Drake's Roost, and the Exploration levels for each area. A hero who also beats every region boss takes about the same in the first life and 7.5 h in later ones.

22. ✅ **Materials** (v0.25.0, rework step 1): the Stone vein, Sand Pit and the regions' stone and sand spots (ore from stone); one Plank for every wood, with better wood giving more; Glass and five bottle sizes; Meat, Thick Meat and Prime Meat; hides and furs by weight, tanned leather, Studded leather (studs from Smithing), and cured and Lined fur cloth; a seed for every crop, Bird's Nests and mastery seed-back; crafting XP that rises with each recipe's level, with cheaper recipes first; and Alchemy split into skill potions and combat potions, one slot each. Chances show as percentages. Pace (pace bot, 60 first lives and 120 runs of five lives, against v0.24.0 on the same bot): first Cinder Drake win in about **9.6 h** (9.9 h), with the first Shelter at 1.6 h (2.4 h) since planks are cheaper. Lives 2–5: **7.9 / 7.2 / 6.3 / 6.0 h** (7.4 / 6.5 / 5.9 / 5.4 h). Most of that comes from the bot building more of the camp now that planks are cheaper, and mining the Stone vein for bricks (Mining went from about 2% to 4% of its time); with the camp left out, lives 2–5 take 7.5 / 6.7 / 6.1 / 5.4 h (7.0 / 6.5 / 6.0 / 5.4 h). Stone and sand spots turning up a tenth as often instead of half didn't change that. Coins are unchanged (about 12 in a first life). The life pace is retuned at the end of rework step 6 (ID11).

23. ✅ **Enemy loot and trophies** (v0.26.0, rework step 2):
   - **Loot** that fits each enemy, with Bones, Scales, Scaled leather (and its armor for tiers 2 and 4) and seven magical parts.
   - **Six elemental enchantments** paid for with parts.
   - **New enemies:** goblins across Greenmeadow (the Goblin Scout and Brute among them) and rogues across Mirewood (Cutpurse, Sniper, Trickster and Guard Dog). The Road Bandit and Bandit Archer became the Cutpurse and Sniper.
   - **Fight the whole area,** the **Trophy Hall**, rarer trophies worth more, and new boss and elite borders.
   - **Two hotfixes:** stone and sand spots now train the Stone vein's and Sand Pit's mastery, and recipes are back in level order everywhere.
   - **Saves (v26):** areas charted before keep their new enemies unlocked.
   - **Pace** (pace bot, against v0.25.0 on the same bot, 60 first lives and 120 runs of five lives): first Cinder Drake win in about **9.7 h** (9.7 h); lives 2–5 **7.8 / 7.4 / 6.4 / 5.9 h** (8.0 / 7.4 / 6.3 / 5.9 h). The extra enemy in each area didn't slow charting noticeably. The bot doesn't build the Trophy Hall or use the elemental enchantments.

**Next:** rework step 3 (redo the three built regions in Explore, see TODO.md), then the rest of the rework list in its order. The world plan's regions (§8) come in step 8.

**Later:** quests (with guaranteed Lucky Coins), and the rest of the new skills planned in **§16**.

---

## 15. To decide later

These don't block early milestones and will be proposed when we reach them:

- ~~Gear requirements~~: decided (see §6).
- **Exact numbers:** XP curves, Lucky Coin drop rates, enemy stats, action speeds. Measured in PACE-REPORT.md (Milestone 8) and tuned in Milestone 8 Part 3 (v0.12.1) and the XP update (v0.17.0).
- ~~Room for about 10 tiers~~: decided 2026-12-18: ten tiers, one every 10 levels, on a new level curve with stronger rebirths. The regions are in §8's world plan.
- **More rebirth shop upgrades:** starting tools, and skills or areas that unlock after several rebirths (the first six are in §10).
- **Brewing:** maybe part of Cooking. Reassess later (decided 2026-12-13).
- **Street encounters in towns:** exploring a town's streets (decided 2026-12-16: later, see TODO.md).
- ~~Balance pass~~: done in v0.22.0 (see §14). Measured and left as they were: armor sets, off-hand daggers, the other rings, amulets, enchantments, potions, the camp, farming, tool prices, planets and constellations, and charting (it sets the pace in Mirewood and Cinder, about 2 and 3 hours after the boss's Exploration level; left slow on purpose). The check after the region overhaul (v0.23.0) kept the longer lives as they are: about 17.7 h to the first Cinder Drake, and about 14.5 h in later lives (decided 2026-12-18). Ten tiers (v0.24.0) replaced that pace: about 9.9 h, then 7.4 / 6.7 / 5.6 h (§14).
- ~~Regions~~: done in v0.23.0 (see §8). Hero resistances to damage types come with the later regions.
- ~~Astrology details~~: decided (see §5). Planets are for skills, and constellations belong to the hero's class.
- **Special arrows:** counted by quantity and dealing magic damage (decided 2026-12-16: later, see TODO.md).
- **World name and story.**
- **Landmarks** in exploring (see §8).

---

## 16. Planned skills (decided 2026-12-13)
*(Each skill, or group of skills, gets its own plan to approve before it's built. **Built so far:** Foraging and Alchemy (v0.13.0, Milestone 9), Hunting, Leatherworking and Tailoring (v0.14.0, Milestone 10), Woodworking (v0.15.0, Milestone 11), Extracting and Jewelcrafting (v0.16.0, Milestone 12), Construction (v0.18.0, Milestone 13), Farming and Husbandry (v0.19.0, Milestone 14), Thieving and towns (v0.20.0, Milestone 15), Astrology (v0.21.0, Milestone 16). That's all of them.)*

The game grows from 6 skills (plus Exploration) to 19. The list is yours:

| Skill | Kind | What it does |
|---|---|---|
| Woodcutting | Gathering (built) | Chops wood. |
| Mining | Gathering (built) | Mines ore, and turns up gems. |
| Fishing | Gathering (built) | Fishes. |
| **Foraging** | Gathering | Forages items off the ground and out of bushes: mainly flora for Alchemy and seeds for Farming. |
| **Hunting** | Gathering | Hunts animals and harvests their materials. |
| **Extracting** | Gathering | Harvests some of the magic from naturally occurring magic nexuses, for Enchanting. |
| **Thieving** | Gathering (built) | Steals from people, places and things (see below). |
| **Farming** | Growing (built) | Grows food, plants and trees. Mostly passive. |
| **Husbandry** | Growing (built) | Raises livestock. Mostly passive. |
| Smithing | Crafting (built) | Uses ore to make metal equipment and items. |
| Cooking | Crafting (built) | Cooks food. |
| Enchanting | Crafting (built) | Makes magical items. |
| **Alchemy** | Crafting | Uses flora and other materials to make potions that help the hero, and poisons the hero coats their weapon with. |
| **Jewelcrafting** | Crafting | Crafts rings and accessories. |
| **Leatherworking** | Crafting | Uses pelts and hides to make leather armor. |
| **Tailoring** | Crafting | Uses materials to make clothes. |
| **Woodworking** | Crafting | Bows, wooden melee weapons, some shields and similar wooden things. |
| **Construction** | Camp (built) | The all-encompassing skill that builds up the camp. It makes its own planks. |
| **Astrology** | Study (built) | Studies the planets. Their light upgrades skills and the constellations of the hero's class. |

### Decided so far
- **Astrology** has two halves (built in v0.21.0, see §5). **Planets** are for skills and reset at rebirth. **Constellations** belong to classes and are kept. Luck keeps its own rule (§9).
- **Thieving** pulls from the areas: people in the areas, shops and higher-profile people in **towns and cities**, and even **bandit camps** and **enemy strongholds** (built in v0.20.0, see §5).
- **Towns and cities** are places the hero visits, one per area so far (built in v0.20.0).
- **Woodworking and Enchanting:** wands and staves stay entirely in Enchanting, with no base to carve first (changed 2026-12-16).
- **Planks** are made in Construction, not Woodworking, and so are **bricks**, from Mining's stone.
- **The camp** starts over with each life.
- **Farming and Husbandry** are passive: they run in the background (built in v0.19.0, see §5).
- **Alchemy** makes the potions and poisons; Cooking stays food. **Brewing** is on the reassess-later list (§15).

### What they'll bring with them (planned when we get there)
- **Armor for every build:** metal from Smithing (needs Constitution), leather from Leatherworking and clothes from Tailoring, so Dexterity and Intelligence heroes get armor of their own.
- **New gear:** rings and amulets came with Jewelcrafting, shields and bows with Woodworking.
- **New consumables:** potions, and weapon poisons (Alchemy).
- **Background growing** for Farming and Husbandry, alongside the one-action-at-a-time rule.
- **For every new skill:**
  - Materials and products for 5 tiers.
  - The attributes it trains.
  - Achievements and Completion Log entries.
  - New pixel art.

### Suggested order (not decided)
1. ✅ Foraging + Alchemy
2. ✅ Hunting + Leatherworking + Tailoring
3. ✅ Woodworking
4. ✅ Extracting + Jewelcrafting
5. ✅ Construction: camp building
6. ✅ Farming + Husbandry
7. ✅ Towns and cities, gold, shops and Thieving
8. ✅ Astrology, with classes

New skills start with tiers 1–3 in today's three areas. Tiers 4–5 come with the Moonsilver and Emberite areas.
