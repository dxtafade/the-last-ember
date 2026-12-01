(function () {
  'use strict';

  const LIMIT = 3000;
  const FIRE_X = 1300;
  const STRIDE = 223;
  const DAY_LENGTH = 67;
  const FINAL_DAWN = 4 * DAY_LENGTH + 61;
  const REGIONS = [
    [490, 'Whitebark Basin'],
    [1010, 'Sawtooth Gully'],
    [1580, 'Last Light Camp'],
    [2070, 'Broken Sled'],
    [2600, 'Relay Ridge'],
    [LIMIT + 1, 'Avalanche Shelf'],
  ];
  const REPAIRS = [
    { label: 'Seat the relay', cost: { scrap: 1, stone: 1 }, message: 'Relay seated. The dish is still unpowered.' },
    { label: 'Wire the battery', cost: { scrap: 2, wood: 1 }, message: 'The battery holds a charge. The dish needs alignment.' },
    { label: 'Align the dish', cost: { scrap: 2, stone: 2 }, message: 'Mayday transmitted. Rescue is due at the fifth dawn.' },
  ];
  const BLIZZARD_FRONTS = { 3: [6, 57], 5: [27, 66] };
  const WIND = [0.12, 0.3, 0.58, 0.42, 0.84];
  const SUPPLY_NAMES = { wood: 'wood', stone: 'stone', food: 'food', scrap: 'scrap' };

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function suppliesText(supplies) {
    return Object.entries(supplies).map(([key, count]) => `${count} ${SUPPLY_NAMES[key]}`).join(' · ');
  }

  function source(id, kind, x, name, loot, renewable = 0) {
    return { id, kind, x, name, loot, renewable, active: true, available: true, refillAt: Infinity };
  }

  function entities() {
    return [
      source('basin-wood', 'wood', 128, 'Whitebark snag', { wood: 4 }, 116),
      source('basin-food', 'food', 292, 'Snowberries', { food: 3 }, 108),
      source('basin-stone', 'stone', 434, 'Exposed scree', { stone: 3 }, 146),
      source('basin-cache', 'cache', 591, 'Surveyor’s cache', { scrap: 2, food: 2 }),
      source('west-wood', 'wood', 732, 'Fallen larch', { wood: 4 }, 112),
      source('west-scrap', 'scrap', 842, 'Shattered trail box', { scrap: 2 }),
      source('west-food', 'food', 961, 'Juniper berries', { food: 2 }, 102),
      source('west-stone', 'stone', 1009, 'Slate fragments', { stone: 2 }, 141),
      source('camp-wood', 'wood', 1080, 'Dry branches', { wood: 3 }, 102),
      { ...source('hut', 'hut', 1150, 'Warden’s hut', { wood: 2, food: 2, scrap: 1 }), reach: 75 },
      { id: 'fire', kind: 'fire', x: FIRE_X, name: 'Campfire', active: true, reach: 80 },
      { id: 'windbreak', kind: 'shelter', x: 1372, name: 'Windbreak', active: false },
      source('camp-stone', 'stone', 1458, 'Camp scree', { stone: 2 }, 135),
      source('camp-food', 'food', 1531, 'Juniper berries', { food: 2 }, 101),
      source('camp-cloth', 'scrap', 1610, 'Torn pack', { scrap: 1 }),
      source('spur-wood', 'wood', 1691, 'Larch limbs', { wood: 3 }, 101),
      source('sled-cache', 'cache', 1828, 'Broken sled', { scrap: 2, food: 2 }),
      source('sled-food', 'food', 1902, 'Snowberries', { food: 2 }, 105),
      source('sled-scrap', 'scrap', 1982, 'Bent sled runners', { scrap: 1 }),
      source('ridge-stone', 'stone', 2110, 'Loose granite', { stone: 3 }, 132),
      source('ridge-scrap', 'scrap', 2214, 'Broken antenna', { scrap: 2 }),
      { id: 'beacon', kind: 'beacon', x: 2320, name: 'Emergency beacon', active: true, reach: 86 },
      source('ridge-wood', 'wood', 2442, 'Weathered timber', { wood: 3 }, 112),
      source('shelf-cache', 'cache', 2634, 'Railway supply box', { scrap: 3, food: 3, wood: 2 }),
      source('shelf-food', 'food', 2778, 'Snowberries', { food: 2 }, 106),
      source('shelf-stone', 'stone', 2897, 'Exposed scree', { stone: 3 }, 138),
    ];
  }

  function create() {
    const state = {};
    let destination = null;
    let eventId = 0;
    let invulnerable = 0;
    let windupWarning = -Infinity;
    const discovered = new Set();

    function reset(mode) {
      Object.assign(state, {
        mode,
        player: { x: 1255, dir: 1, moving: false, health: 100, hunger: 92, warmth: 88, hit: 0, strike: 0 },
        entities: entities(),
        inventory: { wood: 1, stone: 0, food: 1, scrap: 0 },
        day: 1,
        phase: 'day',
        light: 1,
        progress: 0,
        phaseProgress: 0,
        phaseRemaining: 28,
        nightsSurvived: 0,
        time: 0,
        fuel: 41,
        shelter: false,
        wrap: false,
        repair: 0,
        wolves: [],
        objective: '',
        prompt: '',
        nearest: null,
        events: [],
        actions: {},
        location: 'Last Light Camp',
        resting: false,
        ward: 0,
        axeCooldown: 0,
        storm: WIND[0],
        blizzard: 0,
        windSheltered: false,
        reason: '',
      });
      destination = null;
      invulnerable = 0;
      windupWarning = -Infinity;
      discovered.clear();
      discovered.add(state.location);
      updateInterface();
    }

    function emit(type, text, x = state.player.x, details = undefined) {
      state.events.push({ id: ++eventId, type, text, x, time: state.time, details });
      if (state.events.length > 48) state.events.shift();
    }

    function entity(id) {
      return state.entities.find((item) => item.id === id);
    }

    function canPay(cost) {
      return Object.entries(cost).every(([key, count]) => state.inventory[key] >= count);
    }

    function pay(cost) {
      Object.entries(cost).forEach(([key, count]) => { state.inventory[key] -= count; });
    }

    function reach(item) {
      return item.reach || 64;
    }

    function inReach(item) {
      return item.active && Math.abs(state.player.x - item.x) <= reach(item);
    }

    function action(label, cost = {}, hint = '') {
      const missing = Object.entries(cost).reduce((result, [key, count]) => {
        const deficit = count - state.inventory[key];
        if (deficit > 0) result[key] = deficit;
        return result;
      }, {});
      return { label, cost, enabled: !hint && canPay(cost), hint: hint || (Object.keys(missing).length ? `Need ${suppliesText(missing)}` : '') };
    }

    function repairAction(item) {
      const repair = REPAIRS[state.repair];
      if (!repair) return action('Signal transmitted', {}, 'Rescue is due at the fifth dawn.');
      return action(repair.label, repair.cost, inReach(item) ? '' : 'Reach the beacon on Relay Ridge.');
    }

    function interaction(item) {
      if (!item || !inReach(item)) return action('Interact', {}, 'Move closer to supplies or equipment.');
      switch (item.kind) {
        case 'fire':
          return action(state.fuel > 0 ? 'Stoke campfire' : 'Light campfire', { wood: 1 }, state.fuel >= 94 ? 'The fire is already strong.' : '');
        case 'beacon':
          return repairAction(item);
        case 'shelter':
          return restAction();
        case 'hut':
          return action(item.available ? 'Search the hut' : 'Hut searched', {}, item.available ? '' : 'The hut’s supplies have been taken.');
        default:
          return action(`Collect ${suppliesText(item.loot)}`, {}, item.available ? '' : 'These supplies have been taken.');
      }
    }

    function restAction() {
      if (state.resting) return action('Wake up');
      return action('Rest by the fire', {}, Math.abs(state.player.x - FIRE_X) > 116 ? 'Return to the campfire.' : state.fuel < wolfFireThreshold() + 4 ? 'Build up the fire first.' : '');
    }

    function shelteredAt(x) {
      return state.shelter && Math.abs(x - FIRE_X) <= 137;
    }

    function updateInterface() {
      const px = state.player.x;
      const nearCamp = Math.abs(px - FIRE_X) <= 150;
      let nearest = null;
      let distance = Infinity;
      for (const item of state.entities) {
        const gap = Math.abs(item.x - px);
        if (inReach(item) && gap < distance && (item.kind !== 'hut' || item.available)) {
          distance = gap;
          nearest = item;
        }
      }

      state.nearest = nearest;
      state.location = REGIONS.find(([end]) => px < end)[1];
      state.windSheltered = shelteredAt(px);
      if (!discovered.has(state.location)) {
        discovered.add(state.location);
        emit('arrive', state.location);
      }
      state.actions = {
        interact: interaction(nearest),
        eat: action('Eat a ration', { food: 1 }, state.player.hunger >= 96 ? 'You are full.' : ''),
        ward: action('Raise a flare', { wood: 1 }, state.ward > 0 ? 'Your flare is burning.' : ''),
        axe: action('Swing ice axe', {}, state.axeCooldown > 0 ? 'Recovering your swing.' : ''),
        shelter: action(state.shelter ? 'Windbreak built' : 'Build windbreak', { wood: 3, stone: 2 }, state.shelter ? 'The camp is sheltered.' : nearCamp ? '' : 'Return to camp to build.'),
        wrap: action(state.wrap ? 'Lining fitted' : 'Fit coat lining', { scrap: 2 }, state.wrap ? 'The lining slows heat loss.' : nearCamp ? '' : 'Return to camp to fit the lining.'),
        rest: restAction(),
        repair: repairAction(entity('beacon')),
      };

      const context = state.actions.interact;
      state.prompt = nearest ? context.enabled ? `${nearest.name}  ·  ${context.label}` : `${nearest.name}  ·  ${context.hint}` : '';
      if (state.mode === 'won') state.objective = 'Rescue reached the pass';
      else if (state.nightsSurvived === 5) state.objective = 'Finish the beacon on Relay Ridge';
      else if (state.repair === 3) state.objective = `Hold out until rescue · ${5 - state.nightsSurvived} ${state.nightsSurvived === 4 ? 'night' : 'nights'} to go`;
      else if (state.phase === 'night' && state.day === 1) state.objective = 'Stay by the fire or keep a flare ready';
      else if (state.day === 1 && state.time < 12 && entity('hut').available) state.objective = 'Click the hut to walk over and search it';
      else if (state.day === 1 && !state.shelter && state.phase === 'day') {
        const materials = state.inventory.wood >= 3 && state.inventory.stone >= 2;
        state.objective = materials ? 'Open your camp kit [B] to build a windbreak' : 'Gather 3 wood and 2 stone for a windbreak';
      } else state.objective = 'Follow the trail east and repair the beacon';
    }

    function gather(item) {
      for (const [key, count] of Object.entries(item.loot)) state.inventory[key] += count;
      item.available = false;
      if (item.kind !== 'hut') item.active = false;
      if (item.renewable) item.refillAt = state.time + item.renewable;
      emit('gather', `+ ${suppliesText(item.loot)}`, item.x, { kind: item.kind });
    }

    function win() {
      state.mode = 'won';
      state.reason = 'The beacon answered. Help reached the pass.';
      state.player.moving = false;
      state.resting = false;
      destination = null;
      emit('win', 'Rescue has reached the pass.');
    }

    function repairBeacon() {
      const repair = REPAIRS[state.repair];
      pay(repair.cost);
      state.repair += 1;
      const message = state.repair === 3 && state.nightsSurvived === 5 ? 'Mayday transmitted. Rescue has your position.' : repair.message;
      emit('repair', message, entity('beacon').x, { stage: state.repair });
      if (state.repair === 3 && state.nightsSurvived === 5) win();
    }

    function interact(item) {
      if (!interaction(item).enabled) return false;
      switch (item.kind) {
        case 'fire':
          pay({ wood: 1 });
          state.fuel = Math.min(100, state.fuel + 34);
          emit('fire', 'Dry wood catches. The fire burns brighter.', FIRE_X);
          break;
        case 'beacon':
          repairBeacon();
          break;
        case 'shelter':
          toggleRest();
          break;
        default:
          gather(item);
      }
      return true;
    }

    function toggleRest() {
      state.resting = !state.resting;
      if (state.resting) {
        destination = null;
        state.player.moving = false;
        emit('rest', 'You settle in beside the fire.');
      }
    }

    function act(name, targetId) {
      if (name === 'restart') {
        reset('playing');
        return true;
      }
      if (name === 'start' && state.mode === 'ready') {
        state.mode = 'playing';
        return true;
      }
      if (state.mode !== 'playing') return false;

      if (name === 'interact' || name === 'repair') {
        const item = name === 'repair' ? entity('beacon') : targetId ? entity(targetId) : state.nearest;
        const succeeded = interact(item);
        if (succeeded) updateInterface();
        return succeeded;
      }

      const details = state.actions[name];
      if (!details || !details.enabled) return false;
      pay(details.cost);
      switch (name) {
        case 'eat':
          state.player.hunger = Math.min(100, state.player.hunger + 38);
          state.player.health = Math.min(100, state.player.health + 4);
          emit('eat', 'You eat a ration.');
          break;
        case 'ward':
          state.ward = 7;
          emit('ward', 'You raise a burning flare.');
          break;
        case 'axe': {
          state.axeCooldown = 1.65;
          state.player.strike = 0.36;
          const close = state.wolves.find(wolf => wolf.mode !== 'retreat' && Math.abs(wolf.x - state.player.x) <= 70);
          if (close) {
            state.player.dir = Math.sign(close.x - state.player.x) || state.player.dir;
            retreat(close, 2.45, state.player.dir);
            emit('axe', 'Your swing drives the wolf back.', close.x);
          } else {
            emit('axe', 'The ice axe cuts through the air.');
          }
          break;
        }
        case 'shelter':
          state.shelter = true;
          entity('windbreak').active = true;
          emit('build', 'Windbreak built. Camp holds its heat longer.', entity('windbreak').x, { kind: 'shelter' });
          break;
        case 'wrap':
          state.wrap = true;
          emit('build', 'Coat lined. You lose heat more slowly.');
          break;
        case 'rest':
          toggleRest();
          break;
        default:
          return false;
      }
      updateInterface();
      return true;
    }

    function walkTo(x, targetId) {
      if (state.mode !== 'playing' || !Number.isFinite(x)) return false;
      state.resting = false;
      const item = targetId && entity(targetId);
      if (item && inReach(item)) {
        destination = null;
        state.player.moving = false;
        return act('interact', item.id);
      }
      destination = { x: clamp(item ? item.x : x, 0, LIMIT), item: item || null };
      return true;
    }

    function movement(dt, input) {
      const player = state.player;
      const direction = Number(Boolean(input.right)) - Number(Boolean(input.left));
      if (input.left || input.right) {
        destination = null;
        state.resting = false;
      }

      const windResistance = shelteredAt(player.x) ? 1 : 1 - state.blizzard * 0.20;
      const speed = STRIDE * windResistance * (player.warmth < 14 ? 0.85 : 1) * (player.hunger < 10 ? 0.86 : 1);
      let dx = direction * speed * dt;
      if (destination) dx = clamp(destination.x - player.x, -speed * dt, speed * dt);
      const xBefore = player.x;
      player.x = clamp(player.x + dx, 0, LIMIT);
      player.moving = Math.abs(player.x - xBefore) > 0.001;
      if (player.moving) player.dir = Math.sign(dx);

      if (destination && (Math.abs(player.x - destination.x) < 0.05 || destination.item && inReach(destination.item))) {
        const item = destination.item;
        destination = null;
        if (item) interact(item);
      }
    }

    function spawnWolves() {
      const x = state.player.x;
      let side = state.day % 2 ? -1 : 1;
      if (Math.abs(x - FIRE_X) > 156) side = x < FIRE_X ? -1 : 1;
      if (x < 380) side = 1;
      if (x > LIMIT - 380) side = -1;

      const addWolf = (spawnSide, offset) => {
        const spawnX = clamp(x + spawnSide * offset, 25, LIMIT - 25);
        state.wolves.push({ x: spawnX, dir: -spawnSide, side: spawnSide, mode: 'approach', cue: 0, timer: 0, target: x });
      };
      state.wolves = [];
      addWolf(side, 318);
      if (state.day === 3 || state.day === 5) {
        const secondSide = x < 520 || x > LIMIT - 520 ? side : -side;
        addWolf(secondSide, 510);
      }
    }

    function advanceTime(dt) {
      state.time += dt;
      const before = state.phase;
      const local = state.time >= FINAL_DAWN ? 61 + clamp(state.time - FINAL_DAWN, 0, DAY_LENGTH - 61) : state.time % DAY_LENGTH;
      state.day = Math.min(5, Math.floor(state.time / DAY_LENGTH) + 1);
      state.progress = local / DAY_LENGTH;
      let start = 0;
      let end = 28;
      if (local >= 61) {
        state.phase = 'dawn';
        start = 61;
        end = DAY_LENGTH;
      } else if (local >= 38) {
        state.phase = 'night';
        start = 38;
        end = 61;
      } else if (local >= 28) {
        state.phase = 'dusk';
        start = 28;
        end = 38;
      } else {
        state.phase = 'day';
      }
      state.phaseRemaining = Math.max(0, end - local);
      state.phaseProgress = clamp((local - start) / (end - start), 0, 1);
      state.nightsSurvived = state.day - 1 + Number(state.phase === 'dawn');

      const progress = state.phaseProgress;
      if (state.phase === 'day') state.light = 1;
      if (state.phase === 'dusk') state.light = 1 - 0.94 * progress;
      if (state.phase === 'night') state.light = 0.06;
      if (state.phase === 'dawn') state.light = 0.06 + 0.94 * progress;
      const front = BLIZZARD_FRONTS[state.day];
      const priorBlizzard = state.blizzard;
      const envelope = front ? clamp(Math.min(local-front[0], front[1]-local) / 8, 0, 1) : 0;
      state.blizzard = envelope * (.87 + .13 * Math.cos(state.time * .52));
      state.storm = clamp(WIND[state.day - 1] + 0.085 * Math.sin(state.time * 0.38) + (1 - state.light) * 0.12 + state.blizzard * .3, 0, 1);
      if (priorBlizzard <= .20 && state.blizzard > .20) {
        emit('weather', 'Blizzard coming in. Seek the windbreak or keep moving toward camp.');
      }

      if (state.phase !== before) {
        if (state.phase === 'dusk') emit('phase', 'Dusk. The wind is picking up.');
        if (state.phase === 'night') {
          spawnWolves();
          emit('danger', state.wolves.length > 1 ? 'More than one wolf is moving through the dark.' : 'A wolf is moving through the dark.');
        }
        if (state.phase === 'dawn') {
          state.resting = false;
          emit('phase', `Dawn. ${state.nightsSurvived} of 5 nights survived.`);
        }
      }
    }

    function retreat(wolf, seconds, direction) {
      wolf.mode = 'retreat';
      wolf.timer = seconds;
      wolf.dir = direction;
      wolf.cue = 0;
    }

    function wolfFireThreshold() {
      return 13 + state.day * 1.6;
    }

    function updateWolves(dt) {
      const px = state.player.x;
      for (const wolf of state.wolves) {
        const distance = Math.abs(px - wolf.x);
        const toward = Math.sign(px - wolf.x) || -wolf.side;
        const fireRepels = state.fuel >= wolfFireThreshold() && Math.abs(wolf.x - FIRE_X) <= 168;
        const flareRepels = state.ward > 0 && distance <= 225;
        if (state.phase !== 'night') {
          retreat(wolf, 2, wolf.x < FIRE_X ? -1 : 1);
          wolf.x += wolf.dir * 190 * dt;
          continue;
        }

        if ((fireRepels || flareRepels) && wolf.mode !== 'retreat') {
          retreat(wolf, flareRepels ? 3.6 : 1.6, fireRepels ? Math.sign(wolf.x - FIRE_X) || wolf.side : -toward);
        }

        if (wolf.mode === 'retreat') {
          wolf.x = clamp(wolf.x + wolf.dir * 156 * dt, 15, LIMIT - 15);
          wolf.timer -= dt;
          if (wolf.timer <= 0 && !fireRepels && !flareRepels) wolf.mode = 'approach';
        } else if (wolf.mode === 'approach') {
          wolf.dir = toward;
          const speed = 137 + (state.day - 1) * 12;
          wolf.x = clamp(wolf.x + wolf.dir * Math.min(distance, speed * dt), 15, LIMIT - 15);
          if (distance <= 105) {
            wolf.mode = 'windup';
            wolf.cue = 0;
            wolf.target = px;
            if (state.time - windupWarning > 2.5) {
              emit('danger', 'Wolf about to lunge. Move or raise a flare.', wolf.x);
              windupWarning = state.time;
            }
          }
        } else if (wolf.mode === 'windup') {
          wolf.cue += dt / (1.07 - state.day * 0.065);
          if (wolf.cue >= 1) {
            wolf.mode = 'strike';
            wolf.timer = 0.38;
            wolf.dir = Math.sign(wolf.target - wolf.x) || wolf.dir;
          }
        } else if (wolf.mode === 'strike') {
          wolf.x = clamp(wolf.x + wolf.dir * 369 * dt, 15, LIMIT - 15);
          wolf.timer -= dt;
          if (Math.abs(px - wolf.x) < 32 && invulnerable === 0) {
            state.player.health = Math.max(0, state.player.health - 13 - state.day * 2);
            state.player.hit = 0.45;
            invulnerable = 1.65;
            state.resting = false;
            emit('hurt', 'The wolf strikes.');
            retreat(wolf, 2.2, -toward);
            if (state.player.health === 0) lose('A wolf brought you down in the dark.');
          } else if (wolf.timer <= 0) {
            retreat(wolf, 1.65, -wolf.dir);
          }
        }
      }
      if (state.phase !== 'night') state.wolves = state.wolves.filter((wolf) => wolf.x > -30 && wolf.x < LIMIT + 30 && Math.abs(wolf.x - px) < 1040);
    }

    function lose(reason) {
      state.mode = 'lost';
      state.reason = reason;
      state.resting = false;
      state.player.moving = false;
      destination = null;
      emit('loss', reason);
    }

    function updateSurvival(dt) {
      const p = state.player;
      const gap = Math.abs(p.x - FIRE_X);
      const darkness = 1 - state.light;
      const protectedAtCamp = shelteredAt(p.x);
      const fireReach = state.shelter ? 148 : 126;
      const fireHeat = state.fuel > 0 && gap <= fireReach ? 5.55 * (0.42 + 0.58 * (1 - gap / fireReach)) * Math.min(1, state.fuel / 13) : 0;
      const exposure = (0.39 + state.storm * 0.52 + darkness * 1.8 + state.blizzard * 1.45) * (state.wrap ? 0.64 : 1) * (protectedAtCamp ? 0.42 : 1);
      const flareHeat = state.ward > 0 ? 0.8 : 0;
      state.fuel = Math.max(0, state.fuel - dt * (0.41 + state.storm * 0.19 + darkness * 0.15 + state.blizzard * 0.24) * (state.shelter ? 0.66 : 1));
      p.warmth = clamp(p.warmth + dt * (fireHeat + flareHeat - exposure), 0, 100);
      p.hunger = Math.max(0, p.hunger - dt * (0.52 + 0.13 * Number(p.moving) + 0.08 * darkness + (p.warmth < 26 ? 0.12 : 0)));

      if (state.resting && state.fuel < wolfFireThreshold() + 1) {
        state.resting = false;
        emit('rest', 'You wake as the fire burns low.');
      }

      const coldDamage = p.warmth < 20 ? (20 - p.warmth) * 0.14 : 0;
      const hungerDamage = p.hunger === 0 ? 1.6 : 0;
      const recovery = p.warmth >= 78 && p.hunger >= 42 && fireHeat > 2 ? state.resting ? 0.86 : 0.38 : 0;
      p.health = clamp(p.health + dt * (recovery - coldDamage - hungerDamage), 0, 100);
      if (p.health === 0) lose(coldDamage ? 'The cold overtook you before rescue arrived.' : 'Hunger left you too weak to go on.');

      for (const item of state.entities) {
        if (state.time >= item.refillAt) {
          item.refillAt = Infinity;
          item.available = true;
          item.active = true;
        }
      }
    }

    function step(dt, input = {}) {
      if (state.mode !== 'playing' || !Number.isFinite(dt) || dt <= 0) return;
      let remaining = dt;
      while (remaining > 0.000001 && state.mode === 'playing') {
        const frame = Math.min(remaining, 1 / 30);
        remaining -= frame;
        movement(frame, input);
        if (state.mode !== 'playing') break;
        const seconds = frame * (state.resting ? 3.2 : 1);
        advanceTime(seconds);
        state.ward = Math.max(0, state.ward - seconds);
        invulnerable = Math.max(0, invulnerable - seconds);
        state.player.hit = Math.max(0, state.player.hit - seconds);
        state.player.strike = Math.max(0, state.player.strike - seconds);
        state.axeCooldown = Math.max(0, state.axeCooldown - seconds);
        updateWolves(seconds);
        if (state.mode !== 'playing') break;
        updateSurvival(seconds);
        if (state.mode === 'playing' && state.nightsSurvived === 5 && state.repair === 3) win();
      }
      updateInterface();
    }

    reset('ready');
    return { state, step, act, walkTo };
  }

  window.EmberSim = Object.freeze({ create });
}());
