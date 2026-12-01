(() => {
  const button = document.querySelector("#musicBtn");
  if (!button) return;

  const status = document.querySelector("#musicStatus");
  const label = button.querySelector(".music-label");
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  let context;
  let oscillators = [];
  let gain;
  let isPlaying = false;

  const stopMusic = () => {
    if (gain && context) {
      gain.gain.cancelScheduledValues(context.currentTime);
      gain.gain.setTargetAtTime(0, context.currentTime, 0.12);
    }
    window.setTimeout(() => {
      oscillators.forEach((oscillator) => {
        try {
          oscillator.stop();
        } catch (error) {
          if (error.name !== "InvalidStateError") throw error;
        }
      });
      oscillators = [];
    }, 500);
    isPlaying = false;
    button.setAttribute("aria-pressed", "false");
    label.textContent = "Play ambient music";
    status.textContent = "Sound is off";
  };

  const startMusic = async () => {
    if (!AudioContext) {
      status.textContent = "Audio is not supported in this browser";
      return;
    }

    try {
      context = context || new AudioContext();
      await context.resume();
      gain = context.createGain();
      gain.gain.setValueAtTime(0.0001, context.currentTime);
      gain.gain.setTargetAtTime(0.045, context.currentTime, 0.8);
      gain.connect(context.destination);

      [174.61, 220, 261.63, 329.63].forEach((frequency, index) => {
        const oscillator = context.createOscillator();
        const voiceGain = context.createGain();
        oscillator.type = index === 3 ? "sine" : "triangle";
        oscillator.frequency.value = frequency;
        voiceGain.gain.value = index === 3 ? 0.16 : 0.24;
        oscillator.connect(voiceGain);
        voiceGain.connect(gain);
        oscillator.start();
        oscillators.push(oscillator);
      });

      isPlaying = true;
      button.setAttribute("aria-pressed", "true");
      label.textContent = "Pause ambient music";
      status.textContent = "Soft ambient music is playing";
    } catch (error) {
      status.textContent = "Could not start audio. Please try again.";
      console.error("Could not start ambient music:", error);
    }
  };

  button.addEventListener("click", () => {
    if (isPlaying) {
      stopMusic();
    } else {
      void startMusic();
    }
  });
})();
