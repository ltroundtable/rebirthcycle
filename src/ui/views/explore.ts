import type { SpriteId } from '../../art/spriteData';
import { sprite } from '../../art/sprites';
import { heroStats } from '../../game/combat';
import { ENEMIES, heroHitChance, REGIONS } from '../../game/data/combat';
import {
  BOSS_CHANCE,
  BOSS_RESET_MS,
  ELITE_SHARE,
  ELITE_WINS_FOR_BOSS_AREA,
  enemyFindKey,
  EXPLORE_AREAS,
  exploreArea,
  regionAreas,
  SHRINE_XP_BONUS,
  type ExploreAreaDef,
} from '../../game/data/exploration';
import { findNode } from '../../game/data/gathering';
import { SKILLS } from '../../game/data/skills';
import { SPELL_BY_ID } from '../../game/data/spells';
import {
  areaLockText,
  areaMasteryKey,
  areaUnlocked,
  bossDue,
  bossTrack,
  eliteAppears,
  eliteWaitingOn,
  eliteWins,
  explorationLevel,
  aOrAn,
  spotName,
  walkMs,
} from '../../game/explore';
import { areaFindsNeeded, findsNeededFor, foundCount, isFound } from '../../game/finds';
import { MAX_MASTERY, masteryKey, masteryProgress, masterySpeedMultiplier, masteryXpForLevel } from '../../game/mastery';
import type { Summary } from '../../game/summary';
import { levelForXp, levelProgress, MAX_LEVEL } from '../../game/xp';
import { autoExploreWaiting, hasAutoExplore, restHpPerSecond } from '../../game/camp';
import { bar, h, setText } from '../dom';
import { fxLayer, playFightFx } from '../fx';
import { pageIntro } from '../intro';
import { chance, fmt, fmtCountdown, fmtDuration, fmtSeconds } from '../format';
import type { AppContext, View } from '../types';
import { campScene as makeCampScene, sceneryLayer } from './campScene';
import { classLine } from './classes';
import { matchupText } from './damageTypes';
import { DAMAGE_TYPES } from '../../game/data/damage';
import { skillHeader } from './skillHeader';
import { suppliesRow } from './supplies';
import { selectTown } from './towns';
import { TOWNS } from '../../game/data/towns';
import { townOpen } from '../../game/town';

/** Remembers the open area while the page is rebuilt. */
let selectedAreaId = EXPLORE_AREAS[0].id;
/** The latest fight lines survive page rebuilds (and fill even while another page is open). The trip log is saved (state.tripLog). */
const fightLines: string[] = [];
const FIGHT_LINES_SHOWN = 4;

/** Keeps the exploring fight lines up to date. The app calls this for every summary, on any page. */
export function recordExploreSummary(summary: Summary): void {
  if (summary.exploreFightLog.length) {
    fightLines.push(...summary.exploreFightLog);
    while (fightLines.length > FIGHT_LINES_SHOWN) fightLines.shift();
  }
}

/** A new life starts with no fight lines (its trip log starts empty in the save). */
export function clearExploreJournal(): void {
  fightLines.length = 0;
}

/** " · weak to slashing, fire · resists water" for a row about an enemy. */
const weakText = (enemy: { weak: string[]; resists: string[] }) => {
  const names = (list: string[]) => list.map((t) => DAMAGE_TYPES[t as keyof typeof DAMAGE_TYPES].name.toLowerCase()).join(', ');
  return `${enemy.weak.length ? ` · weak to ${names(enemy.weak)}` : ''}${enemy.resists.length ? ` · resists ${names(enemy.resists)}` : ''}`;
};

const r1 = (n: number) => Math.round(n * 10) / 10;
const pct = (n: number) => `${Math.round(n * 1000) / 10}%`;

/** The Explore page: walk through an area, meet what turns up, and unlock spots and enemies for idle play. */
export function exploreView(ctx: AppContext): View {
  const { game } = ctx;
  const header = skillHeader(game, 'exploration');

  // ---------- The scene: the hero walking through the area ----------
  const scene = h('div', { class: 'explore-scene' });
  const heroEl = h(
    'div',
    { class: 'scene-hero', 'aria-hidden': 'true' },
    sprite('hero_walk_a', 48, 'frame-a'),
    sprite('hero_walk_b', 48, 'frame-b'),
  );
  const encounterEl = h('div', { class: 'scene-encounter', 'aria-hidden': 'true' });
  // Fight numbers float over the hero and the enemy in the scene.
  const heroFx = fxLayer('scene-fx scene-fx-hero');
  const foeFx = fxLayer('scene-fx scene-fx-foe');
  let sceneAreaId = '';
  function renderScene(area: ExploreAreaDef) {
    if (sceneAreaId === area.id) return;
    sceneAreaId = area.id;
    scene.className = `explore-scene scene-${area.id}`;
    scene.replaceChildren(sceneryLayer(area), heroEl, encounterEl, heroFx, foeFx);
  }

  // ---------- The trip: status, hero and what was met ----------
  const status = h('p', { class: 'explore-status' });
  const phaseBar = bar('action');
  const heroHp = bar('hp');
  const heroHpText = h('span', { class: 'hp-text' });
  const heroMana = bar('mana');
  const heroManaText = h('span', { class: 'hp-text' });
  const heroAtk = bar('action', 'atk-bar');
  const heroActionText = h('span', { class: 'hp-text action-text' });
  const foeArt = h('div', { class: 'battle-art' });
  const foeName = h('div', { class: 'battle-name' });
  const foeHp = bar('enemy');
  const foeHpText = h('span', { class: 'hp-text' });
  const foeAtk = bar('action', 'atk-bar');
  // While gathering, the foe side shows the spot's skill and mastery instead.
  const spotXp = bar('xp');
  const spotXpText = h('span', { class: 'hp-text' });
  const spotMastery = bar('mastery');
  const spotMasteryText = h('span', { class: 'hp-text' });
  const foeBars = [foeHp.el, foeHpText, foeAtk.el];
  const spotBars = [spotXp.el, spotXpText, spotMastery.el, spotMasteryText];
  const shrineLine = h('p', { class: 'battle-stats shrine-line' });
  const classEl = h('p', { class: 'battle-stats class-line' });
  const matchEl = h('p', { class: 'battle-stats match-line' });
  const supplies = suppliesRow(game);
  const fightLog = h('ul', { class: 'combat-log explore-fight-log', 'aria-live': 'off' });

  const trip = h(
    'div',
    { class: 'battle explore-trip' },
    scene,
    status,
    phaseBar.el,
    h(
      'div',
      { class: 'battle-row' },
      h(
        'div',
        { class: 'battle-side' },
        h('div', { class: 'battle-name' }, 'Your hero'),
        heroHp.el,
        heroHpText,
        heroMana.el,
        heroManaText,
        heroAtk.el,
        heroActionText,
      ),
      h('div', { class: 'battle-vs' }, 'vs'),
      h('div', { class: 'battle-side' }, foeArt, foeName, ...foeBars, ...spotBars),
    ),
    shrineLine,
    matchEl,
    classEl,
    supplies.el,
    fightLog,
  );

  function renderFightLog() {
    fightLog.replaceChildren(...fightLines.map((line) => h('li', null, line)));
  }

  // ---------- Camp: shown whenever the hero isn't exploring ----------
  const campScene = makeCampScene();
  const campStatus = h('p', { class: 'explore-status' });
  const campHp = bar('hp');
  const campHpText = h('span', { class: 'hp-text' });
  const camp = h(
    'div',
    { class: 'battle explore-camp' },
    campScene.el,
    campStatus,
    h('div', { class: 'camp-hp' }, campHp.el, campHpText),
  );
  function updateCamp() {
    const s = game.state;
    const returnArea = s.autoExplore.returnTo ? exploreArea(s.autoExplore.returnTo) : undefined;
    campScene.render(s, autoExploreWaiting(s) && returnArea ? returnArea : (exploreArea(selectedAreaId) ?? EXPLORE_AREAS[0]));
    const hero = heroStats(s);
    const full = hero.maxHp;
    const healing = s.hero.hp < full - 0.01 && !s.combat;
    const fullIn = fmtDuration(((full - s.hero.hp) / restHpPerSecond(hero)) * 1000);
    const busy = s.action || s.combat ? game.activityLabel() : null;
    let text: string;
    if (autoExploreWaiting(s) && returnArea) text = `Resting at camp, then back to ${returnArea.name} (Auto-explore) · full HP in ${fullIn}`;
    else if (busy) text = `Your hero is busy: ${busy}. Pick an area and press Explore to set out.`;
    else if (healing) text = `Resting at camp · full HP in ${fullIn}`;
    else text = 'At camp. Pick an area and press Explore.';
    setText(campStatus, text);
    campHp.set(s.hero.hp / full);
    setText(campHpText, `${r1(s.hero.hp)} / ${full} HP`);
  }

  // ---------- Areas ----------
  const tabs = h('div', { class: 'region-picker' });
  const areaPanel = h('div', { class: 'area-panel' });
  let areaUpdate: () => void = () => {};

  // v0.23.0: region tabs, and the region's four areas under them.
  function renderTabs() {
    const regionId = exploreArea(selectedAreaId)?.regionId ?? REGIONS[0].id;
    const regionRow = h(
      'div',
      { class: 'tier-tabs region-tabs' },
      ...REGIONS.map((region) => {
        const areas = regionAreas(region.id);
        const open = areas.some((a) => areaUnlocked(game.state, a));
        return h(
          'button',
          {
            type: 'button',
            class: `tier-tab${region.id === regionId ? ' active' : ''}${open ? '' : ' locked'}`,
            onClick: () => {
              if (region.id === regionId) return;
              // Open the furthest area the hero can explore there (or the first).
              selectedAreaId = (areas.filter((a) => areaUnlocked(game.state, a)).pop() ?? areas[0]).id;
              renderTabs();
              renderArea();
            },
          },
          region.name,
          h('span', { class: 'tier-tab-level' }, open ? `${region.gearHint} gear` : `Level ${areas[0].unlockLevel}`),
        );
      }),
    );
    const areaRow = h(
      'div',
      { class: 'tier-tabs area-tabs' },
      ...regionAreas(regionId).map((area) => {
        const open = areaUnlocked(game.state, area);
        return h(
          'button',
          {
            type: 'button',
            class: `tier-tab${area.id === selectedAreaId ? ' active' : ''}${open ? '' : ' locked'}${area.kind === 'boss' ? ' boss-area' : ''}`,
            onClick: () => {
              selectedAreaId = area.id;
              renderTabs();
              renderArea();
            },
          },
          sprite(area.art, 18),
          area.name,
          h('span', { class: 'tier-tab-level' }, area.kind === 'boss' ? (open ? 'Boss area' : 'Beat the elites') : open ? `Level ${area.unlockLevel}+` : `Level ${area.unlockLevel}`),
        );
      }),
    );
    tabs.replaceChildren(regionRow, areaRow);
  }

  /** One row in the area's list of finds. */
  function findRow(opts: { art: SpriteId; name: string; sub: string; key: string; boss: boolean }) {
    const count = h('span', { class: 'find-count' });
    const subEl = h('div', { class: 'find-sub' }, opts.sub);
    const progress = bar('xp');
    const row = h(
      'div',
      { class: `find-row${opts.boss ? ' boss' : ''}` },
      sprite(opts.art, 32),
      h(
        'div',
        { class: 'find-main' },
        h('div', { class: 'find-top' }, h('span', { class: 'find-name' }, opts.name), count),
        opts.boss ? null : progress.el,
        subEl,
      ),
    );
    return { row, count, subEl, progress };
  }

  function renderArea() {
    const area = exploreArea(selectedAreaId) ?? EXPLORE_AREAS[0];
    const open = areaUnlocked(game.state, area);
    const masteryText = h('span', { class: 'card-mastery-text' });
    const masteryBar = bar('mastery');
    const info = h('p', { class: 'battle-stats' });
    const goBtn = h('button', { type: 'button', class: 'btn primary explore-go' });
    goBtn.addEventListener('click', () => {
      if (game.state.explore?.areaId === area.id) {
        game.stopExplore();
        ctx.toast('Your hero headed back to camp.');
        return;
      }
      const error = game.startExplore(area.id);
      if (error) ctx.toast(error, 'warn');
    });

    const rows: { update: () => void; row: HTMLElement }[] = [];
    for (const spot of area.spots) {
      const node = findNode(spot.skill, spot.nodeId);
      if (!node) continue;
      // Stone and sand spots count toward the idle Stone vein or Sand Pit (v0.25.0).
      const key = spot.findKey;
      const idle = node.exploreOnly ? findNode(spot.skill, node.exploreOnly.unlocks) : node;
      const skill = SKILLS[spot.skill];
      const r = findRow({ art: node.sprite, name: spotName(spot.skill, node.name), sub: '', key, boss: false });
      rows.push({
        row: r.row,
        update() {
          const s = game.state;
          const n = foundCount(s, key);
          const unlocked = isFound(s, key);
          const need = findsNeededFor(s, key) ?? areaFindsNeeded(s, area);
          const level = levelForXp(s.skills[spot.skill].xp);
          setText(r.count, unlocked ? 'Unlocked' : `${n} / ${need}`);
          r.row.classList.toggle('unlocked', unlocked);
          r.progress.set(n / need);
          const idleName = idle && idle !== node ? `the ${idle.name}${idle.name === 'Stone' ? ' vein' : ''}` : null;
          setText(
            r.subEl,
            `${skill.name}${idleName && !unlocked ? ` · unlocks ${idleName}` : ''}${level < node.level ? ` · needs level ${node.level} to ${node.mark ? 'rob them' : 'work it'}` : ''}${unlocked ? (idleName ? ` · ${idleName} is on the ${skill.name} page` : ` · on the ${skill.name} page`) : ''}`,
          );
        },
      });
    }
    for (const id of area.enemyIds) {
      const enemy = ENEMIES[id];
      if (!enemy) continue;
      const key = enemyFindKey(id);
      const r = findRow({ art: enemy.sprite, name: enemy.name, sub: '', key, boss: false });
      rows.push({
        row: r.row,
        update() {
          const s = game.state;
          const n = foundCount(s, key);
          const unlocked = isFound(s, key);
          setText(r.count, unlocked ? 'Unlocked' : `${n} / ${areaFindsNeeded(s, area)}`);
          r.row.classList.toggle('unlocked', unlocked);
          r.progress.set(n / areaFindsNeeded(s, area));
          setText(
            r.subEl,
            `Level ${enemy.level}${enemy.attackType === 'magic' ? ' · magic attacks' : ''}${weakText(enemy)} · defeated ${fmt(s.stats.kills[id] ?? 0)}${unlocked ? ' · on the Fight page' : ''}`,
          );
        },
      });
    }
    // The area's elite (v0.23.0): it roams once the area is charted, and its finds are wins.
    const elite = area.eliteId ? ENEMIES[area.eliteId] : undefined;
    if (elite) {
      const key = enemyFindKey(elite.id);
      const r = findRow({ art: elite.sprite, name: `${elite.name} (Elite)`, sub: '', key, boss: false });
      r.row.classList.add('elite');
      rows.push({
        row: r.row,
        update() {
          const s = game.state;
          const wins = eliteWins(s, elite.id);
          const unlocked = isFound(s, key);
          const waiting = eliteWaitingOn(s, area);
          setText(r.count, unlocked ? 'Unlocked' : `Beaten ${wins} / ${areaFindsNeeded(s, area)}`);
          r.row.classList.toggle('unlocked', unlocked);
          r.row.classList.toggle('not-yet', !eliteAppears(s, area));
          r.progress.set(wins / areaFindsNeeded(s, area));
          const toBoss = wins < ELITE_WINS_FOR_BOSS_AREA ? ` · ${ELITE_WINS_FOR_BOSS_AREA - wins} more ${ELITE_WINS_FOR_BOSS_AREA - wins === 1 ? 'win' : 'wins'} toward the boss area` : '';
          setText(
            r.subEl,
            waiting
              ? `Level ${elite.level} · roams ${waiting}`
              : `Level ${elite.level}${elite.attackType === 'magic' ? ' · magic attacks' : ''}${weakText(elite)} · ${chance(ELITE_SHARE)} of enemies here${toBoss}${unlocked ? ' · on the Fight page' : ''}`,
          );
        },
      });
    }
    // The region's boss (v0.23.0): it comes around after enough kills in its boss area, 10 more after each win.
    const boss = area.bossId ? ENEMIES[area.bossId] : undefined;
    if (boss) {
      const key = enemyFindKey(boss.id);
      const r = findRow({ art: boss.sprite, name: `${boss.name} (Boss)`, sub: '', key, boss: true });
      rows.push({
        row: r.row,
        update() {
          const s = game.state;
          const t = bossTrack(s, area.id);
          const due = bossDue(s, area);
          setText(r.count, due ? 'Coming!' : `${t.kills} / ${t.need} kills`);
          const coin = s.stats.bossCoinsClaimed.includes(boss.id) ? 'Lucky Coin claimed' : 'first win ever: a Lucky Coin';
          const away = s.explore?.areaId !== area.id && s.bossAreas[area.id] ? ` · resets in ${fmtCountdown(BOSS_RESET_MS - t.awayMs)} away` : '';
          setText(
            r.subEl,
            due
              ? `Level ${boss.level} · each enemy here has a ${Math.round(BOSS_CHANCE * 100)}% chance to be the boss · defeated ${fmt(s.stats.kills[boss.id] ?? 0)} · ${coin}${away}`
              : `Level ${boss.level} · comes around after ${t.need} kills here (${t.need - t.kills} to go) · defeated ${fmt(s.stats.kills[boss.id] ?? 0)} · ${coin}${away}`,
          );
        },
      });
    }

    // Wanderlust's Auto-explore switch.
    let autoRow: HTMLElement | null = null;
    if (hasAutoExplore(game.state)) {
      const input = h('input', { type: 'checkbox', class: 'switch-input', role: 'switch' }) as HTMLInputElement;
      input.checked = game.state.autoExplore.on;
      input.addEventListener('change', () => game.setAutoExplore(input.checked));
      autoRow = h(
        'label',
        { class: 'switch-row auto-explore-row' },
        h(
          'span',
          { class: 'switch-text' },
          h('span', { class: 'switch-name' }, 'Auto-explore'),
          h('span', { class: 'switch-example' }, 'After a fall, your hero rests until healed, then heads back out to the same area (Wanderlust).'),
        ),
        input,
        h('span', { class: 'switch-track', 'aria-hidden': 'true' }),
      );
    }

    // The area's town, once the hero has reached it (v0.20.0).
    const town = TOWNS.find((t) => t.areaId === area.regionId);
    const townRow = town
      ? h(
          'div',
          { class: 'grow-note town-note' },
          sprite(town.art, 24),
          h('span', null, townOpen(game.state, town) ? `${town.name}, ${town.what}, is nearby: buy tools, seeds and gems, or rob someone.` : `You reach ${town.name}, ${town.what}, at Exploration ${town.unlockLevel}.`),
          townOpen(game.state, town)
            ? h(
                'button',
                {
                  type: 'button',
                  class: 'btn small',
                  onClick: () => {
                    selectTown(town.id);
                    ctx.navigate('towns');
                  },
                },
                `Visit ${town.name}`,
              )
            : null,
        )
      : null;

    areaPanel.replaceChildren(
      info,
      h('div', { class: 'card-mastery area-mastery' }, masteryText, masteryBar.el),
      goBtn,
      autoRow ?? '',
      townRow ?? '',
      h('h2', { class: 'section-title' }, `Found in ${area.name}`),
      h(
        'p',
        { class: 'hint' },
        area.kind === 'boss'
          ? `${area.blurb} Find a spot or enemy ${areaFindsNeeded(game.state, area)} times to unlock it on the Skills or Fight page. The boss is only found here, while exploring: it comes around after ${bossTrack(game.state, area.id).need} kills here, 10 more after each win, and the count starts over after 30 minutes away.`
          : `${area.blurb} Find a spot or enemy ${areaFindsNeeded(game.state, area)} times to unlock it on the Skills or Fight page. Beat the elite ${areaFindsNeeded(game.state, area)} times to fight it there too.`,
      ),
      h('div', { class: 'find-list' }, ...rows.map((r) => r.row)),
    );

    areaUpdate = () => {
      const s = game.state;
      const m = masteryProgress(s.mastery[areaMasteryKey(area.id)] ?? 0);
      masteryBar.set(m.fraction);
      setText(
        masteryText,
        `Area mastery ${m.level} / ${MAX_MASTERY} · walking ${pct(1 - masterySpeedMultiplier(m.level))} faster`,
      );
      setText(
        info,
        open
          ? `${area.name}: ${ENEMIES[area.enemyIds[0]] ? `enemies level ${ENEMIES[area.enemyIds[0]].level}–${ENEMIES[area.enemyIds[area.enemyIds.length - 1]]?.level}` : ''} · ${area.xpPerEncounter} Exploration XP per encounter, plus more for what you find · ${fmtSeconds(walkMs(s, area))} between encounters`
          : area.kind === 'boss'
            ? `${areaLockText(s, area)} to open ${area.name}.`
            : `Reach Exploration level ${area.unlockLevel} to explore ${area.name}. You are level ${explorationLevel(s)}.`,
      );
      const here = s.explore?.areaId === area.id;
      setText(goBtn, here ? 'Stop exploring' : open ? `Explore ${area.name}` : area.kind === 'boss' ? 'Beat the elites first' : `Needs Exploration ${area.unlockLevel}`);
      goBtn.classList.toggle('danger', here);
      goBtn.classList.toggle('primary', !here);
      goBtn.toggleAttribute('disabled', !open && !here);
      for (const r of rows) r.update();
    };
    areaUpdate();
  }

  // ---------- Journal ----------
  const journalEl = h('ul', { class: 'combat-log explore-journal', 'aria-live': 'off' });
  function renderJournal() {
    journalEl.replaceChildren(
      ...(game.state.tripLog.length
        ? [...game.state.tripLog].reverse().map((line) => h('li', null, line))
        : [h('li', null, game.state.explore ? 'Nothing yet. Your hero is on the way.' : 'Nothing yet. Pick an area and press Explore.')]),
    );
  }

  // A short-lived picture over the path for instant events (cache, trap, shrine).
  let flash: { sprite: SpriteId; until: number } | null = null;
  let shownEncounter = '';

  // ---------- Per-frame update ----------
  function update(now: number) {
    header.update();
    supplies.update();
    const s = game.state;
    const ex = s.explore;
    const area = ex ? exploreArea(ex.areaId) : undefined;
    trip.hidden = !ex;
    camp.hidden = !!ex;
    if (!ex) updateCamp();
    if (ex && area) {
      renderScene(area);
      const c = ex.battle;
      const hero = heroStats(s);
      const enemy = ex.phase === 'fight' ? ENEMIES[c.enemyId] : undefined;
      const node = ex.phase === 'gather' && ex.spot ? findNode(ex.spot.skill, ex.spot.nodeId) : undefined;
      scene.classList.toggle('walking', ex.phase === 'walk');

      // What's on the path ahead.
      if (flash && now > flash.until) flash = null;
      const art: SpriteId | null = enemy ? enemy.sprite : node ? node.sprite : flash ? flash.sprite : null;
      const encounterKey = art ? `${ex.phase}:${art}` : '';
      if (encounterKey !== shownEncounter) {
        shownEncounter = encounterKey;
        encounterEl.replaceChildren(art ? sprite(art, 48) : '');
        encounterEl.classList.toggle('shown', !!art);
      }

      if (enemy) {
        setText(status, `Fighting ${enemy.name} · your hit chance ${pct(heroHitChance(hero.dex, enemy.level, hero.accuracy))}`);
        phaseBar.set(0);
      } else if (node && ex.spot) {
        setText(
          status,
          `${SKILLS[ex.spot.skill].verb} ${ex.spot.rich ? `a rich ${spotName(ex.spot.skill, node.name)}` : aOrAn(spotName(ex.spot.skill, node.name))}` +
            `${ex.spot.rich ? (node.mark ? ' (3× gold and XP)' : ' (3× materials and XP)') : ''}… ${fmtCountdown(c.respawnMs)}`,
        );
        phaseBar.set(ex.phaseMs > 0 ? 1 - c.respawnMs / ex.phaseMs : 0);
      } else {
        setText(status, `Walking through ${area.name}… ${fmtCountdown(c.respawnMs)}`);
        phaseBar.set(ex.phaseMs > 0 ? 1 - c.respawnMs / ex.phaseMs : 0);
      }

      heroHp.set(s.hero.hp / hero.maxHp);
      setText(heroHpText, `${r1(s.hero.hp)} / ${hero.maxHp} HP`);
      heroMana.set(hero.maxMana ? s.hero.mana / hero.maxMana : 0);
      setText(heroManaText, `${Math.floor(s.hero.mana)} / ${hero.maxMana} mana`);
      const act = c.heroAction;
      const casting = act?.kind === 'spell' ? SPELL_BY_ID[act.spellId ?? ''] : undefined;
      heroAtk.set(act ? act.progressMs / act.durationMs : 0);
      heroAtk.el.classList.toggle('spell-bar', !!casting);
      setText(
        heroActionText,
        casting ? `Casting ${casting.name}` : act ? `Attacking with ${hero.weaponName}` : enemy ? 'Waiting' : ex.phase === 'gather' ? (ex.spot?.skill === 'thieving' ? 'Stealing' : 'Gathering') : 'Walking',
      );

      const foeKey = enemy ? `e:${enemy.id}` : node ? `n:${node.id}` : 'walk';
      if (foeArt.dataset.key !== foeKey) {
        foeArt.dataset.key = foeKey;
        foeArt.replaceChildren(enemy ? sprite(enemy.sprite, 48) : node ? sprite(node.sprite, 48) : sprite(area.art, 48));
        setText(foeName, enemy ? enemy.name : node && ex.spot ? spotName(ex.spot.skill, node.name) : 'The road ahead');
      }
      const gathering = !!(node && ex.spot);
      for (const el of foeBars) el.hidden = gathering;
      for (const el of spotBars) el.hidden = !gathering;
      if (node && ex.spot) {
        const skillName = SKILLS[ex.spot.skill].name;
        const p = levelProgress(s.skills[ex.spot.skill].xp);
        spotXp.set(p.fraction);
        setText(
          spotXpText,
          p.level >= MAX_LEVEL ? `${skillName} ${p.level} · Max level` : `${skillName} ${p.level} · ${fmt(p.into)} / ${fmt(p.needed)} XP`,
        );
        const mxp = s.mastery[masteryKey(ex.spot.skill, node.id)] ?? 0;
        const m = masteryProgress(mxp);
        const mStart = masteryXpForLevel(m.level);
        spotMastery.set(m.fraction);
        setText(
          spotMasteryText,
          m.level >= MAX_MASTERY
            ? `${node.name} mastery ${m.level} · Max`
            : `${node.name} mastery ${m.level} · ${fmt(mxp - mStart)} / ${fmt(masteryXpForLevel(m.level + 1) - mStart)}`,
        );
      } else if (enemy) {
        foeHp.set(c.enemyHp / enemy.maxHp);
        setText(foeHpText, `${r1(c.enemyHp)} / ${fmt(enemy.maxHp)} HP${c.enemyTimerMs < 0 ? ' · closing in' : ''}${c.poison ? ' · poisoned' : ''}`);
        foeHp.el.classList.toggle('poisoned', !!c.poison);
        foeAtk.set(c.enemyTimerMs / enemy.attackMs);
      } else {
        foeHp.set(0);
        setText(foeHpText, '');
        foeAtk.set(0);
      }
    }

    const shrine = s.buffs.shrineMs;
    setText(classEl, classLine(s));
    if (ex) {
      const foe = ex.phase === 'fight' ? ENEMIES[ex.battle.enemyId] : undefined;
      setText(matchEl, matchupText(s, heroStats(s), foe ?? null));
    }
    shrineLine.hidden = shrine <= 0;
    if (shrine > 0) {
      setText(shrineLine, `Blessing: +${Math.round(SHRINE_XP_BONUS * 100)}% skill and attribute XP for ${fmtDuration(shrine)}`);
    }
    areaUpdate();
  }

  renderTabs();
  renderArea();
  renderFightLog();
  renderJournal();
  update(performance.now());

  return {
    el: h(
      'section',
      { class: 'page' },
      header.el,
      pageIntro(
        'explore',
        'Your hero walks through an area and meets whatever turns up. HP comes back very slowly out there, so bring food and a healing spell.',
        'You can meet enemies, gathering spots, people to rob, treasure caches, traps and shrines. Each encounter gives Exploration XP, and so does what turns up: spots, caches, traps and shrines a little, and enemies more the tougher they are. Find a spot or enemy enough times to unlock it on the Skills or Fight page. Each area\'s boss is only found while exploring it, once the area is charted (every spot and enemy unlocked) and your Exploration level is high enough.',
      ),
      trip,
      camp,
      tabs,
      areaPanel,
      h('h2', { class: 'section-title' }, 'Trip log'),
      journalEl,
    ),
    update,
    onSummary(summary: Summary) {
      if (summary.exploreFightLog.length) renderFightLog();
      if (summary.exploreLog.length) renderJournal();
      if (!game.state.combat) playFightFx(summary.fightFx, { layer: heroFx, art: heroEl, side: 'left' }, { layer: foeFx, art: encounterEl, side: 'right' });
      if (Object.keys(summary.consumed).length || Object.keys(summary.items).length) supplies.refresh();
      const now = performance.now();
      if (summary.graves) flash = { sprite: 'event_grave', until: now + 2500 };
      else if (summary.shrines) flash = { sprite: 'event_shrine', until: now + 1500 };
      else if (summary.trapsHit || summary.trapsDodged) flash = { sprite: 'event_trap', until: now + 1500 };
      else if (summary.caches) flash = { sprite: 'event_cache', until: now + 1500 };
    },
  };
}
