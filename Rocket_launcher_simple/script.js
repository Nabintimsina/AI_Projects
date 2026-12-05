const form = document.querySelector("#mission-form");
const missionInput = document.querySelector("#mission-name");
const destinationSelect = document.querySelector("#destination");
const durationSlider = document.querySelector("#flight-duration");
const durationValue = document.querySelector("#duration-value");
const countdownSelect = document.querySelector("#countdown-length");
const soundToggle = document.querySelector("#sound-toggle");
const soundState = document.querySelector("#sound-state");
const scene = document.querySelector("#scene-sky");
const rocket = document.querySelector("#rocket-wrap");
const rocketSvg = document.querySelector(".rocket");
const rocketBody = document.querySelector(".rocket-body");
const countdownDisplay = document.querySelector("#countdown");
const launchButton = document.querySelector(".launch-button");
const launchButtonText = document.querySelector("#launch-button-text");
const colorButtons = document.querySelectorAll(".color-swatch");
const modelButtons = document.querySelectorAll(".model-option");
const progressBar = document.querySelector("#flight-progress");
const altitudeOutput = document.querySelector("#telemetry-altitude");
const speedOutput = document.querySelector("#telemetry-speed");
const progressOutput = document.querySelector("#telemetry-progress");

const rocketModels = {
  atlas: "M37 5C25 19 18 39 18 65v54h38V65C56 39 49 19 37 5Z",
  swift: "M37 5C29 20 24 42 24 68v51h26V68C50 42 45 20 37 5Z",
  comet: "M37 5C20 16 15 37 15 63v56h44V63C59 37 54 16 37 5Z",
};

let rocketColor = "#ff745e";
let launchTimer;
let countdownTimer;
let flightFrame;
let audioContext;
let isBusy = false;

function updateDuration() {
  const duration = Number(durationSlider.value);
  const percentage = ((duration - Number(durationSlider.min)) /
    (Number(durationSlider.max) - Number(durationSlider.min))) * 100;

  durationValue.value = duration;
  durationSlider.style.background = `linear-gradient(to right, var(--coral) ${percentage}%, #34394b ${percentage}%)`;
}

function updateTelemetry(progress) {
  const altitude = Math.round(progress * progress * 408);
  const speed = 7.8 * progress;

  altitudeOutput.value = altitude;
  altitudeOutput.textContent = altitude;
  speedOutput.value = speed.toFixed(1);
  speedOutput.textContent = speed.toFixed(1);
  progressOutput.value = Math.round(progress * 100);
  progressOutput.textContent = Math.round(progress * 100);
  progressBar.value = progress * 100;
}

function playTone(frequency, duration, type = "sine", endFrequency = frequency) {
  if (!soundToggle.checked || !audioContext || audioContext.state !== "running") return;

  const now = audioContext.currentTime;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, now);
  oscillator.frequency.linearRampToValueAtTime(endFrequency, now + duration);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.055, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(now);
  oscillator.stop(now + duration);
}

function prepareSound() {
  if (!soundToggle.checked || !window.AudioContext) return;

  if (!audioContext) audioContext = new window.AudioContext();
  if (audioContext.state === "suspended") {
    audioContext.resume().catch((error) => {
      soundToggle.checked = false;
      soundState.textContent = "Unavailable";
      console.error("Could not start launch audio.", error);
    });
  }
}

function setLaunchComplete() {
  scene.classList.remove("is-launching");
  scene.classList.add("is-launched");
  document.querySelector("#scene-status").textContent = "MISSION ACCOMPLISHED";
  document.querySelector("#scene-footer-text").textContent = "A NEW VIEW OF THE UNIVERSE";
  document.querySelector("#arrival-message").classList.add("is-visible");
  launchButton.disabled = false;
  launchButtonText.textContent = "Launch another mission";
  isBusy = false;
}

function animateFlight(startTime, durationMs) {
  function updateFrame(now) {
    const progress = Math.min((now - startTime) / durationMs, 1);
    updateTelemetry(progress);
    document.querySelector("#scene-clock").textContent = `+${Math.floor((now - startTime) / 1000)}`;

    if (progress < 1) {
      flightFrame = window.requestAnimationFrame(updateFrame);
      return;
    }

    flightFrame = undefined;
    setLaunchComplete();
  }

  flightFrame = window.requestAnimationFrame(updateFrame);
}

function resetScene() {
  window.clearTimeout(launchTimer);
  window.clearInterval(countdownTimer);
  if (flightFrame !== undefined) window.cancelAnimationFrame(flightFrame);
  scene.classList.remove("is-launching", "is-launched");
  rocket.style.removeProperty("animation");
  rocket.style.opacity = "";
  countdownDisplay.textContent = "";
  document.querySelector("#scene-status").textContent = "READY WHEN YOU ARE";
  document.querySelector("#scene-footer-text").textContent = "AWAITING FLIGHT PLAN";
  document.querySelector("#scene-clock").textContent = "−";
  document.querySelector("#arrival-message").classList.remove("is-visible");
  updateTelemetry(0);
  launchButton.disabled = false;
  launchButtonText.textContent = "Prepare for launch";
  isBusy = false;
}

function launchMission(event) {
  event.preventDefault();
  if (isBusy || !form.reportValidity()) return;

  const missionName = missionInput.value.trim();
  if (!missionName) {
    missionInput.setCustomValidity("Please enter a mission name.");
    missionInput.reportValidity();
    return;
  }
  missionInput.setCustomValidity("");

  const destination = destinationSelect.value;
  const duration = Number(durationSlider.value);
  const durationMs = duration * 1000;

  resetScene();
  isBusy = true;
  launchButton.disabled = true;
  launchButtonText.textContent = "Launching...";
  document.querySelector("#scene-mission-name").textContent = missionName;
  document.querySelector("#scene-destination").textContent =
    destination.charAt(0).toUpperCase() + destination.slice(1);
  document.querySelector("#arrival-destination").textContent =
    `YOU MADE IT TO ${destination.toUpperCase()}`;
  scene.style.setProperty("--rocket-color", rocketColor);
  scene.style.setProperty("--flight-duration", `${duration}s`);
  document.querySelector("#scene-status").textContent = "FLIGHT PLAN CONFIRMED";
  document.querySelector("#scene-footer-text").textContent = "COUNTDOWN INITIATED";

  prepareSound();
  let countdown = Number(countdownSelect.value);
  countdownDisplay.textContent = String(countdown);
  playTone(680, 0.12);
  countdownTimer = window.setInterval(() => {
    countdown -= 1;
    if (countdown > 0) {
      countdownDisplay.textContent = String(countdown);
      playTone(680, 0.12);
      return;
    }

    window.clearInterval(countdownTimer);
    countdownDisplay.textContent = "LIFTOFF";
    scene.classList.add("is-launching");
    document.querySelector("#scene-status").textContent = "ROCKET IN FLIGHT";
    document.querySelector("#scene-footer-text").textContent = "ON OUR WAY TO THE STARS";
    document.querySelector("#scene-clock").textContent = "+0";
    playTone(220, 0.9, "sawtooth", 880);

    window.setTimeout(() => {
      countdownDisplay.textContent = "";
    }, 850);

    launchTimer = window.setTimeout(() => {
      animateFlight(performance.now(), durationMs);
    }, 0);
  }, 1000);
}

durationSlider.addEventListener("input", updateDuration);

colorButtons.forEach((button) => {
  button.addEventListener("click", () => {
    colorButtons.forEach((option) => {
      option.classList.remove("is-selected");
      option.setAttribute("aria-pressed", "false");
    });
    button.classList.add("is-selected");
    button.setAttribute("aria-pressed", "true");
    rocketColor = button.dataset.color;
    scene.style.setProperty("--rocket-color", rocketColor);
  });
});

modelButtons.forEach((button) => {
  button.addEventListener("click", () => {
    modelButtons.forEach((option) => {
      option.classList.remove("is-selected");
      option.setAttribute("aria-pressed", "false");
    });
    button.classList.add("is-selected");
    button.setAttribute("aria-pressed", "true");
    rocketSvg.dataset.model = button.dataset.model;
    rocketBody.setAttribute("d", rocketModels[button.dataset.model]);
  });
});

soundToggle.disabled = typeof window.AudioContext !== "function";
if (soundToggle.disabled) soundState.textContent = "Unavailable";
soundToggle.addEventListener("change", () => {
  soundState.textContent = soundToggle.checked ? "On" : "Off";
});
missionInput.addEventListener("input", () => missionInput.setCustomValidity(""));
form.addEventListener("submit", launchMission);
launchButton.addEventListener("click", () => {
  if (!isBusy && scene.classList.contains("is-launched")) resetScene();
});

updateDuration();
updateTelemetry(0);
