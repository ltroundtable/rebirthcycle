import { sprite } from '../../art/sprites';
import { areaKills, bossUnlocked, enemyMasteryBonus, enemyMasteryKey, foodHeal, heroStats } from '../../game/combat';
import { AREAS, BOSS_UNLOCK_KILLS, ENEMIES, heroHitChance, type EnemyDef } from '../../game/data/combat';
import { ITEM_ORDER, ITEMS } from '../../game/data/items';
import { MAX_MASTERY, masteryProgress } from '../../game/mastery';
import type { Summary } from '../../game/summary';
import { bar, h, setText } from '../dom';
import { fmt, fmtSeconds } from '../format';
import type { AppContext, View } from '../types';

/** Remembers the open area while the page is rebuilt. */
let selectedAreaId = AREAS[0].id;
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
  const heroAtk = bar('action', 'atk-bar');
  const enemyArt = h('div', { class: 'battle-art' });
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

  // ---------- Food ----------
  const foodSelect = h('select', { class: 'food-select', 'aria-label': 'Food to eat' });
  const eatSlider = h('input', { type: 'range', min: '10', max: '90', step: '5', 'aria-label': 'Eat below this HP' });
  const eatLabel = h('span', { class: 'eat-label' });

  function renderFoodOptions() {
    const current = game.state.combatSettings.foodKey;
    const foods = ITEM_ORDER.filter((id) => ITEMS[id].food && ((game.state.inventory[id] ?? 0) > 0 || id === current));
    foodSelect.replaceChildren(
      h('option', { value: '' }, 'No food'),
      ...foods.map((id) =>
        h(
          'option',
          { value: id, selected: id === current },
          `${ITEMS[id].name} ×${fmt(game.state.inventory[id] ?? 0)} (heals ${r1(foodHeal(game.state, id))})`,
        ),
      ),
    );
    foodSelect.value = current ?? '';
  }
  foodSelect.addEventListener('change', () => {
    game.setFood(foodSelect.value || null);
    renderFoodOptions();
  });
  eatSlider.value = String(Math.round(game.state.combatSettings.eatBelow * 100));
  eatSlider.addEventListener('input', () => {
    game.setEatBelow(Number(eatSlider.value) / 100);
    setText(eatLabel, `Eat below ${eatSlider.value}% HP`);
  });
  setText(eatLabel, `Eat below ${eatSlider.value}% HP`);
  renderFoodOptions();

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
        h('div', { class: 'battle-art' }, sprite('icon_helmet', 48)),
        h('div', { class: 'battle-name' }, 'Your hero'),
        heroHp.el,
        heroHpText,
        heroAtk.el,
      ),
      h('div', { class: 'battle-vs' }, 'vs'),
      h('div', { class: 'battle-side' }, enemyArt, enemyName, enemyHp.el, enemyHpText, enemyAtk.el),
    ),
    status,
    statsLine,
    h(
      'div',
      { class: 'food-row' },
      h('label', { class: 'food-label' }, 'Food', foodSelect),
      h('label', { class: 'food-label' }, eatLabel, eatSlider),
    ),
    h('div', { class: 'btn-row' }, retreatBtn),
    logEl,
  );

  // ---------- Areas and enemies ----------
  const tabs = h('div', { class: 'tier-tabs' });
  const grid = h('div', { class: 'card-grid enemy-grid' });
  let cards: { enemy: EnemyDef; update: () => void }[] = [];

  function renderTabs() {
    tabs.replaceChildren(
      ...AREAS.map((area) =>
        h(
          'button',
          {
            type: 'button',
            class: `tier-tab${area.id === selectedAreaId ? ' active' : ''}`,
            onClick: () => {
              selectedAreaId = area.id;
              renderTabs();
              renderCards();
            },
          },
          area.name,
          h('span', { class: 'tier-tab-level' }, area.gearHint),
        ),
      ),
    );
  }

  function makeCard(enemy: EnemyDef) {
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
    );
    const card = h(
      'button',
      {
        type: 'button',
        class: `card enemy-card${enemy.boss ? ' boss' : ''}`,
        'aria-label': `Fight ${enemy.name}`,
        onClick: () => {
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
      h('div', { class: 'card-title' }, enemy.boss ? `${enemy.name} (Boss)` : enemy.name),
      h('div', { class: 'card-meta' }, `Level ${enemy.level} · ${fmt(enemy.maxHp)} HP`),
      h('div', { class: 'card-meta' }, `Hits ${enemy.damage} every ${fmtSeconds(enemy.attackMs)} · ${enemy.armor} armor`),
      drops,
      lockText,
      coinText,
      killsText,
      h('div', { class: 'card-mastery' }, masteryText, masteryBar.el),
    );

    function update() {
      const s = game.state;
      const unlocked = !enemy.boss || bossUnlocked(s, enemy.id);
      card.classList.toggle('locked', !unlocked);
      setText(lockText, unlocked ? '' : `Defeat ${areaKills(s, enemy.areaId)} / ${BOSS_UNLOCK_KILLS} enemies here first`);
      if (coinText) {
        setText(coinText, s.stats.bossCoinsClaimed.includes(enemy.id) ? 'Lucky Coin claimed' : 'First win ever: a guaranteed Lucky Coin');
      }
      setText(killsText, `Defeated ${fmt(s.stats.kills[enemy.id] ?? 0)}`);
      const m = masteryProgress(s.mastery[enemyMasteryKey(enemy.id)] ?? 0);
      masteryBar.set(m.fraction);
      setText(masteryText, `Mastery ${m.level} / ${MAX_MASTERY} · +${pct(enemyMasteryBonus(s, enemy.id))} damage`);
      card.classList.toggle('active', s.combat?.enemyId === enemy.id);
    }
    return { enemy, card, update };
  }

  function renderCards() {
    const area = AREAS.find((a) => a.id === selectedAreaId) ?? AREAS[0];
    const made = [...area.enemyIds, area.bossId].map((id) => makeCard(ENEMIES[id]));
    cards = made;
    grid.replaceChildren(...made.map((c) => c.card));
    for (const c of made) c.update();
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
    heroAtk.set(c && !c.respawnMs ? c.heroTimerMs / hero.intervalMs : 0);

    const enemyKey = enemy ? enemy.id : '';
    if (enemyKey !== shownEnemy) {
      shownEnemy = enemyKey;
      enemyArt.replaceChildren(enemy ? sprite(enemy.sprite, 48) : h('div', { class: 'battle-empty' }, '?'));
      setText(enemyName, enemy ? enemy.name : 'No enemy');
    }
    if (c && enemy) {
      enemyHp.set(c.enemyHp / enemy.maxHp);
      setText(enemyHpText, c.respawnMs ? 'Defeated!' : `${r1(c.enemyHp)} / ${fmt(enemy.maxHp)} HP`);
      enemyAtk.set(c.respawnMs ? 0 : c.enemyTimerMs / enemy.attackMs);
      setText(
        status,
        c.respawnMs
          ? `Next ${enemy.name} in ${fmtSeconds(Math.ceil(c.respawnMs / 100) * 100)}…`
          : `Your hit chance: ${pct(heroHitChance(hero.dex, enemy.level))}`,
      );
    } else {
      enemyHp.set(0);
      setText(enemyHpText, '');
      enemyAtk.set(0);
      setText(status, s.hero.hp < hero.maxHp ? 'Resting at camp. HP refills while you are not fighting.' : 'Pick an enemy below to start fighting.');
    }
    retreatBtn.hidden = !c;
    setText(
      statsLine,
      `${hero.weaponName}: ${r1(hero.damage)} damage every ${fmtSeconds(Math.round(hero.intervalMs))} · Armor ${r1(hero.armor)} (−${pct(hero.damageReduction)} damage taken) · Crit ${pct(hero.critChance)} (×${r1(hero.critMultiplier)})`,
    );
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
      h(
        'p',
        { class: 'hint' },
        'Pick an enemy to fight it automatically, again and again. Your hero eats the food you choose when HP gets low. If your hero falls, they retreat to camp and lose nothing. Damage you deal trains your weapon\'s attributes, damage you take trains Constitution, and dodges and critical hits train Dexterity. Each enemy has its own mastery (+0.1% damage against it per level).',
      ),
      battle,
      tabs,
      grid,
    ),
    update,
    onSummary(summary: Summary) {
      if (summary.combatLog.length) {
        logLines.push(...summary.combatLog);
        while (logLines.length > LOG_LIMIT) logLines.shift();
        renderLog();
      }
      if (Object.keys(summary.consumed).length || Object.keys(summary.items).length) renderFoodOptions();
    },
  };
}
