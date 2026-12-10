(function () {
  "use strict";

  const engine = window.CalmerTypeEngine;
  const preferencesKey = "calmer-type-preferences";
  const letterSlots = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map(function (letter) { return "Key" + letter; });
  const digitSlots = "0123456789".split("").map(function (digit) { return "Digit" + digit; });
  const keyboardSlots = letterSlots.concat(digitSlots);
  const defaultHotkey = { code: "Tab", key: "Tab", ctrlKey: false, altKey: false, shiftKey: false, metaKey: false };

  function createDefaultKeyboardBindings() {
    const bindings = {};
    keyboardSlots.forEach(function (code) { bindings[code] = code; });
    return bindings;
  }

  const elements = {
    settingsButton: document.getElementById("settingsButton"),
    settingsPanel: document.getElementById("settingsPanel"),
    appearanceTab: document.getElementById("appearanceTab"),
    keybindsTab: document.getElementById("keybindsTab"),
    appearanceSettings: document.getElementById("appearanceSettings"),
    keybindSettings: document.getElementById("keybindSettings"),
    restartHotkey: document.getElementById("restartHotkeyButton"),
    keyboardBindings: document.getElementById("keyboardBindings"),
    resetKeyboardBindings: document.getElementById("resetKeyboardBindings"),
    keybindHint: document.getElementById("keybindHint"),
    language: document.getElementById("languageSelect"),
    theme: document.getElementById("themeSelect"),
    textType: document.getElementById("textTypeSelect"),
    testMode: document.getElementById("testModeSelect"),
    length: document.getElementById("lengthSelect"),
    restart: document.getElementById("restartButton"),
    finish: document.getElementById("finishButton"),
    tryAgain: document.getElementById("tryAgainButton"),
    prompt: document.getElementById("prompt"),
    promptCard: document.getElementById("promptCard"),
    promptStatus: document.getElementById("promptStatus"),
    progress: document.getElementById("progressLabel"),
    input: document.getElementById("typingInput"),
    liveWpm: document.getElementById("liveWpm"),
    liveAccuracy: document.getElementById("liveAccuracy"),
    liveTime: document.getElementById("liveTime"),
    timeLabel: document.getElementById("timeLabel"),
    versionText: document.getElementById("versionText"),
    versionSymbols: document.getElementById("versionSymbols"),
    versionNumber: document.getElementById("versionNumber"),
    versionHint: document.getElementById("versionHint"),
    keyboard: document.getElementById("keyboard"),
    results: document.getElementById("resultsPanel"),
    resultWpm: document.getElementById("resultWpm"),
    resultAccuracy: document.getElementById("resultAccuracy"),
    resultCorrect: document.getElementById("resultCorrect"),
    resultTime: document.getElementById("resultTime"),
    chart: document.getElementById("performanceChart")
  };
  elements.testPanel = document.querySelector(".test-panel");

  const state = {
    status: "ready",
    target: "",
    startedAt: 0,
    elapsed: 0,
    interval: 0,
    composing: false,
    history: [],
    lastHistorySecond: -1,
    capture: null,
    newRoundHotkey: defaultHotkey,
    keyboardBindings: createDefaultKeyboardBindings()
  };

  function readPreferences() {
    try {
      const stored = window.localStorage.getItem(preferencesKey);
      if (!stored) return {};
      const parsed = JSON.parse(stored);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch (error) {
      console.warn("Calmer Type could not read saved preferences.", error);
      return {};
    }
  }

  function normalizeKeyboardBindings(savedBindings) {
    const defaults = createDefaultKeyboardBindings();
    if (!savedBindings || typeof savedBindings !== "object") return defaults;

    const candidate = {};
    const usedCodes = new Set();
    for (const slot of keyboardSlots) {
      const physicalCode = savedBindings[slot];
      const sameGroup = slot.indexOf("Key") === 0
        ? /^Key[A-Z]$/.test(physicalCode)
        : /^Digit[0-9]$/.test(physicalCode);
      if (!sameGroup || usedCodes.has(physicalCode)) return defaults;
      candidate[slot] = physicalCode;
      usedCodes.add(physicalCode);
    }
    return candidate;
  }

  function getVersions() {
    return {
      text: elements.versionText.checked,
      symbols: elements.versionSymbols.checked,
      number: elements.versionNumber.checked
    };
  }

  function getLengthUnit() {
    const versions = getVersions();
    if (versions.text) return engine.getTextUnit(elements.language.value);
    if (versions.number && !versions.symbols) return "digits";
    if (versions.symbols && !versions.number) return "symbols";
    return "characters";
  }

  function setVersions(versions) {
    elements.versionText.checked = !versions || versions.text !== false;
    elements.versionSymbols.checked = Boolean(versions && versions.symbols);
    elements.versionNumber.checked = Boolean(versions && versions.number);
    if (!elements.versionText.checked && !elements.versionSymbols.checked && !elements.versionNumber.checked) {
      elements.versionText.checked = true;
    }
  }

  function getHotkeyLabel(hotkey) {
    const modifiers = [];
    if (hotkey.ctrlKey) modifiers.push("Ctrl");
    if (hotkey.altKey) modifiers.push("Alt");
    if (hotkey.shiftKey) modifiers.push("Shift");
    if (hotkey.metaKey) modifiers.push("Meta");
    modifiers.push(hotkey.key.length === 1 ? hotkey.key.toUpperCase() : hotkey.key);
    return modifiers.join(" + ");
  }

  function savePreferences() {
    try {
      window.localStorage.setItem(preferencesKey, JSON.stringify({
        language: elements.language.value,
        theme: elements.theme.value,
        textType: elements.textType.value,
        testMode: elements.testMode.value,
        length: elements.length.value,
        versions: getVersions(),
        newRoundHotkey: state.newRoundHotkey,
        keyboardBindings: state.keyboardBindings
      }));
    } catch (error) {
      console.warn("Calmer Type could not save preferences.", error);
    }
  }

  function selectIfAvailable(select, value) {
    if (Array.from(select.options).some(function (option) { return option.value === value; })) {
      select.value = value;
    }
  }

  function updateLengthOptions(preferredLength) {
    const mode = elements.testMode.value;
    const options = [];
    let defaultValue;

    if (mode === "timed") {
      options.push(
        { value: "15", label: "15 seconds" },
        { value: "30", label: "30 seconds" },
        { value: "60", label: "60 seconds" }
      );
      defaultValue = "30";
      elements.timeLabel.textContent = "TIME LEFT";
    } else if (mode === "words") {
      const unit = getLengthUnit();
      options.push(
        { value: "10", label: "10 " + unit },
        { value: "50", label: "Medium · 50 " + unit },
        { value: "100", label: "Long · 100 " + unit }
      );
      defaultValue = "10";
      elements.timeLabel.textContent = "TIME";
    } else {
      options.push({ value: "endless", label: "Open ended" });
      defaultValue = "endless";
      elements.timeLabel.textContent = "TIME";
    }

    elements.length.replaceChildren();
    options.forEach(function (optionData) {
      const option = document.createElement("option");
      option.value = optionData.value;
      option.textContent = optionData.label;
      elements.length.appendChild(option);
    });
    selectIfAvailable(elements.length, preferredLength || defaultValue);
    elements.length.disabled = mode === "endless";
  }

  function getGenerationAmount() {
    const mode = elements.testMode.value;
    const length = Number(elements.length.value);
    if (mode === "timed") {
      const versions = getVersions();
      const multiplier = !versions.text
        ? 5
        : engine.getTextUnit(elements.language.value) === "characters" ? 30 : 3;
      return Math.max(1, length * multiplier);
    }
    if (mode === "words") return Math.max(1, length);
    return 100;
  }

  function buildTarget() {
    return engine.generateText(elements.language.value, elements.textType.value, getGenerationAmount(), getVersions());
  }

  function formatClock(milliseconds) {
    const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");
  }

  function getElapsed() {
    if (state.status !== "running") return state.elapsed;
    return Math.max(0, Date.now() - state.startedAt);
  }

  function setControlsDisabled(disabled) {
    [elements.language, elements.theme, elements.textType, elements.testMode, elements.length, elements.restart]
      .forEach(function (control) { control.disabled = disabled || (control === elements.length && elements.testMode.value === "endless"); });
  }

  function resetTest() {
    window.clearInterval(state.interval);
    state.status = "ready";
    state.target = buildTarget();
    state.startedAt = 0;
    state.elapsed = 0;
    state.history = [];
    state.lastHistorySecond = -1;
    elements.input.value = "";
    elements.input.readOnly = false;
    elements.finish.disabled = true;
    elements.results.hidden = true;
    setControlsDisabled(false);
    renderPrompt();
    renderStats();
    elements.promptStatus.innerHTML = '<span class="status-dot"></span> Ready when you are';
  }

  function startTest() {
    if (state.status !== "ready") return;
    state.status = "running";
    state.startedAt = Date.now();
    elements.finish.disabled = false;
    setControlsDisabled(true);
    elements.promptStatus.innerHTML = '<span class="status-dot active"></span> In the zone';
    state.interval = window.setInterval(updateRunningState, 200);
  }

  function isCorrectCharacter(expected, actual) {
    return expected !== undefined && expected.normalize("NFC") === actual.normalize("NFC");
  }

  function renderPrompt() {
    const targetChars = engine.segmentText(state.target);
    const typedChars = engine.segmentText(elements.input.value);
    const fragment = document.createDocumentFragment();

    targetChars.forEach(function (character, index) {
      const span = document.createElement("span");
      span.className = "prompt-char";
      span.textContent = character;
      if (index < typedChars.length) {
        span.classList.add(isCorrectCharacter(character, typedChars[index]) ? "correct" : "incorrect");
      }
      if (index === typedChars.length) span.classList.add("current");
      fragment.appendChild(span);
    });

    if (typedChars.length > targetChars.length) {
      typedChars.slice(targetChars.length).forEach(function (character) {
        const span = document.createElement("span");
        span.className = "prompt-char incorrect extra";
        span.textContent = character;
        fragment.appendChild(span);
      });
    }

    elements.prompt.replaceChildren(fragment);
    const metrics = engine.getMetrics(state.target, elements.input.value, getElapsed());
    elements.progress.textContent = metrics.typedCount + " / " + metrics.targetCount;
  }

  function renderStats() {
    const elapsed = getElapsed();
    const metrics = engine.getMetrics(state.target, elements.input.value, elapsed);
    elements.liveWpm.textContent = String(Math.round(metrics.wpm));
    elements.liveAccuracy.innerHTML = Math.round(metrics.accuracy) + '<span class="unit">%</span>';

    if (elements.testMode.value === "timed") {
      const duration = Number(elements.length.value) * 1000;
      const remaining = state.status === "ready" ? duration : Math.max(0, duration - elapsed);
      elements.liveTime.textContent = formatClock(remaining);
    } else {
      elements.liveTime.textContent = formatClock(elapsed);
    }
  }

  function recordHistory(elapsed) {
    const second = Math.floor(elapsed / 1000);
    if (second === state.lastHistorySecond) return;
    state.lastHistorySecond = second;
    const metrics = engine.getMetrics(state.target, elements.input.value, elapsed);
    state.history.push({ second: second, wpm: Math.round(metrics.wpm) });
  }

  function updateRunningState() {
    const elapsed = getElapsed();
    renderStats();
    recordHistory(elapsed);

    if (elements.testMode.value === "timed" && elapsed >= Number(elements.length.value) * 1000) {
      finishTest();
    }
  }

  function handleInput() {
    if (state.composing || state.status === "finished") return;
    if (state.status === "ready" && elements.input.value.length > 0) startTest();

    if (state.status === "running" && elements.testMode.value === "endless") {
      const remaining = engine.segmentText(state.target).length - engine.segmentText(elements.input.value).length;
      if (remaining < 45) {
        const extension = engine.generateText(elements.language.value, elements.textType.value, 50, getVersions());
        state.target = engine.appendText(state.target, extension, elements.language.value);
      }
    }

    renderPrompt();
    renderStats();

    if (state.status === "running" && elements.testMode.value === "words" &&
        engine.getMetrics(state.target, elements.input.value, getElapsed()).complete) {
      finishTest();
    }
  }

  function renderChart() {
    const values = state.history.length ? state.history.slice() : [{ second: 0, wpm: 0 }];
    const elapsed = Math.max(1, Math.ceil(state.elapsed / 1000));
    if (values.length === 1) values.push({ second: elapsed, wpm: values[0].wpm });

    const width = 720;
    const height = 190;
    const padding = { top: 16, right: 18, bottom: 28, left: 36 };
    const plotWidth = width - padding.left - padding.right;
    const plotHeight = height - padding.top - padding.bottom;
    const maxWpm = Math.max(20, ...values.map(function (item) { return item.wpm; }));
    const lastSecond = Math.max(1, values[values.length - 1].second);
    const points = values.map(function (item) {
      const x = padding.left + (item.second / lastSecond) * plotWidth;
      const y = padding.top + plotHeight - (item.wpm / maxWpm) * plotHeight;
      return x.toFixed(1) + "," + y.toFixed(1);
    }).join(" ");
    const gridLines = [0, 0.5, 1].map(function (ratio) {
      const y = padding.top + plotHeight * ratio;
      return '<line x1="' + padding.left + '" y1="' + y + '" x2="' + (width - padding.right) + '" y2="' + y + '" class="chart-grid"/>';
    }).join("");

    elements.chart.innerHTML =
      '<svg viewBox="0 0 ' + width + " " + height + '" role="img" aria-label="Typing speed over ' + elapsed + ' seconds">' +
      gridLines +
      '<polyline points="' + points + '" class="chart-line"/>' +
      '<text x="' + padding.left + '" y="' + (height - 5) + '" class="chart-axis">0 sec</text>' +
      '<text x="' + (width - padding.right) + '" y="' + (height - 5) + '" text-anchor="end" class="chart-axis">' + elapsed + ' sec</text>' +
      "</svg>";
  }

  function finishTest() {
    if (state.status !== "running") return;
    state.elapsed = getElapsed();
    window.clearInterval(state.interval);
    state.status = "finished";
    recordHistory(state.elapsed);
    elements.input.readOnly = true;
    elements.finish.disabled = true;
    setControlsDisabled(false);
    elements.promptStatus.innerHTML = '<span class="status-dot complete"></span> Lovely work — session complete';
    renderPrompt();
    renderStats();

    const metrics = engine.getMetrics(state.target, elements.input.value, state.elapsed);
    elements.resultWpm.textContent = String(Math.round(metrics.wpm));
    elements.resultAccuracy.textContent = Math.round(metrics.accuracy) + "%";
    elements.resultCorrect.textContent = metrics.correct + " correct characters";
    elements.resultTime.textContent = formatClock(state.elapsed);
    elements.results.hidden = false;
    renderChart();
    elements.results.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function keySpec(code, label, size) {
    return { code: code, label: label, size: size || "" };
  }

  function keyGap() {
    return { gap: true };
  }

  function buildKeyboard() {
    const rows = [
      {
        className: "function-row",
        keys: [
          keySpec("Escape", "Esc", "escape"), keyGap(),
          keySpec("F1", "F1", "function"), keySpec("F2", "F2", "function"), keySpec("F3", "F3", "function"), keySpec("F4", "F4", "function"), keyGap(),
          keySpec("F5", "F5", "function"), keySpec("F6", "F6", "function"), keySpec("F7", "F7", "function"), keySpec("F8", "F8", "function"), keyGap(),
          keySpec("F9", "F9", "function"), keySpec("F10", "F10", "function"), keySpec("F11", "F11", "function"), keySpec("F12", "F12", "function"), keyGap(),
          keySpec("PrintScreen", "PrtSc", "small"), keySpec("ScrollLock", "ScrLk", "small"), keySpec("Pause", "Pause", "small")
        ]
      },
      {
        className: "number-row",
        keys: [
          keySpec("Backquote", "` ~"), keySpec("Digit1", "1 !"), keySpec("Digit2", "2 @"), keySpec("Digit3", "3 #"), keySpec("Digit4", "4 $"),
          keySpec("Digit5", "5 %"), keySpec("Digit6", "6 ^"), keySpec("Digit7", "7 &"), keySpec("Digit8", "8 *"), keySpec("Digit9", "9 ("),
          keySpec("Digit0", "0 )"), keySpec("Minus", "- _"), keySpec("Equal", "= +"), keySpec("Backspace", "Backspace", "backspace"), keyGap(),
          keySpec("Insert", "Ins", "small"), keySpec("Home", "Home", "small"), keySpec("PageUp", "PgUp", "small"), keyGap(),
          keySpec("NumLock", "Num", "small"), keySpec("NumpadDivide", "/"), keySpec("NumpadMultiply", "*"), keySpec("NumpadSubtract", "-", "small")
        ]
      },
      {
        className: "qwerty-row",
        keys: [
          keySpec("Tab", "Tab", "tab"),
          keySpec("KeyQ", "q"), keySpec("KeyW", "w"), keySpec("KeyE", "e"), keySpec("KeyR", "r"), keySpec("KeyT", "t"),
          keySpec("KeyY", "y"), keySpec("KeyU", "u"), keySpec("KeyI", "i"), keySpec("KeyO", "o"), keySpec("KeyP", "p"),
          keySpec("BracketLeft", "[ {"), keySpec("BracketRight", "] }"), keySpec("Backslash", "\\ |", "backslash"), keyGap(),
          keySpec("Delete", "Del", "small"), keySpec("End", "End", "small"), keySpec("PageDown", "PgDn", "small"), keyGap(),
          keySpec("Numpad7", "7"), keySpec("Numpad8", "8"), keySpec("Numpad9", "9"), keySpec("NumpadAdd", "+", "small")
        ]
      },
      {
        className: "home-row",
        keys: [
          keySpec("CapsLock", "Caps", "caps"),
          keySpec("KeyA", "a"), keySpec("KeyS", "s"), keySpec("KeyD", "d"), keySpec("KeyF", "f"), keySpec("KeyG", "g"),
          keySpec("KeyH", "h"), keySpec("KeyJ", "j"), keySpec("KeyK", "k"), keySpec("KeyL", "l"),
          keySpec("Semicolon", "; :"), keySpec("Quote", "' \""), keySpec("Enter", "Enter", "enter"), keyGap(),
          keySpec("Numpad4", "4"), keySpec("Numpad5", "5"), keySpec("Numpad6", "6")
        ]
      },
      {
        className: "bottom-letter-row",
        keys: [
          keySpec("ShiftLeft", "Shift", "shift"),
          keySpec("KeyZ", "z"), keySpec("KeyX", "x"), keySpec("KeyC", "c"), keySpec("KeyV", "v"), keySpec("KeyB", "b"),
          keySpec("KeyN", "n"), keySpec("KeyM", "m"), keySpec("Comma", ", <"), keySpec("Period", ". >"), keySpec("Slash", "/ ?", "slash"),
          keySpec("ShiftRight", "Shift", "shift"), keyGap(), keySpec("ArrowUp", "↑", "small"),
          keyGap(), keySpec("Numpad1", "1"), keySpec("Numpad2", "2"), keySpec("Numpad3", "3"), keySpec("NumpadEnter", "Enter", "numpad-enter")
        ]
      },
      {
        className: "space-row",
        keys: [
          keySpec("ControlLeft", "Ctrl", "modifier"), keySpec("MetaLeft", "Win", "modifier"), keySpec("AltLeft", "Alt", "modifier"),
          keySpec("Space", "Space", "space"), keySpec("AltRight", "Alt", "modifier"), keySpec("MetaRight", "Win", "modifier"), keySpec("ContextMenu", "Menu", "modifier"),
          keySpec("ControlRight", "Ctrl", "modifier"), keyGap(), keySpec("ArrowLeft", "←", "small"), keySpec("ArrowDown", "↓", "small"),
          keySpec("ArrowRight", "→", "small"), keyGap(), keySpec("Numpad0", "0", "numpad-zero"), keySpec("NumpadDecimal", ".", "small")
        ]
      }
    ];
    const fragment = document.createDocumentFragment();

    rows.forEach(function (rowData) {
      const row = document.createElement("div");
      row.className = "keyboard-row " + rowData.className;
      rowData.keys.forEach(function (data) {
        if (data.gap) {
          const gap = document.createElement("span");
          gap.className = "key-gap";
          row.appendChild(gap);
          return;
        }
        const key = document.createElement("span");
        key.className = "key " + data.size;
        key.dataset.code = data.code;
        key.dataset.baseLabel = data.label;
        key.textContent = data.label;
        row.appendChild(key);
      });
      fragment.appendChild(row);
    });

    elements.keyboard.replaceChildren(fragment);
    renderKeyboardLabels();
  }

  function bindingLabel(code) {
    if (code.indexOf("Key") === 0) return code.slice(3).toUpperCase();
    if (code.indexOf("Digit") === 0) return code.slice(5);
    return code;
  }

  function renderKeyboardLabels() {
    const sourceByPhysicalCode = {};
    Object.keys(state.keyboardBindings).forEach(function (source) {
      sourceByPhysicalCode[state.keyboardBindings[source]] = source;
    });
    elements.keyboard.querySelectorAll(".key[data-code]").forEach(function (key) {
      const source = sourceByPhysicalCode[key.dataset.code];
      key.textContent = source && source !== key.dataset.code ? bindingLabel(source) : key.dataset.baseLabel;
    });
  }

  function renderKeybinds() {
    elements.restartHotkey.textContent = state.capture && state.capture.type === "hotkey"
      ? "Press a key…"
      : getHotkeyLabel(state.newRoundHotkey);
    elements.keyboardBindings.replaceChildren();

    keyboardSlots.forEach(function (slot) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "keybind-map";
      const isCapturing = state.capture && state.capture.type === "mapping" && state.capture.slot === slot;
      if (isCapturing) button.classList.add("is-capturing");
      button.textContent = bindingLabel(slot) + " → " + (isCapturing ? "Press a key…" : bindingLabel(state.keyboardBindings[slot]));
      button.setAttribute("aria-label", isCapturing ? "Press the physical key for " + bindingLabel(slot) : "Map " + bindingLabel(slot) + " to " + bindingLabel(state.keyboardBindings[slot]));
      button.addEventListener("click", function () {
        state.capture = { type: "mapping", slot: slot };
        elements.keybindHint.textContent = "Press the physical letter or number key for " + bindingLabel(slot) + ". Escape cancels.";
        renderKeybinds();
        const activeButton = elements.keyboardBindings.querySelector('[aria-label^="Press the physical key for ' + bindingLabel(slot) + '"]');
        if (activeButton) activeButton.focus();
      });
      elements.keyboardBindings.appendChild(button);
    });
  }

  function cancelKeyCapture() {
    state.capture = null;
    elements.keybindHint.textContent = "Mappings change the on-screen keyboard labels; your system still handles typed characters and language input.";
    renderKeybinds();
  }

  function captureKey(event) {
    if (!state.capture) return false;
    event.preventDefault();
    if (event.code === "Escape") {
      cancelKeyCapture();
      return true;
    }

    if (state.capture.type === "hotkey") {
      state.newRoundHotkey = {
        code: event.code,
        key: event.key,
        ctrlKey: event.ctrlKey,
        altKey: event.altKey,
        shiftKey: event.shiftKey,
        metaKey: event.metaKey
      };
      state.capture = null;
      elements.keybindHint.textContent = "Shortcut saved. It works whenever the test area is focused.";
      savePreferences();
      renderKeybinds();
      return true;
    }

    const slot = state.capture.slot;
    const isLetterSlot = slot.indexOf("Key") === 0;
    const validCode = isLetterSlot ? /^Key[A-Z]$/.test(event.code) : /^Digit[0-9]$/.test(event.code);
    if (!validCode) {
      elements.keybindHint.textContent = "Choose a " + (isLetterSlot ? "letter" : "number") + " key, or press Escape to cancel.";
      return true;
    }

    const previousPhysicalCode = state.keyboardBindings[slot];
    const otherSlot = keyboardSlots.find(function (item) { return state.keyboardBindings[item] === event.code; });
    state.keyboardBindings[slot] = event.code;
    if (otherSlot && otherSlot !== slot) state.keyboardBindings[otherSlot] = previousPhysicalCode;
    state.capture = null;
    elements.keybindHint.textContent = "Mapping saved. Your system still handles typed characters and language input.";
    renderKeyboardLabels();
    renderKeybinds();
    savePreferences();
    return true;
  }

  function setPressedKey(code, pressed) {
    const key = elements.keyboard.querySelector('[data-code="' + code + '"]');
    if (key) key.classList.toggle("pressed", pressed);
  }

  function showSettingsCategory(category) {
    const showAppearance = category === "appearance";
    elements.appearanceSettings.hidden = !showAppearance;
    elements.keybindSettings.hidden = showAppearance;
    elements.appearanceTab.classList.toggle("active", showAppearance);
    elements.keybindsTab.classList.toggle("active", !showAppearance);
    elements.appearanceTab.setAttribute("aria-selected", String(showAppearance));
    elements.keybindsTab.setAttribute("aria-selected", String(!showAppearance));
  }

  function handleVersionChange(event) {
    const versions = getVersions();
    if (!versions.text && !versions.symbols && !versions.number) {
      event.target.checked = true;
      elements.versionHint.textContent = "Keep at least one version selected.";
      return;
    }

    elements.versionHint.textContent = "Your prompt will include the selected versions.";
    updateLengthOptions(elements.length.value);
    savePreferences();
    resetTest();
  }

  function saveAndReset() {
    document.documentElement.dataset.theme = elements.theme.value;
    updateLengthOptions(elements.length.value);
    savePreferences();
    resetTest();
  }

  function matchesHotkey(event) {
    const hotkey = state.newRoundHotkey;
    return event.code === hotkey.code &&
      event.ctrlKey === hotkey.ctrlKey &&
      event.altKey === hotkey.altKey &&
      event.shiftKey === hotkey.shiftKey &&
      event.metaKey === hotkey.metaKey;
  }

  function handleKeyDown(event) {
    if (captureKey(event)) return;
    if (event.code) setPressedKey(event.code, true);

    const settingsOpen = !elements.settingsPanel.hidden;
    const testHasFocus = elements.testPanel.contains(document.activeElement);
    if (!settingsOpen && testHasFocus && !event.repeat && matchesHotkey(event)) {
      event.preventDefault();
      resetTest();
      elements.input.focus();
    }
  }

  function handleKeyUp(event) {
    if (event.code) setPressedKey(event.code, false);
  }

  const preferences = readPreferences();
  selectIfAvailable(elements.language, preferences.language);
  selectIfAvailable(elements.theme, preferences.theme);
  selectIfAvailable(elements.textType, preferences.textType);
  selectIfAvailable(elements.testMode, preferences.testMode);
  setVersions(preferences.versions);
  const savedHotkey = preferences.newRoundHotkey;
  state.newRoundHotkey = savedHotkey &&
    typeof savedHotkey.code === "string" &&
    typeof savedHotkey.key === "string"
    ? {
      code: savedHotkey.code,
      key: savedHotkey.key,
      ctrlKey: Boolean(savedHotkey.ctrlKey),
      altKey: Boolean(savedHotkey.altKey),
      shiftKey: Boolean(savedHotkey.shiftKey),
      metaKey: Boolean(savedHotkey.metaKey)
    }
    : defaultHotkey;
  state.keyboardBindings = normalizeKeyboardBindings(preferences.keyboardBindings);
  document.documentElement.dataset.theme = elements.theme.value;
  updateLengthOptions(preferences.length);
  buildKeyboard();
  renderKeybinds();
  showSettingsCategory("appearance");

  elements.settingsButton.addEventListener("click", function () {
    const isOpen = !elements.settingsPanel.hidden;
    elements.settingsPanel.hidden = isOpen;
    elements.settingsButton.setAttribute("aria-expanded", String(!isOpen));
    elements.settingsButton.setAttribute("aria-label", isOpen ? "Open settings" : "Close settings");
  });
  elements.appearanceTab.addEventListener("click", function () { showSettingsCategory("appearance"); });
  elements.keybindsTab.addEventListener("click", function () { showSettingsCategory("keybinds"); });
  elements.restartHotkey.addEventListener("click", function () {
    state.capture = { type: "hotkey" };
    elements.keybindHint.textContent = "Press the shortcut you want to use. Escape cancels.";
    renderKeybinds();
  });
  elements.resetKeyboardBindings.addEventListener("click", function () {
    state.capture = null;
    state.keyboardBindings = createDefaultKeyboardBindings();
    elements.keybindHint.textContent = "Keyboard labels restored to the QWERTY defaults.";
    renderKeyboardLabels();
    renderKeybinds();
    savePreferences();
  });
  elements.language.addEventListener("change", saveAndReset);
  elements.theme.addEventListener("change", saveAndReset);
  elements.textType.addEventListener("change", saveAndReset);
  elements.testMode.addEventListener("change", function () {
    updateLengthOptions();
    saveAndReset();
  });
  elements.length.addEventListener("change", saveAndReset);
  elements.versionText.addEventListener("change", handleVersionChange);
  elements.versionSymbols.addEventListener("change", handleVersionChange);
  elements.versionNumber.addEventListener("change", handleVersionChange);
  elements.restart.addEventListener("click", function () {
    resetTest();
    elements.input.focus();
  });
  elements.tryAgain.addEventListener("click", function () {
    resetTest();
    elements.promptCard.scrollIntoView({ behavior: "smooth", block: "center" });
    elements.input.focus();
  });
  elements.finish.addEventListener("click", finishTest);
  elements.input.addEventListener("input", handleInput);
  elements.input.addEventListener("compositionstart", function () { state.composing = true; });
  elements.input.addEventListener("compositionend", function () {
    state.composing = false;
    handleInput();
  });
  elements.input.addEventListener("paste", function (event) {
    event.preventDefault();
    elements.promptStatus.innerHTML = '<span class="status-dot"></span> Take your time — typing is part of the practice.';
  });
  elements.promptCard.addEventListener("click", function () { elements.input.focus(); });
  window.addEventListener("keydown", handleKeyDown);
  window.addEventListener("keyup", handleKeyUp);
  window.addEventListener("blur", function () {
    elements.keyboard.querySelectorAll(".pressed").forEach(function (key) { key.classList.remove("pressed"); });
  });

  resetTest();
}());
