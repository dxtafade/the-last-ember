window.EmberEffects = (() => {
  const WIDTH = 1280, HEIGHT = 720;
  const wrap = (x, n) => ((x % n) + n) % n;
  const random = seed => {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };

  let lastX, lastClock = 0, lastStep, footprints = [];
  function update(v) {
    const { player, time } = v.state;
    if (time < lastClock || v.state.mode === 'ready') {
      footprints = [];
      lastX = lastStep = undefined;
    }
    lastClock = time;
    if (player.moving && lastX !== undefined && Math.abs(player.x - (lastStep ?? lastX)) > 15) {
      footprints.push({ x: player.x, dir: player.dir, time: v.time, offset: footprints.length % 2 });
      if (footprints.length > 54) footprints.shift();
      lastStep = player.x;
    }
    lastX = player.x;
  }

  function oval(ctx, x, y, rx, ry, angle, color) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function glow(ctx, x, y, radius, center, mid, color = 'rgba(244,154,71,0)') {
    const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, center);
    g.addColorStop(.36, mid);
    g.addColorStop(1, color);
    ctx.fillStyle = g;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  function cloud(ctx, x, y, rx, ry, alpha, warm) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, ry / rx);
    const color = warm ? '243,184,144' : '180,210,220';
    const fog = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    fog.addColorStop(0, 'rgba(' + color + ',' + alpha + ')');
    fog.addColorStop(.44, 'rgba(' + color + ',' + alpha * .54 + ')');
    fog.addColorStop(1, 'rgba(' + color + ',0)');
    ctx.fillStyle = fog;
    ctx.fillRect(-rx, -rx, rx * 2, rx * 2);
    ctx.restore();
  }

  function aurora(ctx, view) {
    const night = 1 - view.light;
    if (night < .61) return;
    const t = view.reducedMotion ? 0 : view.time;
    const amplitude = (night - .61) / .39 * (1 - view.state.storm * .44);
    for (let band = 0; band < 2; band++) {
      const step = 5;
      for (let x = -90; x < WIDTH + 80; x += step) {
        const p = (x + view.camera * .055 + band * 110) / WIDTH;
        const arch = 139 - Math.sin(p * 3.8 + .4) * 34 + Math.sin(p * 12 - t * .09) * 23 + band * 28;
        const height = (23 + 17 * Math.sin(p * 19 + t * .16) ** 2) * (band ? .81 : 1.15);
        const strength = amplitude * (.46 + Math.sin(p * 11 + t * .14) * .32) *
          Math.max(0, Math.sin((p * .85 + .10) * Math.PI));
        const fibers = .76 + random(x + band * 13) * .24;
        const alpha = Math.max(0, strength * fibers * (band ? .24 : .42));
        const color = band ? '94,143,188' : '97,211,172';
        const strip = ctx.createLinearGradient(0, arch - height, 0, arch + 13);
        strip.addColorStop(0, 'rgba(' + color + ',0)');
        strip.addColorStop(.72, 'rgba(' + color + ',' + alpha * .36 + ')');
        strip.addColorStop(.88, 'rgba(' + color + ',' + alpha + ')');
        strip.addColorStop(1, 'rgba(' + color + ',0)');
        ctx.fillStyle = strip;
        ctx.fillRect(x, arch - height, step + .6, height + 13);
      }
    }
  }

  function sky(ctx, view) {
    const t = view.reducedMotion ? 0 : view.time;
    const warm = view.state.phase === 'dusk' || view.state.phase === 'dawn';
    if (warm) {
      const alpha = Math.sin(view.light * Math.PI);
      cloud(ctx, 218 - view.camera * .08, 284, 700, 180, .54 * alpha, true);
    }
    if (view.state.mode === 'won') {
      cloud(ctx, 866, 197, 505, 120, .36, true);
      cloud(ctx, 338, 149, 375, 47, .19, true);
    }
    aurora(ctx, view);
    cloud(ctx, 302 + Math.sin(t * .045) * 74, 193, 450, 34, .28 * view.light + .07, false);
    cloud(ctx, 1020 - Math.sin(t * .035) * 96, 247, 340, 39, .24 * view.light + .08, false);
  }

  function before(ctx, view) {
    update(view);
    const { state, camera } = view;
    const night = 1 - view.light;
    const t = view.reducedMotion ? 0 : view.time;
    const fog = .11 + state.storm * .16;
    cloud(ctx, 319 + Math.sin(t * .1) * 114, 440, 516, 24, fog, false);
    cloud(ctx, 941 + Math.sin(t * .07) * 113, 465, 516, 41, fog * .81, false);

    for (const mark of footprints) {
      const life = Math.max(0, 1 - (view.time - mark.time) / 17);
      if (!life) continue;
      const x = mark.x - camera, y = EmberLand.ground(mark.x) + 4 + mark.offset * 4;
      oval(ctx, x + 1, y + 1, 4, 1.4, -.17, 'rgba(225,236,221,' + life * .28 + ')');
      oval(ctx, x, y, 3.4, 1.35, -.16 * mark.dir, 'rgba(53,79,96,' + life * .43 + ')');
    }

    // A shallow directional cast shadow anchors the buildings to the snow shelf.
    for (const entity of state.entities) {
      const x = entity.x - camera;
      if (!entity.active || x < -130 || x > WIDTH + 130) continue;
      const y = EmberLand.ground(entity.x);
      const length = { hut: 99, shelter: 44, beacon: 91 }[entity.kind];
      if (!length) continue;
      ctx.beginPath();
      ctx.moveTo(x - length * .30, y - 1);
      ctx.lineTo(x + length * .28, y - 1);
      ctx.lineTo(x + length * 1.05, y + 10);
      ctx.lineTo(x + length * .54, y + 13);
      ctx.closePath();
      ctx.fillStyle = 'rgba(36,57,72,' + (.24 - night * .12) + ')';
      ctx.fill();
    }

    const fire = state.entities.find(item => item.kind === 'fire');
    const x = fire.x - camera, y = EmberLand.ground(fire.x);
    if (state.fuel > 0 && x > -220 && x < WIDTH + 220) {
      const strength = (night * .56 + .23) * Math.min(1, .35 + state.fuel / 80);
      cloud(ctx, x, y + 2, 210, 13, strength, true);
      cloud(ctx, x - 54, y - 12, 175, 20, strength * .34, true);
    }
  }

  function coals(ctx, x, y, t, strength, wind, moving) {
    for (let i = 0; i < 12; i++) {
      const age = wrap(t * (.24 + random(i + 7) * .11) + i * .618, 1);
      const drift = age * age * (22 + wind * 125) + Math.sin(age * 7 + i) * 10;
      const sx = x + drift + (random(i + 53) - .5) * 15, sy = y - age * (55 + random(i) * 54);
      const a = (1 - age) ** 1.4 * strength;
      oval(ctx, sx, sy, 1 + a * 1.2, .6 + a * .25, -.55, 'rgba(255,171,77,' + a + ')');
    }
    if (moving) return;
    for (let i = 0; i < 12; i++) {
      const age = wrap(t * (.22 + random(i + 8) * .09) + i * .617, 1);
      const radius = 3 + age * 20;
      const xDrift = age * (11 + wind * 82) + Math.sin(t * 1.6 + i) * (3 + age * 15);
      const smokeColor = 'rgba(138,162,165,' + Math.sin(age * Math.PI) * (1 - age) * .24 + ')';
      oval(ctx, x + xDrift, y - 9 - age * 104, radius, radius * .52, -.28, smokeColor);
    }
  }

  function snow(ctx, view) {
    const { storm, blizzard } = view.state;
    const t = view.reducedMotion ? 0 : view.time;
    for (let depth = 0; depth < 3; depth++) {
      const density = Math.round((depth === 2 ? 29 : 61) + storm * 30 + blizzard * (depth === 0 ? 74 : 26));
      ctx.beginPath();
      for (let i = 0; i < density; i++) {
        const seed = i + depth * 247;
        const grit = random(seed + 753);
        const gust = 1 + blizzard * .20 * Math.sin(t*.77 + depth);
        const x = wrap(random(seed+5)*(WIDTH+64) + view.windTravel*(1+depth*.46)*(.7+grit*.5)
          + Math.sin(t*.83 + seed)*blizzard*8 - view.camera*(.08+depth*.15), WIDTH+64) - 32;
        const y = wrap(random(seed+94)*(HEIGHT+20) + t*(13+depth*17)*(.72+grit*.56), HEIGHT+20)-10;
        const length = (1+grit*2.2+storm*4+blizzard*17)*(.46+depth*.41);
        ctx.moveTo(x,y);
        ctx.lineTo(x-length*(.6+storm+blizzard)*gust,y-length*.50);
      }
      ctx.strokeStyle='rgba(223,240,241,'+(.19+depth*.09+storm*.15+blizzard*.16)+')';
      ctx.lineWidth=.54+depth*.53;
      ctx.lineCap='round';
      ctx.stroke();
    }
  }

  function draw(ctx, view) {
    const { state, camera } = view;
    const t = view.reducedMotion ? 0.5 : view.time;
    const night = 1 - view.light;
    ctx.save();
    const whiteout = state.blizzard * (state.mode === 'won' ? Math.max(0,1-view.rescueTime/4) : 1);
    const dusk = ctx.createLinearGradient(0,32,0,615);
    dusk.addColorStop(0,'rgba(9,21,48,' + night*.26 + ')');
    dusk.addColorStop(.56,'rgba(9,22,49,' + night*.43 + ')');
    dusk.addColorStop(1,'rgba(11,29,47,' + night*.20 + ')');
    ctx.fillStyle=dusk;
    ctx.fillRect(0,0,WIDTH,HEIGHT);
    if(whiteout>.01){
      const haze=ctx.createLinearGradient(0,76,0,542);
      haze.addColorStop(0,'rgba(191,217,223,'+whiteout*.23+')');
      haze.addColorStop(.48,'rgba(196,225,231,'+whiteout*.48+')');
      haze.addColorStop(1,'rgba(167,203,213,'+whiteout*.13+')');
      ctx.fillStyle=haze;
      ctx.fillRect(0,0,WIDTH,HEIGHT);
      for(let bank=0;bank<5;bank++){
        const drift=wrap((bank*337+t*(34+bank*4)),WIDTH+660)-290;
        cloud(ctx,drift,301+bank*52,465,26+bank*9,whiteout*.32,false);
      }
    }
    const rim = ctx.createRadialGradient(646, 376, 268, 645, 376, 785);
    rim.addColorStop(0, 'rgba(11,30,44,0)');
    rim.addColorStop(1, 'rgba(5,20,37,' + (.30 + night * .33) + ')');
    ctx.fillStyle = rim;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    const fire = state.entities.find(item => item.kind === 'fire');
    const x = fire.x - camera, y = EmberLand.ground(fire.x) - 17;
    if (state.fuel > 0 && x > -255 && x < WIDTH + 255) {
      const size = (155 + state.fuel * .43 + Math.sin(t * 6) * 7) * (.68 + night * .32);
      cloud(ctx, x+8, y+20, size*1.24, 12, night*.32, true);
      glow(ctx, x, y, size, 'rgba(255,183,84,' + (.27 + night * .41) + ')',
        'rgba(233,124,50,' + (.10 + night * .21) + ')');
      coals(ctx, x, y, t, .95, state.storm, false);
    }
    for (const wolf of state.wolves) {
      if (wolf.mode !== 'windup' && wolf.mode !== 'strike') continue;
      const wx = wolf.x - camera, wy = EmberLand.ground(wolf.x);
      cloud(ctx, wx, wy - 7, 46, 10, .18 + (wolf.cue || 0) * .20, true);
      glow(ctx,wx+wolf.dir*32,wy-31,13,'rgba(255,171,101,.50)','rgba(228,126,81,.11)');
    }
    const player = state.player;
    const px = player.x - camera, py = EmberLand.ground(player.x);
    if (state.ward > 0) {
      const tx = px + player.dir * 24, ty = py - 76;
      glow(ctx, tx, ty, 106 + Math.sin(t * 17) * 7, 'rgba(255,210,122,.70)', 'rgba(255,127,57,.31)');
      cloud(ctx, px+player.dir*17, py+3, 111, 9, night*.28, true);
      coals(ctx, tx, ty + 4, t * 1.23, .84, state.storm, true);
    }
    if (state.repair === 3) {
      const x = 2320 - camera + 2, y = EmberLand.ground(2320) - 154;
      const pulse = .58 + Math.sin(t * 3) * .22;
      glow(ctx, x, y, 20 + night * 28, 'rgba(255,217,129,' + pulse + ')', 'rgba(246,152,62,.15)');
    }
    if (player.warmth < 35 && !view.reducedMotion) {
      const tension = (35 - player.warmth) / 35;
      const breath = wrap(t * .74, 1);
      cloud(ctx, px + player.dir * (11 + breath * 18), py - 50 - breath * 7, 5 + breath * 13, 2 + breath * 4, (1 - breath) * tension * .58, false);
    }
    snow(ctx, view);
    ctx.restore();
  }

  return { before, draw, sky };
})();
