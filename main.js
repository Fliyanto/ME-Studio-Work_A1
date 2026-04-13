/* Developer note:
Fixes the line colour issue.
The pulse colour now uses inline style instead of SVG stroke attribute, so the selected emotion colour actually shows instead of staying default blue.
*/

document.addEventListener("DOMContentLoaded", () => {
  const body = document.body;

  const viewButtons = document.querySelectorAll(".view-btn");
  const dailyView = document.getElementById("dailyView");
  const weeklyView = document.getElementById("weeklyView");

  const themeToggle = document.querySelector(".theme-toggle");

  const entryModal = document.getElementById("entryModal");
  const openEntryButton = document.querySelector(".open-entry-btn");
  const closeModalButton = document.querySelector(".close-modal-btn");
  const cancelButton = document.querySelector(".secondary-btn");
  const generateButton = document.querySelector(".primary-btn");

  const emotionChips = document.querySelectorAll(".emotion-chip");
  const helpButtons = document.querySelectorAll(".help-btn");
  const legendTrigger = document.querySelector(".legend-trigger");

  const calendarDays = document.querySelectorAll(".calendar-day");
  const selectedDateValue = document.querySelector(".selected-date-value");

  const intensityRange = document.getElementById("intensityRange");
  const energyRange = document.getElementById("energyRange");
  const stabilityRange = document.getElementById("stabilityRange");
  const clarityRange = document.getElementById("clarityRange");
  const socialRange = document.getElementById("socialRange");
  const emotionNote = document.getElementById("emotionNote");

  const heartbeatLine = document.querySelector(".heartbeat-line");
  const monitorStatus = document.querySelector(".monitor-status");
  const monitorSubtext = document.querySelector(".monitor-subtext");

  const appState = {
    selectedView: "daily",
    selectedTheme: "dark",
    selectedEmotion: "calm",
    selectedDate: "12 April 2026",
    hasGeneratedPulse: false,
    sliders: {
      intensity: 5,
      energy: 5,
      stability: 5,
      clarity: 5,
      social: 5,
    },
    note: "",
  };

  const emotionPalette = {
    calm: "#7dd3fc",
    happy: "#4ade80",
    sad: "#60a5fa",
    angry: "#f97316",
    anxious: "#facc15",
  };

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function capitaliseWord(word) {
    return word.charAt(0).toUpperCase() + word.slice(1);
  }

  function setView(viewName) {
    appState.selectedView = viewName;

    viewButtons.forEach((button) => {
      const isActive = button.dataset.view === viewName;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-selected", String(isActive));
    });

    dailyView.classList.toggle("is-active-view", viewName === "daily");
    weeklyView.classList.toggle("is-active-view", viewName === "weekly");
  }

  function updateThemeButtonText() {
    if (!themeToggle) return;
    const nextTheme =
      appState.selectedTheme === "dark" ? "Light mode" : "Dark mode";
    themeToggle.textContent = nextTheme;
    themeToggle.setAttribute(
      "aria-label",
      `Switch to ${nextTheme.toLowerCase()}`,
    );
  }

  function setTheme() {
    body.classList.toggle("theme-dark", appState.selectedTheme === "dark");
    body.classList.toggle("theme-light", appState.selectedTheme === "light");
    updateThemeButtonText();
  }

  function toggleTheme() {
    appState.selectedTheme =
      appState.selectedTheme === "dark" ? "light" : "dark";
    setTheme();
  }

  function openModal() {
    entryModal.classList.add("is-visible");
  }

  function closeModal() {
    entryModal.classList.remove("is-visible");
  }

  function setEmotion(emotionName) {
    appState.selectedEmotion = emotionName;

    emotionChips.forEach((chip) => {
      const isSelected = chip.dataset.emotion === emotionName;
      chip.classList.toggle("is-selected", isSelected);
      chip.setAttribute("aria-pressed", String(isSelected));
    });

    if (appState.hasGeneratedPulse) {
      updatePulseLine();
    }
  }

  function showHelpMessage(message) {
    window.alert(message);
  }

  function setSelectedDate(dayNumber) {
    const safeDay = dayNumber.trim();
    appState.selectedDate = `${safeDay} April 2026`;
    selectedDateValue.textContent = appState.selectedDate;
    updateMonitorText();
  }

  function selectCalendarDay(dayButton) {
    if (dayButton.classList.contains("is-muted")) {
      return;
    }

    calendarDays.forEach((day) => {
      day.classList.remove("is-selected");
    });

    dayButton.classList.add("is-selected");
    setSelectedDate(dayButton.textContent);
  }

  function readSliderValues() {
    appState.sliders.intensity = Number(intensityRange.value);
    appState.sliders.energy = Number(energyRange.value);
    appState.sliders.stability = Number(stabilityRange.value);
    appState.sliders.clarity = Number(clarityRange.value);
    appState.sliders.social = Number(socialRange.value);
    appState.note = emotionNote.value.trim();
  }

  function buildStandbyPath() {
    return "M0,200 L1200,200";
  }

  function buildPulsePath() {
    const { intensity, energy, stability, clarity, social } = appState.sliders;
    const emotion = appState.selectedEmotion;

    const baseY = 200;
    const sectionWidth = 92;

    const sharpnessBase = clamp(intensity * 5 + energy * 2, 8, 80);
    const instabilityFactor = clamp(11 - stability, 1, 10);
    const confusionFactor = clamp(11 - clarity, 1, 10);
    const socialFactor = social - 5;

    let amplitude = 28 + intensity * 5 + energy * 2;
    let jitter = instabilityFactor * 3 + confusionFactor * 1.5;
    let recovery = 12 + stability * 2;
    let uplift = 0;

    if (emotion === "calm") {
      amplitude *= 0.55;
      jitter *= 0.4;
      recovery *= 1.4;
      uplift = -8;
    }

    if (emotion === "sad") {
      amplitude *= 0.6;
      jitter *= 0.55;
      recovery *= 1.1;
      uplift = 18;
    }

    if (emotion === "happy") {
      amplitude *= 0.8;
      jitter *= 0.55;
      recovery *= 1.2;
      uplift = -24;
    }

    if (emotion === "angry") {
      amplitude *= 1.25;
      jitter *= 1.3;
      recovery *= 0.8;
      uplift = -4;
    }

    if (emotion === "anxious") {
      amplitude *= 1.05;
      jitter *= 1.6;
      recovery *= 0.75;
      uplift = 0;
    }

    if (emotion === "mixed") {
      amplitude *= 1;
      jitter *= 1.15;
      recovery *= 0.95;
      uplift = -2;
    }

    const socialShift = socialFactor * 2;
    const segments = [];
    let currentX = 0;

    segments.push(`M0,${baseY}`);
    segments.push(`L100,${baseY}`);

    for (let i = 0; i < 10; i += 1) {
      const segmentStart = 100 + i * sectionWidth;
      const riseX = segmentStart + 18;
      const dipX = segmentStart + 36;
      const spikeX = segmentStart + 52;
      const settleX = segmentStart + 76;
      const endX = segmentStart + sectionWidth;

      const waveVariance = Math.sin(i * 0.9) * jitter;
      const secondaryVariance = Math.cos(i * 1.37) * (jitter * 0.7);

      const smallRiseY =
        baseY -
        (recovery + socialShift * 0.35 + waveVariance * 0.3 + uplift * 0.3);
      const smallDipY =
        baseY + (recovery * 0.65 + secondaryVariance * 0.45 + uplift * 0.1);
      const sharpPeakY =
        baseY - (amplitude + sharpnessBase + waveVariance + uplift);
      const deepDropY =
        baseY + (amplitude * 0.72 + jitter + secondaryVariance - uplift * 0.2);
      const settleY = baseY - (recovery * 0.28 + socialShift * 0.18);

      const smoothPeakY = baseY - (amplitude * 0.45 + recovery + uplift * 0.6);
      const smoothDropY = baseY + (amplitude * 0.22 + jitter * 0.35);

      if (emotion === "calm" || emotion === "happy" || emotion === "sad") {
        segments.push(
          `C${riseX},${smallRiseY} ${dipX},${smallDipY} ${spikeX},${smoothPeakY}`,
        );
        segments.push(
          `S${settleX},${smoothDropY} ${endX},${baseY + uplift * 0.08}`,
        );
      } else {
        segments.push(`L${riseX},${smallRiseY}`);
        segments.push(`L${dipX},${smallDipY}`);
        segments.push(`L${spikeX},${sharpPeakY}`);
        segments.push(`L${settleX},${deepDropY}`);
        segments.push(`L${endX},${settleY}`);
      }

      currentX = endX;
    }

    if (currentX < 1200) {
      segments.push(`L1200,${baseY}`);
    }

    return segments.join(" ");
  }

  function ensureGradientExists() {
    const svg = document.querySelector(".heartbeat-svg");
    let defs = svg.querySelector("defs");
    let gradient = svg.querySelector("#mixedGradient");

    if (!defs) {
      defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
      svg.prepend(defs);
    }

    if (!gradient) {
      gradient = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "linearGradient",
      );
      gradient.setAttribute("id", "mixedGradient");
      gradient.setAttribute("x1", "0%");
      gradient.setAttribute("y1", "0%");
      gradient.setAttribute("x2", "100%");
      gradient.setAttribute("y2", "0%");

      const stopOne = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "stop",
      );
      stopOne.setAttribute("offset", "0%");
      stopOne.setAttribute("stop-color", "#60a5fa");

      const stopTwo = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "stop",
      );
      stopTwo.setAttribute("offset", "50%");
      stopTwo.setAttribute("stop-color", "#facc15");

      const stopThree = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "stop",
      );
      stopThree.setAttribute("offset", "100%");
      stopThree.setAttribute("stop-color", "#4ade80");

      gradient.appendChild(stopOne);
      gradient.appendChild(stopTwo);
      gradient.appendChild(stopThree);
      defs.appendChild(gradient);
    }
  }

  function applyLineColor() {
    if (!appState.hasGeneratedPulse) {
      heartbeatLine.style.stroke = "#9aa4b2";
      return;
    }

    const emotion = appState.selectedEmotion;

    if (emotion === "mixed") {
      ensureGradientExists();
      heartbeatLine.style.stroke = "url(#mixedGradient)";
      return;
    }

    heartbeatLine.style.stroke = emotionPalette[emotion];
  }

  function updateMonitorText() {
    if (!appState.hasGeneratedPulse) {
      monitorStatus.textContent = `Standby mode for ${appState.selectedDate}`;
      monitorSubtext.textContent =
        "No emotional input yet. Add an entry to generate your pulse.";
      return;
    }

    const emotion = capitaliseWord(appState.selectedEmotion);
    const { intensity, energy } = appState.sliders;
    const noteText = appState.note;

    monitorStatus.textContent = `${emotion} pulse for ${appState.selectedDate}`;

    if (noteText.length > 0) {
      monitorSubtext.textContent = noteText;
      return;
    }

    monitorSubtext.textContent = `Intensity ${intensity}/10 • Energy ${energy}/10 • Live emotional pulse preview`;
  }

  function updateStandbyLine() {
    heartbeatLine.setAttribute("d", buildStandbyPath());
    applyLineColor();
    updateMonitorText();
  }

  function updatePulseLine() {
    readSliderValues();

    const newPath = buildPulsePath();
    heartbeatLine.setAttribute("d", newPath);

    applyLineColor();
    updateMonitorText();
  }

  function handleGeneratePulse() {
    appState.hasGeneratedPulse = true;
    updatePulseLine();
    closeModal();
  }

  viewButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setView(button.dataset.view);
    });
  });

  if (themeToggle) {
    themeToggle.addEventListener("click", toggleTheme);
  }

  if (openEntryButton) {
    openEntryButton.addEventListener("click", openModal);
  }

  if (closeModalButton) {
    closeModalButton.addEventListener("click", closeModal);
  }

  if (cancelButton) {
    cancelButton.addEventListener("click", closeModal);
  }

  if (generateButton) {
    generateButton.addEventListener("click", handleGeneratePulse);
  }

  if (legendTrigger) {
    legendTrigger.addEventListener("click", openModal);
  }

  emotionChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      setEmotion(chip.dataset.emotion);
    });
  });

  helpButtons.forEach((button) => {
    button.addEventListener("click", () => {
      showHelpMessage(button.dataset.help);
    });
  });

  calendarDays.forEach((day) => {
    day.addEventListener("click", () => {
      selectCalendarDay(day);
    });
  });

  [
    intensityRange,
    energyRange,
    stabilityRange,
    clarityRange,
    socialRange,
  ].forEach((slider) => {
    slider.addEventListener("input", () => {
      if (appState.hasGeneratedPulse) {
        updatePulseLine();
      }
    });
  });

  if (emotionNote) {
    emotionNote.addEventListener("input", () => {
      if (appState.hasGeneratedPulse) {
        updatePulseLine();
      }
    });
  }

  entryModal.addEventListener("click", (event) => {
    if (event.target === entryModal) {
      closeModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeModal();
    }
  });

  setTheme();
  setView("daily");
  setEmotion("calm");
  updateStandbyLine();
});
