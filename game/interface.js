(function () {
  "use strict";

  const phaseNames = { day: "Daylight", dusk: "Dusk", night: "Nightfall", dawn: "Dawn" };
  const recipeNames = ["shelter", "wrap", "rest"];
  const materialNames = ["wood", "stone", "food", "scrap"];
  const warningTypes = new Set(["warning", "danger", "hurt", "loss", "weather"]);
  const warmTypes = new Set(["fire", "build", "repair", "ward", "win", "axe"]);
  const shownTypes = new Set(["gather", "fire", "build", "repair", "ward", "danger", "hurt", "phase", "eat", "message", "rest", "arrive", "axe", "weather"]);
  const volumeKey = "last-ember-volume";

  function text(node, value) {
    const next = String(value);
    if (node.textContent !== next) node.textContent = next;
  }

  function counter(node, value) {
    text(node, Math.round(value ?? 0));
  }

  function attribute(node, name, value) {
    const next = String(value);
    if (node.getAttribute(name) !== next) node.setAttribute(name, next);
  }

  function level(node, value) {
    const next = String(Math.max(0, Math.min(1, value || 0)));
    if (node.style.getPropertyValue("--level") !== next) node.style.setProperty("--level", next);
  }

  function savedVolume() {
    try {
      const stored = localStorage.getItem(volumeKey);
      const value = stored === null ? 60 : Number(stored);
      return Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 60;
    } catch {
      return 60;
    }
  }

  function mount(stage, dispatch) {
    const find = selector => stage.querySelector(selector);
    const field = find("#field-ui");
    const menus = find("#menu-layer");
    const panels = {
      craft: find("#kit-panel"),
      help: find("#guide-panel"),
      pause: find("#pause-panel"),
      outcome: find("#outcome-panel")
    };
    const elements = {
      brief: find("#brief"),
      objectiveArea: find("#objective-area"),
      objective: find("#objective"),
      location: find("#location"),
      dayCount: find("#day-count"),
      phase: find("#clock-phase"),
      weather: find("#weather-warning"),
      needle: find("#clock-needle"),
      progress: find("#day-track"),
      route: find("#route-profile"),
      routePin: find("#route-player"),
      routeRelay: find("#route-relay"),
      contextCost: find("#context-cost"),
      beaconCount: find("#beacon-count"),
      beaconPips: [...stage.querySelectorAll(".beacon-pips i")],
      fuelValue: find("#fuel-value"),
      fuelTrack: find("#fuel-track"),
      context: find("#context-action"),
      contextLabel: find("#context-label"),
      restNotice: find("#rest-notice"),
      touch: find("#touch-movement"),
      toast: find("#toast"),
      pauseTitle: find("#pause-title"),
      resume: find("#resume-button"),
      kit: find(".kit-button"),
      outcomeTitle: find("#outcome-title"),
      outcomeReason: find("#outcome-reason"),
      restart: find("#restart-button"),
      volume: find("#volume"),
      volumeValue: find("#volume-value")
    };
    const controls = Object.fromEntries(
      ["interact", "eat", "ward", "axe"].map(action => [action, find(`.controls [data-action="${action}"]`)])
    );
    const gauges = Object.fromEntries(
      [...stage.querySelectorAll("[data-gauge]")].map(node => [
        node.dataset.gauge, { node, value: node.querySelector(".gauge-value") }
      ])
    );
    const pack = Object.fromEntries(
      materialNames.map(name => [name, find(`[data-count="${name}"]`)])
    );
    const recipes = Object.fromEntries(recipeNames.map(action => {
      const row = find(`[data-recipe="${action}"]`);
      return [action, {
        row,
        button: row.querySelector("button"),
        materials: [...row.querySelectorAll("[data-material]")],
        cost: row.querySelector(".recipe-cost"),
        hint: row.querySelector(".recipe-hint")
      }];
    }));

    const routeX = x => 8 + x * 184 / 3000;
    const routeY = x => 8 + (EmberLand.ground(x) - 492) * .30;
    const samples = Array.from({ length: 51 }, (_, i) => i * 60);
    find("#route-ground").setAttribute("d", samples.map((x, i) =>
      `${i ? 'L' : 'M'}${routeX(x)} ${routeY(x)}`).join(' '));
    const campX = routeX(1300), campY = routeY(1300);
    const relayX = routeX(2320), relayY = routeY(2320);
    find("#route-camp").setAttribute("d", `M${campX} ${campY}l4 -6 4 6z`);
    elements.routeRelay.setAttribute("d", `M${relayX} ${relayY - 1}v-7m-3 0h6m-4 2h2`);

    const kitProgress = find("#kit-progress");
    const kitSteps = [...stage.querySelectorAll(".kit-steps i")];

    let lastMode = stage.dataset.mode || "ready";
    let state = { mode: lastMode };
    let openMenu = "";
    let focusBeforeMenu = null;
    let lastEventId = 0;
    let lastTime = 0;
    let toastUntil = 0;
    let movementPointer = null;

    function setVolume(value) {
      elements.volume.value = value;
      text(elements.volumeValue, `${value}%`);
      window.EmberAudio?.volume(value / 100);
    }

    function setMenu(name) {
      if (openMenu === name) return;
      if (!openMenu && name) focusBeforeMenu = document.activeElement;
      openMenu = name;
      menus.hidden = !name;
      menus.dataset.menu = name;
      field.inert = Boolean(name);
      for (const [key, panel] of Object.entries(panels)) panel.hidden = key !== name;
      attribute(elements.kit, "aria-expanded", name === "craft");
      if (name) {
        panels[name].querySelector("button:not(:disabled), input").focus({ preventScroll: true });
      } else if (focusBeforeMenu instanceof HTMLElement && !focusBeforeMenu.closest("[hidden]")) {
        focusBeforeMenu.focus({ preventScroll: true });
        focusBeforeMenu = null;
      }
    }

    function command(action) {
      window.EmberAudio?.unlock();
      if (action === "close") {
        if (openMenu !== "outcome") setMenu("");
      } else if (action === "pause" || action === "settings") {
        if (openMenu === "outcome") return;
        text(elements.pauseTitle, state.mode === "playing" ? "Expedition paused" : "Sound settings");
        setMenu(openMenu ? "" : "pause");
      } else if (action === "help") {
        if (openMenu !== "outcome") setMenu(openMenu === "help" ? "" : "help");
      } else if (action === "craft") {
        if (state.mode === "playing") setMenu(openMenu === "craft" ? "" : "craft");
      } else if (action === "start" && state.mode === "ready") {
        setMenu("");
        dispatch(action);
      } else if (action === "restart" && (state.mode === "won" || state.mode === "lost")) {
        setMenu("");
        dispatch(action);
      } else if (recipeNames.includes(action) && openMenu === "craft") {
        if (!state.actions?.[action]?.enabled) return;
        if (action === "rest") setMenu("");
        dispatch(action);
        if (openMenu === "craft" && recipes[action].button.disabled) {
          const next = recipeNames.map(name => recipes[name].button).find(button => !button.disabled);
          (next || panels.craft.querySelector('[data-action="close"]')).focus({ preventScroll:true });
        }
      } else if (state.mode === "playing" && !openMenu &&
                 (["interact", "eat", "ward", "axe", "shelter", "wrap", "rest", "repair"].includes(action))) {
        dispatch(action);
      }
    }

    stage.addEventListener("click", event => {
      const button = event.target.closest("[data-action]");
      if (button && !button.disabled) command(button.dataset.action);
      else if (event.target === menus) command("close");
    });
    stage.addEventListener("keydown", event => {
      if (!openMenu || event.key !== "Tab") return;
      const targets = [...panels[openMenu].querySelectorAll("button:not(:disabled), input")];
      const index = targets.indexOf(document.activeElement);
      if (event.shiftKey && index <= 0) {
        event.preventDefault();
        targets.at(-1)?.focus();
      } else if (!event.shiftKey && (index < 0 || index === targets.length - 1)) {
        event.preventDefault();
        targets[0]?.focus();
      }
    });
    elements.touch.addEventListener("pointerdown", event => {
      const button = event.target.closest("[data-move]");
      if (!button || openMenu || state.mode !== "playing" || movementPointer !== null) return;
      event.preventDefault();
      movementPointer = event.pointerId;
      button.setPointerCapture(event.pointerId);
      dispatch(`move-${button.dataset.move}`);
    });
    for (const eventType of ["pointerup", "pointercancel", "lostpointercapture"]) {
      elements.touch.addEventListener(eventType, event => {
        if (event.pointerId !== movementPointer) return;
        movementPointer = null;
        dispatch("move-stop");
      });
    }
    elements.volume.addEventListener("input", () => {
      window.EmberAudio?.unlock();
      const value = Number(elements.volume.value);
      setVolume(value);
      try { localStorage.setItem(volumeKey, value); } catch { /* Private browsing may disable storage. */ }
    });
    setVolume(savedVolume());

    function updateToast(current) {
      if (current.time < lastTime) {
        lastEventId = 0;
        toastUntil = 0;
      }
      lastTime = current.time;
      const recent = (current.events || []).filter(event => event.id > lastEventId);
      if (recent.length) {
        lastEventId = recent.at(-1).id;
        const match = recent.findLast(event => shownTypes.has(event.type) && event.text);
        if (match) {
          text(elements.toast, match.text);
          elements.toast.dataset.event = match.type;
          elements.toast.dataset.tone = warningTypes.has(match.type) ? "warning" : warmTypes.has(match.type) ? "warm" : "cold";
          toastUntil = current.time + 3.5;
        }
      }
      elements.toast.hidden = current.mode !== "playing" || current.time >= toastUntil;
    }

    function update(current, rescueReady = false) {
      state = current;
      stage.dataset.mode = current.mode;
      const playing = current.mode === "playing";
      const ready = current.mode === "ready";
      elements.brief.hidden = !ready;
      const rescue = current.mode === "won" && !rescueReady;
      elements.objectiveArea.hidden = !playing && !rescue;
      const storm = playing && current.blizzard > .20;
      elements.weather.hidden = !storm;
      text(elements.weather, current.windSheltered ? "Blizzard · sheltered" : "Blizzard · heat and fuel falling faster");
      stage.dataset.blizzard = storm ? (current.windSheltered ? "sheltered" : "exposed") : "";
      elements.kit.disabled = !playing;
      elements.touch.hidden = !playing;
      text(elements.location, current.location || "Base Camp");
      text(elements.objective, rescue ? "Searchlight inbound · rescue has your signal" : current.objective || "Survive five nights.");
      text(elements.dayCount, `Day ${Math.min(current.day ?? 1, 5)} of 5`);
      text(elements.phase, phaseNames[current.phase] || phaseNames.day);
      elements.phase.dataset.phase = current.phase;
      const progress = current.progress || 0;
      attribute(elements.needle, "transform", `rotate(${Math.round(progress * 360)},25,25)`);
      attribute(elements.routePin, "cx", routeX(current.player.x).toFixed(2));
      attribute(elements.routePin, "cy", (routeY(current.player.x) + 3).toFixed(2));
      attribute(elements.route, "aria-label", `Trail position: ${current.location}`);
      elements.routeRelay.classList.toggle("online", current.repair === 3);
      level(elements.progress, progress);
      const repairs = current.repair || 0;
      text(elements.beaconCount, `${repairs} of 3 repairs`);
      elements.beaconPips.forEach((pip, index) => pip.classList.toggle("filled", index < repairs));

      for (const [name, gauge] of Object.entries(gauges)) {
        const value = Math.max(0, Math.min(100, current.player[name]));
        counter(gauge.value, value);
        attribute(gauge.node, "aria-valuenow", Math.round(value));
        gauge.node.classList.toggle("low", value < 26);
        level(gauge.node, value / 100);
      }
      for (const name of materialNames) counter(pack[name], current.inventory[name]);
      text(elements.fuelValue, `${Math.round(current.fuel ?? 0)}%`);
      level(elements.fuelTrack, (current.fuel ?? 0) / 100);

      const interaction = current.actions?.interact;
      const item = current.nearest;
      const verb = interaction?.enabled ? interaction.label : interaction?.hint;
      text(elements.contextLabel, verb || item?.name || "Interact");
      const price = interaction?.enabled ? Object.entries(interaction.cost) : [];
      text(elements.contextCost, price.map(([name, count]) => `${count} ${name}`).join(' + '));
      elements.contextCost.hidden = !price.length;
      attribute(elements.context, 'title', item?.name || 'Interact');
      attribute(elements.context, 'aria-label', item ? `${item.name}. ${verb || 'Interact'}` : 'Interact');
      elements.context.hidden = !playing || !current.nearest || !current.prompt || Boolean(current.resting);
      elements.context.disabled = current.actions?.interact?.enabled === false;
      elements.restNotice.hidden = !playing || !current.resting;
      for (const [name, button] of Object.entries(controls)) {
        const action = current.actions?.[name];
        button.disabled = !playing || action?.enabled === false;
        button.title = action?.hint || "";
      }
      const installed = Number(current.shelter) + Number(current.wrap);
      text(kitProgress, `${installed} of 2 upgrades fitted`);
      kitSteps.forEach((step,index) => step.classList.toggle('complete', index < installed));
      for (const name of recipeNames) {
        const action = current.actions?.[name];
        const recipe = recipes[name];
        if (!action) continue;
        const complete = name !== "rest" && current[name];
        const resourceShort = Object.entries(action.cost).some(([key, count]) => current.inventory[key] < count);
        recipe.row.dataset.state = complete ? "complete" : action.enabled ? "ready" : resourceShort ? "short" : "unavailable";
        if(name === "rest") text(recipe.button, current.resting ? "Wake up" : "Rest");
        else text(recipe.button, name === "shelter" ? (complete ? "Built" : "Build") : (complete ? "Fitted" : "Fit lining"));
        const showHint = !complete && !action.enabled && (!resourceShort || !action.hint.startsWith("Need "));
        recipe.hint.hidden = !showHint;
        text(recipe.hint, showHint ? action.hint : "");
        for (const chip of recipe.materials) {
          const material = chip.dataset.material;
          const owned = current.inventory[material];
          const price = action.cost[material];
          chip.hidden = complete;
          chip.classList.toggle("short", owned < price);
          const displayName = material[0].toUpperCase() + material.slice(1);
          text(chip.lastElementChild, `${owned}/${price} ${displayName}`);
          attribute(chip, "aria-label", `${displayName}: ${owned} in pack, ${price} required`);
        }
        recipe.cost.hidden = complete || !recipe.materials.length;
        recipe.button.disabled = !action.enabled;
      }
      updateToast(current);
      if (lastMode !== current.mode) {
        lastMode = current.mode;
        if (current.mode !== "won" && current.mode !== "lost") setMenu("");
      }
      if (openMenu !== "outcome" && (current.mode === "lost" || current.mode === "won" && rescueReady)) {
        const won = current.mode === "won";
        text(elements.outcomeTitle, won ? "Rescue found you" : "The ember went out");
        text(elements.outcomeReason, current.reason);
        text(elements.restart.querySelector("span"), won ? "Play again" : "Try again");
        setMenu("outcome");
      }
    }

    return { update, command, get menu() { return openMenu; }, get paused() { return Boolean(openMenu); } };
  }

  window.EmberUI = { mount };
}());
