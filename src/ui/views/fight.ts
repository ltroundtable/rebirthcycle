import { sprite } from '../../art/sprites';
import {
  cooldownLeft,
  enemyMasteryBonus,
  enemyMasteryGuard,
  enemyMasteryKey,
  heroStats,
  slottedSpell,
  spellDamage,
  spellHeal,
  spellMana,
  type HeroStats,
} from '../../game/combat';
import { ENEMIES, heroHitChance, REGIONS, type EnemyDef } from '../../game/data/combat';
import { areaForFind, enemyFindKey, exploreArea, regionAreas } from '../../game/data/exploration';
import { areaFindsNeeded, foundCount, isFound } from '../../game/finds';
import { areaLockText, areaUnlocked, bossDue, bossTrack, eliteWaitingOn } from '../../game/explore';
import { SPELL_BY_ID, type SpellDef } from '../../game/data/spells';
import type { GameState } from '../../game/state';
import { ITEMS } from '../../game/data/items';
import { MAX_MASTERY, masteryProgress } from '../../game/mastery';
import type { Summary } from '../../game/summary';
import { heroExtras } from './bank';
import { bar, h, setText } from '../dom';
import { fxLayer, playFightFx } from '../fx';
import { pageIntro } from '../intro';
import { chance, fmt, fmtDuration, fmtSeconds } from '../format';
import { restHpPerSecond } from '../../game/camp';
import type { AppContext, View } from '../types';
import { classLine } from './classes';
import { matchupText, weaknessLine } from './damageTypes';
import { DAMAGE_TYPES } from '../../game/data/damage';
import { suppliesRow } from './supplies';

/** Remembers the open region while the page is rebuilt. */
let selectedRegionId = REGIONS[0].id;
/** Combat log lines survive page rebuilds during a session. */
const logLines: string[] = [];
const LOG_LIMIT = 8;

const r1 = (n: number) => Math.round(n * 10) / 10;
const pct = (n: number) => `${Math.round(n * 1000) / 10}%`;

export function fightView(ctx: AppContext): View {
  const { game } = ctx;

  // ---------- Battle panel ----------
  const heroHp = bar('hp');
  const heroHpText = h('span', { class: 'hp-text' });
  const heroMana = bar('mana');
  const heroManaText = h('span', { class: 'hp-text' });
  // One action bar: weapon attacks and spell casts take turns on it.
  const heroAtk = bar('action', 'atk-bar');
  const heroActionText = h('span', { class: 'hp-text action-text' });
  const enemyArt = h('div', { class: 'battle-art' });
  // The hero on the Fight page (v0.12.0: the hero sprite, not a helmet icon) and the layers fight numbers float from.
  const heroArt = h('div', { class: 'battle-art' }, sprite('hero_walk_a', 48));
  const heroFx = fxLayer();
  const enemyFx = fxLayer();
  const enemyName = h('div', { class: 'battle-name' });
  const enemyHp = bar('enemy');
  const enemyHpText = h('span', { class: 'hp-text' });
  const enemyAtk = bar('action', 'atk-bar');
  const status = h('p', { class: 'battle-status' });
  const retreatBtn = h(
    'button',
    {
      type: 'button',
      class: 'btn danger',
      onClick: () => {
        game.retreat();
        ctx.toast('Your hero retreated to camp.');
      },
    },
    'Retreat',
  );
  const logEl = h('ul', { class: 'combat-log', 'aria-live': 'off' });
  const statsLine = h('p', { class: 'battle-stats' });
  const spellLine = h('p', { class: 'battle-stats' });
  const classEl = h('p', { class: 'battle-stats class-line' });
  const matchEl = h('p', { class: 'battle-stats match-line' });

  // ---------- Food and healing (shared with exploring) ----------
  const supplies = suppliesRow(game);

  function renderLog() {
    logEl.replaceChildren(...logLines.map((line) => h('li', null, line)));
  }
  renderLog();

  const battle = h(
    'div',
    { class: 'battle' },
    h(
      'div',
      { class: 'battle-row' },
      h(
        'div',
        { class: 'battle-side' },
        h('div', { class: 'fx-anchor' }, heroArt, heroFx),
        h('div', { class: 'battle-name' }, 'Your hero'),
        heroHp.el,
        heroHpText,
        heroMana.el,
        heroManaText,
        heroAtk.el,
        heroActionText,
      ),
      h('div', { class: 'battle-vs' }, 'vs'),
      h('div', { class: 'battle-side' }, h('div', { class: 'fx-anchor' }, enemyArt, enemyFx), enemyName, enemyHp.el, enemyHpText, enemyAtk.el),
    ),
    status,
    statsLine,
    spellLine,
    matchEl,
    classEl,
    supplies.el,
    h('div', { class: 'btn-row' }, retreatBtn),
    logEl,
  );

  // ---------- Areas and enemies ----------
  const tabs = h('div', { class: 'tier-tabs' });
  const grid = h('div', { class: 'region-enemies' });
  let cards: { enemy: EnemyDef; update: () => void }[] = [];

  function renderTabs() {
    tabs.replaceChildren(
      ...REGIONS.map((region) =>
        h(
          'button',
          {
            type: 'button',
            class: `tier-tab${region.id === selectedRegionId ? ' active' : ''}`,
            onClick: () => {
              selectedRegionId = region.id;
              renderTabs();
              renderCards();
            },
          },
          region.name,
          h('span', { class: 'tier-tab-level' }, `${region.gearHint} gear`),
        ),
      ),
    );
  }

  function makeCard(enemy: EnemyDef) {
    const key = enemyFindKey(enemy.id);
    const area = exploreArea(enemy.areaId) ?? areaForFind(key);
    const killsText = h('div', { class: 'card-meta' });
    const masteryText = h('span', { class: 'card-mastery-text' });
    const masteryBar = bar('mastery');
    const lockText = h('div', { class: 'card-meta lock' });
    const coinText = enemy.boss ? h('div', { class: 'boss-coin' }) : null;
    const drops = h(
      'div',
      { class: 'drop-row' },
      ...enemy.drops.map((d) =>
        d.itemId === 'gem'
          ? sprite('gem_quartz', 18, 'drop-icon')
          : sprite(ITEMS[d.itemId]?.sprite ?? 'gem_quartz', 18, 'drop-icon'),
      ),
      ...(enemy.unique ? [sprite(ITEMS[enemy.unique.itemId]?.sprite ?? 'gem_quartz', 18, 'drop-icon unique-drop')] : []),
    );
    const uniqueText = enemy.unique
      ? h('div', { class: 'card-meta unique-line' }, `${chance(enemy.unique.chance)} of wins: ${ITEMS[enemy.unique.itemId]?.name ?? 'its own gear'}`)
      : null;
    // Bosses are only fought while exploring, so their card is information only.
    const card = h(
      enemy.boss ? 'div' : 'button',
      {
        type: enemy.boss ? undefined : 'button',
        class: `card enemy-card${enemy.boss ? ' boss explore-only' : ''}${enemy.elite ? ' elite' : ''}`,
        'aria-label': enemy.boss ? undefined : `Fight ${enemy.name}`,
        onClick: () => {
          if (enemy.boss) return;
          const c = game.state.combat;
          if (c?.enemyId === enemy.id) {
            game.retreat();
            ctx.toast('Your hero retreated to camp.');
            return;
          }
          const error = game.startFight(enemy.id);
          if (error) ctx.toast(error, 'warn');
        },
      },
      h('div', { class: 'card-art' }, sprite(enemy.sprite, 64)),
      h('div', { class: 'card-title' }, enemy.boss ? `${enemy.name} (Boss)` : enemy.elite ? `${enemy.name} (Elite)` : enemy.name),
      h('div', { class: 'card-meta' }, `Level ${enemy.level} · ${fmt(enemy.maxHp)} HP`),
      h(
        'div',
        { class: `card-meta${enemy.attackType === 'magic' ? ' magic-attack' : ''}` },
        `Hits ${enemy.damage} ${DAMAGE_TYPES[enemy.hits].name.toLowerCase()}${enemy.attackType === 'magic' ? ' magic' : ''} every ${fmtSeconds(enemy.attackMs)}`,
      ),
      h('div', { class: 'card-meta' }, `${enemy.armor} armor · ${enemy.magicResist} magic resist`),
      weaknessLine(enemy),
      drops,
      uniqueText,
      lockText,
      coinText,
      killsText,
      h('div', { class: 'card-mastery' }, masteryText, masteryBar.el),
    );

    function update() {
      const s = game.state;
      if (enemy.boss) {
        if (area && !areaUnlocked(s, area)) setText(lockText, `Only found while exploring ${area.name}. ${areaLockText(s, area)} to open it.`);
        else if (area) {
          const t = bossTrack(s, area.id);
          setText(lockText, `Only found while exploring ${area.name}: ${bossDue(s, area) ? 'it can come around any time now' : `comes around after ${t.need - t.kills} more kills there`}`);
        }
      } else {
        const unlocked = isFound(s, key);
        card.classList.toggle('locked', !unlocked);
        const waiting = enemy.elite && area ? eliteWaitingOn(s, area) : null;
        setText(
          lockText,
          unlocked
            ? ''
            : waiting
              ? `Roams ${area?.name ?? 'its area'} ${waiting}`
              : `${enemy.elite ? 'Beaten' : 'Found'} ${foundCount(s, key)} / ${area ? areaFindsNeeded(s, area) : '?'} while exploring ${area?.name ?? ''}`,
        );
      }
      if (coinText) {
        setText(coinText, s.stats.bossCoinsClaimed.includes(enemy.id) ? 'Lucky Coin claimed' : 'First win ever: a guaranteed Lucky Coin');
      }
      setText(killsText, `Defeated ${fmt(s.stats.kills[enemy.id] ?? 0)}`);
      const m = masteryProgress(s.mastery[enemyMasteryKey(enemy.id)] ?? 0);
      masteryBar.set(m.fraction);
      setText(masteryText, `Mastery ${m.level} / ${MAX_MASTERY} · +${pct(enemyMasteryBonus(s, enemy.id))} damage, −${pct(enemyMasteryGuard(s, enemy.id))} damage taken`);
      card.classList.toggle('active', s.combat?.enemyId === enemy.id);
    }
    return { enemy, card, update };
  }

  // v0.23.0: the region's four areas, each with its enemies and its elite (or, in the boss area, its boss).
  function renderCards() {
    cards = [];
    const sections = regionAreas(selectedRegionId).map((area) => {
      const ids = [...area.enemyIds, ...(area.eliteId ? [area.eliteId] : []), ...(area.bossId ? [area.bossId] : [])];
      const made = ids.flatMap((id) => (ENEMIES[id] ? [makeCard(ENEMIES[id])] : []));
      cards.push(...made);
      return h(
        'section',
        { class: 'area-enemies' },
        h(
          'h3',
          { class: 'area-enemies-title' },
          sprite(area.art, 18),
          area.name,
          area.kind === 'boss' ? h('span', { class: 'tier-tab-level' }, 'Boss area') : null,
          // v0.26.0: fight every unlocked enemy of the area, a random one each time.
          h(
            'button',
            {
              type: 'button',
              class: `btn small area-fight-btn${game.state.combat?.areaId === area.id ? ' primary' : ''}`,
              title: 'Each new foe is one of this area\'s unlocked enemies, at random (not its elite).',
              onClick: () => {
                if (game.state.combat?.areaId === area.id) {
                  game.retreat();
                  renderCards();
                  return;
                }
                const error = game.startAreaFight(area.id);
                if (error) ctx.toast(error, 'warn');
                renderCards();
              },
            },
            game.state.combat?.areaId === area.id ? 'Fighting the whole area' : 'Fight the whole area',
          ),
        ),
        h('div', { class: 'card-grid enemy-grid' }, ...made.map((c) => c.card)),
      );
    });
    grid.replaceChildren(...sections);
    for (const c of cards) c.update();
  }

  // ---------- Per-frame update ----------
  let shownEnemy: string | null = null;
  function update() {
    const s = game.state;
    const hero = heroStats(s);
    const c = s.combat;
    const enemy = c ? ENEMIES[c.enemyId] : null;

    heroHp.set(s.hero.hp / hero.maxHp);
    setText(heroHpText, `${r1(s.hero.hp)} / ${hero.maxHp} HP`);
    const act = c?.heroAction ?? null;
    const casting = act?.kind === 'spell' ? SPELL_BY_ID[act.spellId ?? ''] : undefined;
    heroAtk.set(act ? act.progressMs / act.durationMs : 0);
    heroAtk.el.classList.toggle('spell-bar', !!casting);
    setText(heroActionText, !c ? '' : casting ? `Casting ${casting.name}` : act ? `Attacking with ${hero.weaponName}` : 'Waiting');
    heroMana.set(hero.maxMana ? s.hero.mana / hero.maxMana : 0);
    setText(heroManaText, `${Math.floor(s.hero.mana)} / ${hero.maxMana} mana`);

    const enemyKey = enemy ? enemy.id : '';
    if (enemyKey !== shownEnemy) {
      shownEnemy = enemyKey;
      enemyArt.replaceChildren(enemy ? sprite(enemy.sprite, 48) : h('div', { class: 'battle-empty' }, '?'));
      setText(enemyName, enemy ? enemy.name : 'No enemy');
    }
    // A defeated enemy fades until the next one arrives.
    enemyArt.classList.toggle('defeated', !!(c && enemy && c.respawnMs));
    if (c && enemy) {
      enemyHp.set(c.enemyHp / enemy.maxHp);
      setText(enemyHpText, c.respawnMs ? 'Defeated!' : `${r1(c.enemyHp)} / ${fmt(enemy.maxHp)} HP${c.enemyTimerMs < 0 ? ' · closing in' : ''}${c.poison ? ' · poisoned' : ''}`);
      enemyAtk.set(c.respawnMs ? 0 : c.enemyTimerMs / enemy.attackMs);
      setText(
        status,
        c.respawnMs
          ? `Next ${enemy.name} in ${fmtSeconds(Math.ceil(c.respawnMs / 100) * 100)}…`
          : `Your hit chance: ${pct(heroHitChance(hero.dex, enemy.level, hero.accuracy))}`,
      );
    } else {
      enemyHp.set(0);
      setText(enemyHpText, '');
      enemyAtk.set(0);
      setText(
        status,
        s.explore
          ? 'Your hero is exploring. Fights met while exploring show on the Explore page.'
          : s.hero.hp < hero.maxHp
            ? `At camp · full HP in ${fmtDuration(((hero.maxHp - s.hero.hp) / restHpPerSecond(hero)) * 1000)}. A better Shelter (Construction) speeds this up.`
            : 'Pick an enemy below to start fighting.',
      );
    }
    retreatBtn.hidden = !c;
    supplies.update();
    // Poison on the enemy (Milestone 9).
    enemyHp.el.classList.toggle('poisoned', !!c?.poison);
    setText(
      statsLine,
      `${hero.weaponName}: ${r1(hero.damage)} ${hero.magicWeapon ? 'magic ' : ''}damage every ${fmtSeconds(Math.round(hero.intervalMs))}${hero.offhandDamage ? ` + ${r1(hero.offhandDamage)} off-hand` : ''} · Armor ${r1(hero.armor)} (−${pct(hero.damageReduction)} physical) · Magic resist ${r1(hero.magicResist)} (−${pct(hero.magicReduction)} magic)${hero.blockChance ? ` · Block ${pct(hero.blockChance)}` : ''}${hero.dodge ? ` · Dodge ${pct(hero.dodge)}` : ''} · Crit ${pct(hero.critChance)} (×${r1(hero.critMultiplier)})${heroExtras(hero).map((t) => ` · ${t.charAt(0).toUpperCase()}${t.slice(1)}`).join('')}`,
    );
    setText(spellLine, spellSummary(s, hero));
    setText(classEl, classLine(s));
    setText(matchEl, matchupText(s, hero, c && enemy ? enemy : null));
    for (const card of cards) card.update();
  }

  renderTabs();
  renderCards();
  update();

  return {
    el: h(
      'section',
      { class: 'page' },
      h('h1', { class: 'page-title' }, 'Fight'),
      pageIntro(
        'fight',
        'Pick an enemy you have found while exploring, and your hero fights it again and again.',
        'Enemies unlock here once you have found them enough times while exploring; bosses are only found while exploring. Your hero has one action bar: each turn it casts a spell you picked in the Hero tab\'s Spellbook (when one is ready) or attacks with the weapon. Food is eaten instantly when HP falls below "Eat below". If your hero falls, they retreat to camp and lose nothing. Damage you deal trains your weapon\'s attributes (spells train Intelligence), damage you take trains Constitution, dodges and critical hits train Dexterity, and healing spells train Wisdom. Each enemy has its own mastery: per level, +1% damage against it and 0.5% less damage from it. Every hit has a damage type: slashing, piercing or bludgeoning for weapons, and an element for magic. An enemy takes 25% more from types it\'s weak to and 25% less from types it resists. Wands and staves hit with the element of your attack spell.',
      ),
      battle,
      tabs,
      grid,
    ),
    update,
    onSummary(summary: Summary) {
      if (!game.state.explore) {
        playFightFx(summary.fightFx, { layer: heroFx, art: heroArt, side: 'left' }, { layer: enemyFx, art: enemyArt, side: 'right' });
      }
      if (summary.combatLog.length) {
        logLines.push(...summary.combatLog);
        while (logLines.length > LOG_LIMIT) logLines.shift();
        renderLog();
      }
      if (Object.keys(summary.consumed).length || Object.keys(summary.items).length) supplies.refresh();
      if (Object.keys(summary.finds).length) for (const c of cards) c.update();
    },
  };
}

const r2 = (n: number) => Math.round(n * 100) / 100;

/** "ready", or the cooldown left in the current fight. */
function readyText(s: GameState, spell: SpellDef): string {
  const left = cooldownLeft(s, spell.id);
  return left > 0 ? `${(Math.ceil(left / 100) / 10).toFixed(1)}s cooldown` : 'ready';
}

/** One line about the slotted spells, their cooldowns and mana, under the weapon stats. */
function spellSummary(s: GameState, hero: HeroStats): string {
  const attack = slottedSpell(s, 'attack');
  const support = slottedSpell(s, 'support');
  return [
    attack
      ? `${attack.name}: ${r1(spellDamage(s, hero, attack))} ${attack.element ? DAMAGE_TYPES[attack.element].name.toLowerCase() : 'magic'} damage, ${readyText(s, attack)} (${r2(spellMana(hero, attack))} mana)`
      : 'No attack spell',
    support
      ? `${support.name}: heals ${r1(spellHeal(s, hero, support))}${support.overMs ? ` over ${fmtSeconds(support.overMs)}` : ''}, ${readyText(s, support)} (${r2(spellMana(hero, support))} mana)`
      : 'No support spell',
    `HP +${r2(hero.maxHp * hero.hpRegen)}/s`,
    `Mana +${r2(hero.manaRegen)}/s`,
  ].join(' · ');
}
