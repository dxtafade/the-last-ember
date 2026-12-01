(function () {
  "use strict";

  let context;
  let master;
  let wind;
  let windFilter;
  let hearth;
  let noise;
  let volumeLevel = 0.6;
  let lastEvent = 0;
  let lastTime = 0;
  let nextStep = 0;
  let nextMix = 0;
  let previousPaused = false;

  function smooth(node, target, duration = 0.11) {
    const time = context.currentTime;
    node.cancelScheduledValues(time);
    node.setTargetAtTime(target, time, duration);
  }

  function buffer(seconds, sample) {
    const samples = Math.ceil(context.sampleRate * seconds);
    const result = context.createBuffer(1, samples, context.sampleRate);
    const data = result.getChannelData(0);
    for (let index = 0; index < samples; index++) data[index] = sample(index);
    return result;
  }

  function loop(sampleBuffer, type, frequency) {
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    source.buffer = sampleBuffer;
    source.loop = true;
    filter.type = type;
    filter.frequency.value = frequency;
    gain.gain.value = 0;
    source.connect(filter).connect(gain).connect(master);
    source.start();
    return { filter, gain: gain.gain };
  }

  function unlock() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    if (!context) {
      context = new Audio();
      master = context.createGain();
      master.gain.value = volumeLevel;
      master.connect(context.destination);

      noise = buffer(2, () => Math.random() * 2 - 1);
      const outside = loop(noise, "lowpass", 310);
      wind = outside.gain;
      windFilter = outside.filter.frequency;
      let grain = 0;
      let pop = 0;
      const fire = buffer(7, index => {
        if (Math.random() < 0.00068) pop = 0.18 + Math.random() * 0.48;
        pop *= 0.961;
        grain = grain * 0.94 + (Math.random() * 2 - 1) * 0.06;
        const seam = Math.min(1, index / 341, (context.sampleRate * 7 - index) / 341);
        return seam * (grain * 0.11 + (Math.random() * 2 - 1) * pop);
      });
      hearth = loop(fire, "lowpass", 2700).gain;
    }
    if (context.state === "suspended") context.resume().catch(() => {});
  }

  function volume(value) {
    const next = Number(value);
    if (!Number.isFinite(next)) return volumeLevel;
    volumeLevel = Math.max(0, Math.min(1, next));
    if (master) smooth(master.gain, volumeLevel, 0.08);
    return volumeLevel;
  }

  function note(frequency, end, duration, loudness, delay = 0, shape = "sine") {
    const at = context.currentTime + delay;
    const source = context.createOscillator();
    const envelope = context.createGain();
    source.type = shape;
    source.frequency.setValueAtTime(frequency, at);
    source.frequency.exponentialRampToValueAtTime(end, at + duration);
    envelope.gain.setValueAtTime(0.001, at);
    envelope.gain.exponentialRampToValueAtTime(loudness, at + Math.min(0.09, duration * 0.3));
    envelope.gain.exponentialRampToValueAtTime(0.001, at + duration);
    source.connect(envelope).connect(master);
    source.start(at);
    source.stop(at + duration + 0.01);
  }

  function burst(frequency, finish, duration, loudness) {
    const at = context.currentTime;
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const envelope = context.createGain();
    source.buffer = noise;
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(frequency, at);
    filter.frequency.exponentialRampToValueAtTime(finish, at + duration);
    filter.Q.value = 0.61;
    envelope.gain.setValueAtTime(0.001, at);
    envelope.gain.exponentialRampToValueAtTime(loudness, at + 0.018);
    envelope.gain.exponentialRampToValueAtTime(0.001, at + duration);
    source.connect(filter).connect(envelope).connect(master);
    source.start(at, Math.random(), duration + 0.01);
  }

  function playEvent(event) {
    switch (event.type) {
      case "gather":
        burst(1050, 480, 0.13, 0.12);
        note(392, 335, 0.16, 0.045, 0.015, "triangle");
        break;
      case "eat":
        burst(440, 620, 0.12, 0.09);
        break;
      case "fire":
      case "ward":
        burst(390, 1160, 0.39, 0.22);
        note(101, 63, 0.29, 0.062);
        break;
      case "build":
        burst(205, 520, 0.20, 0.20);
        note(179, 88, 0.18, 0.093, 0.08, "triangle");
        break;
      case "repair":
        note(330, 327, 0.30, 0.12, 0, "triangle");
        note(494, 492, 0.36, 0.072, 0.11);
        if (event.details?.stage === 3) {
          burst(1560, 420, 0.45, 0.10);
          note(659, 659, 0.72, 0.086, 0.27, "sine");
        }
        break;
      case "weather":
        burst(490, 282, 0.89, 0.21);
        break;
      case "danger":
        note(154, 198, 0.52, 0.15, 0, "triangle");
        note(229, 153, 0.49, 0.09, 0.33, "triangle");
        break;
      case "axe":
        burst(1100, 290, 0.19, 0.16);
        note(154, 67, 0.15, 0.058, 0.025, "triangle");
        break;
      case "hurt":
        burst(360, 140, 0.23, 0.36);
        note(88, 44, 0.20, 0.10);
        break;
      case "win":
        note(48, 67, 2.1, 0.14, 0.10, "triangle");
        note(68, 44, 2.6, 0.12, 1.78, "triangle");
        note(261.6, 261.6, 0.95, 0.09, 1.33, "triangle");
        note(392, 392, 0.95, 0.085, 1.47, "triangle");
        note(523.2, 523.2, 1.08, 0.075, 1.62);
        break;
      case "loss":
        note(140, 69, 0.85, 0.14, 0, "triangle");
        break;
    }
  }

  function update(state, paused = false) {
    if (!context || context.state !== "running") return;
    const now = context.currentTime;
    if (now >= nextMix || previousPaused !== paused) {
      const storm = state.storm || 0;
      const gust = (1 + Math.sin(now * 0.52) * Math.sin(now * 0.27)) * 0.5;
      const fire = state.entities.find(item => item.kind === "fire");
      const distance = Math.abs(state.player.x - fire.x);
      const proximity = Math.max(0, 1 - distance / 340);
      smooth(wind, (0.18 + 0.40 * storm + gust * 0.20) * (paused ? 0.36 : 1));
      smooth(windFilter, 260 + 340 * storm + 140 * gust, 0.18);
      smooth(hearth, 0.76 * ((state.fuel || 0) / 100) * proximity * (paused ? 0.3 : 1));
      nextMix = now + 0.2;
      previousPaused = paused;
    }
    if (!paused && state.mode === "playing" && state.player.moving && now >= nextStep) {
      const stride = 280 + Math.random() * 150;
      burst(stride * 1.5, stride * 0.7, 0.15, 0.165);
      nextStep = now + 0.27 + Math.random() * 0.035;
    }
    if (state.time < lastTime) lastEvent = 0;
    lastTime = state.time;
    for (const event of state.events || []) {
      if (event.id <= lastEvent) continue;
      if (state.time - event.time < 0.8) playEvent(event);
      lastEvent = event.id;
    }
  }

  window.EmberAudio = { unlock, update, volume };
}());
