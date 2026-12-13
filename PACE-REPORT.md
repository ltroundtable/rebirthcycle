# Rebirth Cycle: Pace Report

## Part 3 results: tuning (v0.12.1)

*2026-12-13. The targets were picked from Part 1 (below).*

**What changed:**
- Fighting gives **60%** of the attribute XP it gave before.
- Every new life starts with a **Copper Dagger**.
- **Mirewood and Cinder enemies hit 30% harder.**
- **The Mire King:** 56 damage and 1,170 HP.
- **The Cinder Drake:** 96 damage and 3,120 HP.
- **Enemies turn up gradually:** Greenmeadow at Exploration 1 / 4 / 7, Mirewood at 20 / 23 / 26 and Cinder Caves at 40 / 43 / 46.
- **Left as it was, on purpose:** the rebirth payoff. Later areas are meant to need a few rebirths.
- **The bot now trains** Mining, Fishing and Cooking when better gear or food needs them.

### Before and after
"Before" is v0.12.0 with the same improved bot.

| Target | Before | After | Result |
|---|---|---|---|
| 1. First life about 12–16 h (17–19 accepted) | 13.7–15.2 h | **16.6–19.2 h**, typically about 18.4 (casual: 16.9 and 22.4) | Accepted at about 18 h |
| 2. Rebirth payoff | Life 2 about 10% faster | **Life 2 about 5–10% faster** (15.3–17.8 h) | Unchanged on purpose |
| 3. Skill 100 | About 28 h per gathering skill | Same | Unchanged on purpose |
| 4. Attribute 100 in about 35–50 h of one life | INT 22 h, DEX 29 h | **DEX 38 h, INT 39 h, CON 58 h.** WIS is 97 at 60 h; STR is 63 at 60 h. | Met for DEX and INT; CON and WIS a little longer |
| 5. Each area needs its gear tier | The Drake fell in Iron using about 40 Trout | **The Drake takes about twice the food one tier down:** Iron + Pike 58–84 fish, Iron + Trout 119–188, Cobalt + Pike 21–38. A bot limited to Iron still won at 16–18 h by bringing Pike. | Food-cost gate (accepted) |
| 6. At most 1–2 falls in the first hour | 6–11, all to the Road Bandit | **0–2.** Greenmeadow falls are 1–2 for the whole life. | Met |
| 7. Better food needed | Cooked Shiner was enough all the way | **A Shiner-only life takes 23–26 h** instead of about 18 | Met |

### The first life now (6 active runs)

| Milestone | Typical time |
|---|---|
| Bandit Captain beaten | 1.8–2.2 h |
| Exploration 20 (Mirewood opens) | 3.6–4.1 h |
| Exploration 30 | 6.7–7.4 h |
| The Mire King beaten | 7.6–9.4 h |
| Exploration 40 (Cinder Caves opens) | 10.8–12.5 h |
| Exploration 50 | 14.9–16.8 h |
| **Cinder Drake beaten** | **16.6–19.2 h** |

- **Where the time goes:**

  | Activity | Share of time |
  |---|---|
  | Exploring | 63–66% |
  | Cooking | 9–11% |
  | Fishing | 6–7% |
  | Woodcutting | 3–7% |
  | Smithing | 3–5% |
  | Mining | 2–5% |
  | Enchanting | 2–5% |

  Before, it was 71–75% exploring and about 3% cooking.
- **At the Drake:**

  | | Range across runs |
  |---|---|
  | STR / DEX / CON / INT / WIS | 52–58 / 64–72 / 69–73 / 56–72 / 62–67 |
  | Food | Trout or Pike |
  | Gear | Iron armor, with an Iron Mace or a Birch staff or wand |
- **Lucky Coins in the first life:** 16–21, about the same as before.

---

# Part 1: Pace report (v0.11.1)

*Milestone 8, Part 1. 2026-12-13. Nothing in the game was changed for this.*

## How this was measured
A headless bot played the real game code from a new save, with no shortcuts. It plays like a sensible player who checks in often. It repeats this cycle:

1. Put on the best gear it has.
2. Craft one gear upgrade if it can, gathering the materials first.
3. Keep about 80 cooked fish in the Bank.
4. Spend 20 minutes training, but only if better gear is locked behind a crafting level or an attribute.
5. Explore for 30 minutes in the highest area where it hasn't fallen twice in the last 2 hours.

It always uses the best spells it has unlocked and eats below 50% HP.

- **Runs:** 6 first lives with this "active" profile, and 2 "casual" ones: 2 hours of exploring and 1 hour of training per cycle.
- **Also:** 1 run that kept playing to 40 hours, and 3 second lives that each bought about 15 coins of rebirth upgrades.
- **Caveat:** it's one way to play. A person may gather or craft more, or check in less often, but the main limits below don't depend much on play style.

---

## 1. First life: new game to the first Cinder Drake win

| Milestone | Typical time (active) |
|---|---|
| Greenmeadow Road charted | 1.1 h |
| Exploration 10 | 2.0 h |
| **Bandit Captain beaten** | **2.2 h** |
| Full Copper armor | 3.0 h |
| Exploration 20 (Mirewood opens) | 3.8 h |
| Exploration 30 | 6.6 h |
| Mirewood Marsh charted | 7.3 h |
| **The Mire King beaten** | **7.6 h** |
| Exploration 40 (Cinder Caves opens) | 9.4 h |
| Full Iron armor | 9.8 h |
| Exploration 50 | 13.2 h |
| Cinder Caves charted | 13.9 h |
| **Cinder Drake beaten (rebirth unlocks)** | **14.0–14.6 h** |

- **Casual profile:** the Drake fell at **15.6 h and 17.0 h**. Checking in less often costs only about 10–20%.
- **Falls:** 6–14 per life. Most come in the first hour, from starting with bare hands in Greenmeadow (2–11 falls there).
- **Where the time goes:**

  | Activity | Share of time |
  |---|---|
  | Exploring | 71–75% |
  | Woodcutting | 6–10% |
  | Smithing | 6–7% |
  | Enchanting | 4–6% |
  | Cooking | 3% |
  | Mining and Fishing | under 2% each |

### The hero when the Drake falls

| | Range across runs |
|---|---|
| Exploration | 52–55 |
| Woodcutting / Smithing / Enchanting | 38–46 / 40–44 / 36–41 |
| Mining / Fishing / Cooking | 17–30 / 13–16 / 15–17 |
| STR / DEX / CON / INT / WIS | 44–58 / 59–73 / 65–70 / **78–84** / 67–70 |
| Gear | Iron armor, an Iron weapon or a Birch/Oak wand. **Never Cobalt.** |

---

## 2. What stands out

1. **Time spent exploring is the clock.**
   - Every boss fell within about 30 minutes of meeting both conditions: the area charted and the Exploration level reached.
   - In Greenmeadow the level came last. In Mirewood and Cinder, charting came last, about 40–60 minutes after the level.
   - Both come from exploring, so the timeline mostly depends on hours spent exploring.
   - The slowest stretch is Exploration 40 → 50 in Cinder Caves, at about 3.5–4 hours.
2. **The Drake falls without Cobalt gear.**
   - Iron armor plus a wand is enough, because Intelligence is around 80 by then. That unlocks Starfall, and spells do most of the damage.
   - Cinder Caves is meant to be balanced around Cobalt, but in practice it isn't needed.
3. **Attributes grow much faster than I said before.**
   - Fighting trains them quickly.
   - When I proposed Strong/Quick/Hardy/Smart/Wise, I said level 100 would take about 89 hours. That figure only counted gathering and crafting.
   - With fighting included:

     | Attribute | Level 100 reached at |
     |---|---|
     | INT | 22 h |
     | DEX | 29 h |
     | CON and WIS | 98 at 40 h |
     | STR | 61 at 40 h |
4. **Skill 100 is a long way off.**
   - Gathering skills cap out on tier 3 (Oak, Cobalt, Pike), because tiers 4–5 aren't in the game. Level 100 then takes about **28 hours** of one gathering skill.
   - The design's 12 hours assumed tiers 4–5.
   - By the Drake, the bot's best skill is about 46.
5. **Fishing, Cooking and Mining barely matter for progress.**
   - Cooked Shiner, the first fish, was enough food all the way to the Drake.
   - Ore is only needed for a few armor pieces.

---

## 3. Lucky Coins

| Source | First life | Second life |
|---|---|---|
| Achievements | 12 | 1 (Born Again) |
| Boss first wins (once per save) | 3 | 0 |
| Random (actions, kills, encounters) | 0–5 | 1–5 |
| **Total** | **15–19** | **2–6** |

- **Random coins:** about **0.15 per hour** on average.
  - Gathering rolls the most, at about 0.15–0.25 per hour.
  - Exploring Cinder Caves rolls the least, about 0.03 per hour, because encounters are slow there.
- **The rebirth shop costs 66 coins in all.** After the first life, coins nearly stop: each later life of 12–15 hours brings only a handful.

## 4. Second life
With about 15 coins spent on Quick Study ×2, Born Strong, Old Trails, Quick Hands and Long Rest (plus Wanderlust in one run), the Drake fell at **12.2 h, 12.5 h and 15.1 h**.

- **Speed-up:** about 1–2 hours, or roughly 10%, faster than the first life.
- **Biggest single gain:** charting Greenmeadow takes 0.5 h instead of 1.1 h (Old Trails).
- **What doesn't change:** the Exploration XP and charting clock is about the same each life.

---

## 5. Decisions for you (these set the targets for Part 3)

1. **First life length:** about **14 hours** of play to the first Drake win (15–17 if casual). Keep it, make it shorter, or make it longer?
2. **Rebirth payoff:** life 2 is only about 10% faster, and coins nearly dry up after life 1 (2–6 per life against a 66-coin shop). How much faster should each life be, and roughly how many lives should the whole shop take?
3. **Skill 100 before new areas exist:** about 28 hours per gathering skill on tier 3. Keep it as a long goal until Moonsilver and Emberite arrive, or speed up the top of the curve now?
4. **Attribute 100:** about 20–30 hours of fight-heavy play in one life. Is that right for the five level-100 achievements?
5. **Combat difficulty:** the Drake falls with Iron gear and spells. Should Cinder Caves need Cobalt gear? Is magic (Intelligence) too strong compared with weapons?
6. **Early game:** several falls in the first hour from starting bare-handed. Is that OK, or should the start be gentler, for example a starting dagger?
7. **Gathering's role:** Fishing, Cooking and Mining barely matter for progress. Should better food or ore be needed sooner?

Once you pick targets, Part 3 changes the numbers and runs this report again to show before and after.
