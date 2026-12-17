// The Astrology page (v0.21.0): the planets to study and what their light buys this life, and the classes'
// constellations, whose upgrades are kept for good.

import { sprite } from '../../art/sprites';
import { studyMs } from '../../game/actions';
import { ATTRIBUTES } from '../../game/data/attributes';
import { MOONLIGHT_ID, PLANET_BY_ID, PLANET_UPGRADES, PLANETS, STARLIGHT_ID, STUDY_TRAINS, type LightPrice, type PlanetDef } from '../../game/data/astrology';
import { CLASS_BY_ID, CLASSES, isClassId, type ClassDef, type ClassId } from '../../game/data/classes';
import { ITEMS } from '../../game/data/items';
import { SKILLS, type SkillId } from '../../game/data/skills';
import { MAX_MASTERY, masteryKey, masteryProgress, masterySpeedMultiplier } from '../../game/mastery';
import { attuneChoices, canAfford, classKey, classLevel, hasPlanet, moonChance, planetLock, planetProgress, starCount, starLock } from '../../game/stars';
import { offlineCapHours } from '../../game/upgrades';
import { bar, h, setText } from '../dom';
import { fmt, fmtSeconds } from '../format';
import { pageIntro } from '../intro';
import type { AppContext, View } from '../types';
import { classGearProblem, openClassPicker } from './classes';
import { skillHeader } from './skillHeader';

type SkyTab = 'planets' | 'constellations';
const TABS: { id: SkyTab; label: string }[] = [
  { id: 'planets', label: 'Planets' },
  { id: 'constellations', label: 'Constellations' },
];

// What's open, kept while the page is rebuilt.
let openTab: SkyTab = 'planets';
let openPlanet: string | null = null;
let openSign: ClassId | null = null;

/** Opens the Constellations tab the next time the page is shown (the Hero page links here). */
export function showConstellations(): void {
  openTab = 'constellations';
  openSign = null;
}

const attributeName = (id: string) => ATTRIBUTES.find((a) => a.id === id)?.name ?? id;
const listText = (names: string[]) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);

/** A buy button with the price in light on it. It dims while the hero can't afford it. */
function priceButton(ctx: AppContext, price: LightPrice, what: string, buy: () => string | null, bought: string, after: () => void): { btn: HTMLButtonElement; update(): void } {
  const btn = h(
    'button',
    {
      type: 'button',
      class: 'btn small shop-buy',
      'aria-label': `Buy "${what}" for ${price.qty} ${ITEMS[price.itemId].name}`,
      onClick: () => {
        const error = buy();
        ctx.toast(error ?? bought, error ? 'warn' : 'good');
        after();
      },
    },
    sprite(ITEMS[price.itemId].sprite, 16),
    fmt(price.qty),
  );
  return { btn, update: () => void btn.classList.toggle('short', !canAfford(ctx.game.state, price)) };
}

/** One upgrade: what it does, why it's locked, and its price (or a tick once it's bought). */
function upgradeRow(
  ctx: AppContext,
  u: { text: string; major: boolean; price: LightPrice },
  opts: { owned: () => boolean; lock: () => string | null; buy: () => string | null; bought: string; after: () => void },
): { el: HTMLElement; update(): void } {
  const lockEl = h('div', { class: 'star-lock' });
  const price = priceButton(ctx, u.price, u.text, opts.buy, opts.bought, opts.after);
  const tick = h('span', { class: 'star-tick', 'aria-label': 'Bought' }, '✓');
  const el = h(
    'div',
    { class: `star-row${u.major ? ' major' : ''}` },
    h('div', { class: 'star-main' }, h('div', { class: 'star-text' }, u.text), lockEl),
    price.btn,
    tick,
  );
  return {
    el,
    update() {
      const owned = opts.owned();
      const lock = owned ? null : opts.lock();
      el.classList.toggle('owned', owned);
      el.classList.toggle('locked', lock !== null);
      setText(lockEl, lock ?? '');
      lockEl.hidden = !lock;
      price.btn.hidden = owned || lock !== null;
      tick.hidden = !owned;
      price.update();
    },
  };
}

export function astrologyView(ctx: AppContext): View {
  const { game } = ctx;
  const header = skillHeader(game, 'astrology');
  const chips = [STARLIGHT_ID, MOONLIGHT_ID].map((id) => {
    const count = h('strong', null);
    return { id, count, el: h('span', { class: 'grow-chip', title: ITEMS[id].description }, sprite(ITEMS[id].sprite, 24), ITEMS[id].name, count) };
  });
  const tabs = h('div', { class: 'tier-tabs', role: 'tablist' });
  const panel = h('div', { class: 'sky-panel' });
  let updaters: (() => void)[] = [];

  function renderTabs() {
    tabs.replaceChildren(
      ...TABS.map((t) =>
        h(
          'button',
          {
            type: 'button',
            role: 'tab',
            'aria-selected': t.id === openTab ? 'true' : 'false',
            class: `tier-tab${t.id === openTab ? ' active' : ''}`,
            onClick: () => {
              openTab = t.id;
              render();
            },
          },
          t.label,
        ),
      ),
    );
  }

  /** The strip of night sky, with something to tap for each planet or constellation. */
  function sky(things: { id: string; name: string; sub: () => string; art: HTMLElement; open: boolean; dim: boolean; done: () => boolean; pick: () => void; active?: () => boolean }[], className: string): HTMLElement {
    return h(
      'div',
      { class: `night-sky ${className}` },
      ...things.map((t) => {
        const sub = h('span', { class: 'sky-sub' });
        const btn = h(
          'button',
          { type: 'button', class: `sky-thing${t.open ? ' open' : ''}${t.dim ? ' dim' : ''}`, 'aria-pressed': String(t.open), onClick: t.pick },
          t.art,
          h('span', { class: 'sky-name' }, t.name),
          sub,
        );
        updaters.push(() => {
          setText(sub, t.sub());
          btn.classList.toggle('done', t.done());
          btn.classList.toggle('active', t.active?.() ?? false);
        });
        return btn;
      }),
    );
  }

  // ---------- Planets ----------

  /** The card that starts and stops studying a planet. */
  function studyCard(planet: PlanetDef): HTMLElement {
    const unlocked = game.level('astrology') >= planet.level;
    const meta = h('div', { class: `card-meta${unlocked ? '' : ' lock'}` });
    const moon = h('span', null);
    const masteryText = h('span', { class: 'card-mastery-text' });
    const masteryBar = bar('mastery');
    const progress = bar('action');
    const twice = hasPlanet(game.state, 'astrology', 'major1');
    const studying = () => game.state.action?.skill === 'astrology' && game.state.action.target === planet.id;
    const card = h(
      'button',
      {
        type: 'button',
        class: `card study-card${unlocked ? '' : ' locked'}`,
        'aria-label': unlocked ? `Study ${planet.name}` : `${planet.name}, requires Astrology level ${planet.level}`,
        onClick: () => {
          if (studying()) {
            game.stopAction();
            return;
          }
          const error = game.startAction('astrology', planet.id);
          if (error) ctx.toast(error, 'warn');
        },
      },
      h('div', { class: 'card-art' }, sprite(planet.sprite, 96)),
      h('div', { class: 'card-title' }, planet.name),
      h('div', { class: 'card-meta study-blurb' }, planet.blurb),
      meta,
      h('div', { class: 'card-yield' }, sprite(ITEMS[STARLIGHT_ID].sprite, 20), `${planet.starlight} Starlight${twice ? ' (10% chance of twice as much)' : ''}`),
      h('div', { class: 'card-yield bonus-yield' }, sprite(ITEMS[MOONLIGHT_ID].sprite, 20), moon),
      h('div', { class: 'card-mastery' }, masteryText, masteryBar.el),
      progress.el,
    );
    updaters.push(() => {
      const m = masteryProgress(game.state.mastery[masteryKey('astrology', planet.id)] ?? 0);
      masteryBar.set(m.fraction);
      setText(masteryText, `Mastery ${m.level} / ${MAX_MASTERY}`);
      card.title = `Mastery ${m.level}: ${Math.round((1 - masterySpeedMultiplier(m.level)) * 1000) / 10}% faster`;
      setText(meta, unlocked ? `${fmtSeconds(studyMs(game.state, planet))} · ${planet.xp} XP` : `Requires level ${planet.level}`);
      setText(moon, `Moonlight (${Math.round(moonChance(game.state, planet) * 10_000) / 100}% chance)`);
      const current = studying() ? game.currentAction() : null;
      card.classList.toggle('active', !!current);
      progress.set(current ? current.action.progressMs / current.info.durationMs : 0);
    });
    return card;
  }

  /** A skill's five upgrades on its planet. */
  function skillUpgrades(planet: PlanetDef, skill: SkillId, opensLine: boolean): HTMLElement {
    const list = PLANET_UPGRADES[skill];
    const count = h('span', { class: 'star-count' });
    const rows = list.map((u) =>
      upgradeRow(ctx, u, {
        owned: () => game.state.planets[u.key] === true,
        // The planet's own level is said once, under its name.
        lock: () => (opensLine ? (u.major ? 'Needs the three minor upgrades' : '') : u.major && planetLock(game.state, u.key) ? 'Needs the three minor upgrades' : null),
        buy: () => game.buyPlanet(u.key),
        bought: `${planet.name}: ${u.text}.`,
        after: update,
      }),
    );
    updaters.push(() => setText(count, `${list.filter((u) => game.state.planets[u.key]).length} / ${list.length}`), ...rows.map((r) => r.update));
    return h('div', { class: 'star-group' }, h('h3', null, sprite(SKILLS[skill].icon, 24), SKILLS[skill].name, count), ...rows.map((r) => r.el));
  }

  function planetsTab(): HTMLElement[] {
    const level = game.level('astrology');
    const studying = game.state.action?.skill === 'astrology' ? game.state.action.target : null;
    // First time here: whatever is being studied, or else the best planet that's open.
    const planet = PLANET_BY_ID[openPlanet ?? ''] ?? PLANET_BY_ID[studying ?? ''] ?? [...PLANETS].reverse().find((p) => level >= p.level) ?? PLANETS[0];
    openPlanet = planet.id;
    const locked = level < planet.level;
    return [
      sky(
        PLANETS.map((p) => ({
          id: p.id,
          name: p.name,
          sub: () => {
            if (game.level('astrology') < p.level) return `Level ${p.level}`;
            const { have, need } = planetProgress(game.state, p);
            return `${have} / ${need}`;
          },
          art: sprite(p.sprite, 40),
          open: p === planet,
          dim: level < p.level,
          done: () => planetProgress(game.state, p).have === planetProgress(game.state, p).need,
          active: () => game.state.action?.skill === 'astrology' && game.state.action.target === p.id,
          pick: () => {
            openPlanet = p.id;
            render();
          },
        })),
        'planets',
      ),
      h(
        'div',
        { class: 'sky-detail' },
        studyCard(planet),
        h(
          'div',
          { class: 'star-groups' },
          h(
            'p',
            { class: 'hint' },
            `${planet.name} watches over ${listText(planet.skills.map((s) => SKILLS[s].name))}. ${locked ? `It opens at Astrology level ${planet.level}.` : 'What you buy works by itself for the rest of this life.'}`,
          ),
          ...planet.skills.map((s) => skillUpgrades(planet, s, locked)),
        ),
      ),
    ];
  }

  // ---------- Constellations ----------

  function signDetail(def: ClassDef): HTMLElement {
    const mine = game.state.heroClass === def.id;
    const level = h('span', { class: 'star-count' });
    const xp = bar('mastery');
    const status = h('p', { class: 'sign-status' });
    const attuneBtn = h('button', { type: 'button', class: 'btn' });
    attuneBtn.addEventListener('click', () => {
      const off = game.state.attuned === def.id;
      const error = game.attune(off ? null : def.id);
      ctx.toast(error ?? (off ? `The ${def.constellation} fades.` : `You attune to the ${def.constellation}.`), error ? 'warn' : 'good');
      render();
    });
    const rows = def.stars.map((star) =>
      upgradeRow(ctx, star, {
        owned: () => game.state.constellations[star.key] === true,
        // Other classes' constellations say once, above, that only their class can upgrade them.
        lock: () => (mine ? starLock(game.state, star.key) : `${def.name} level ${star.level}`),
        buy: () => game.buyStar(star.key),
        bought: `The ${def.constellation}: ${star.text}. It's yours for good.`,
        after: update,
      }),
    );
    updaters.push(
      () => {
        const s = game.state;
        const p = masteryProgress(s.mastery[classKey(def.id)] ?? 0);
        setText(level, `${def.name} level ${p.level} / ${MAX_MASTERY}`);
        xp.set(p.fraction);
        const problem = mine ? classGearProblem(s, def) : null;
        const attuned = s.attuned === def.id;
        status.classList.toggle('problem', !!problem);
        setText(
          status,
          mine
            ? `This is your constellation, and it always shines on you. ${problem ? `${problem} Win fights with ${def.gearText} to train your class.` : `Winning fights with ${def.gearText} trains your class.`}`
            : attuned
              ? `You're attuned to it, so everything bought here works for you. Only a ${def.name} can upgrade it.`
              : starCount(s, def.id)
                ? `Attune to it, and everything bought here works for you too. Only a ${def.name} can upgrade it.`
                : `Only a ${def.name} can upgrade it, with fights won using ${def.gearText}. Once it has an upgrade, your later lives can attune to it.`,
        );
        attuneBtn.hidden = mine || (!attuned && starCount(s, def.id) === 0);
        attuneBtn.classList.toggle('primary', !attuned);
        setText(attuneBtn, attuned ? 'Stop attuning' : `Attune to the ${def.constellation}`);
      },
      ...rows.map((r) => r.update),
    );
    return h(
      'div',
      { class: 'sky-detail' },
      h(
        'div',
        { class: 'card sign-card' },
        h('div', { class: 'card-art' }, sprite(def.sprite, 96)),
        h('div', { class: 'card-title' }, `The ${def.constellation}`),
        h('div', { class: 'card-meta' }, def.blurb),
        h('div', { class: 'card-mastery' }, level, xp.el),
        attuneBtn,
      ),
      h('div', { class: 'star-groups' }, status, h('div', { class: 'star-group' }, ...rows.map((r) => r.el))),
    );
  }

  function constellationsTab(): HTMLElement[] {
    const s = game.state;
    const def = CLASS_BY_ID[openSign ?? s.heroClass ?? CLASSES[0].id];
    openSign = def.id;
    const choices = attuneChoices(s);
    return [
      s.heroClass
        ? h(
            'p',
            { class: 'hint' },
            `You are a ${CLASS_BY_ID[s.heroClass].name} in this life, so the ${CLASS_BY_ID[s.heroClass].constellation} is yours to upgrade. ` +
              (s.attuned
                ? `You're also attuned to the ${CLASS_BY_ID[s.attuned].constellation}.`
                : choices.length
                  ? `You can also attune to ${choices.length === 1 ? `the ${CLASS_BY_ID[choices[0]].constellation}` : 'one other constellation'} from an earlier life.`
                  : 'Upgrades are kept through rebirth. In a later life as another class, you can attune to this one and keep using them.'),
          )
        : h(
            'div',
            { class: 'class-card none' },
            h('div', { class: 'class-card-main' }, h('p', { class: 'class-card-line' }, 'You have no class yet. Your class decides which constellation you can upgrade in this life.')),
            h('button', { type: 'button', class: 'btn primary', onClick: () => openClassPicker(ctx) }, 'Choose a class'),
          ),
      sky(
        CLASSES.map((c) => ({
          id: c.id,
          name: `The ${c.constellation}`,
          sub: () => (game.state.heroClass === c.id ? `Yours · level ${classLevel(game.state, c.id)}` : game.state.attuned === c.id ? 'Attuned' : c.name),
          art: sprite(c.sprite, 48),
          open: c === def,
          dim: false,
          done: () => starCount(game.state, c.id) === c.stars.length,
          active: () => game.state.heroClass === c.id || game.state.attuned === c.id,
          pick: () => {
            openSign = isClassId(c.id) ? c.id : null;
            render();
          },
        })),
        'signs',
      ),
      signDetail(def),
    ];
  }

  function render() {
    updaters = [];
    renderTabs();
    panel.replaceChildren(...(openTab === 'planets' ? planetsTab() : constellationsTab()));
    update();
  }

  function update() {
    header.update();
    for (const c of chips) setText(c.count, fmt(game.state.inventory[c.id] ?? 0));
    for (const u of updaters) u();
  }

  render();
  return {
    el: h(
      'section',
      { class: 'page' },
      h('button', { type: 'button', class: 'back-link phone-only', onClick: () => ctx.navigate('skills') }, '← All skills'),
      header.el,
      pageIntro(
        'astrology',
        'Study the planets for Starlight and Moonlight, and spend it on your skills and your class.',
        `Tap a planet's card to study it, and tap it again to stop. It keeps going while the game is closed (up to ${offlineCapHours(game.state)} hours). Trains ${attributeName(STUDY_TRAINS.main)} and some ${attributeName(STUDY_TRAINS.minor)}. Each planet has its own mastery, which makes studying it faster. Every skill has a planet with five upgrades: three minor ones for Starlight, then two major ones for Moonlight. They last until you are reborn, and so do your Astrology level and any light you haven't spent. Constellations belong to classes. Their upgrades cost more, but you keep them in every life.`,
      ),
      h('div', { class: 'grow-stock light-stock', 'aria-label': 'Your light' }, ...chips.map((c) => c.el)),
      tabs,
      panel,
    ),
    update,
  };
}
