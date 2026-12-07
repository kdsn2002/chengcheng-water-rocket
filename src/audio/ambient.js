// Original offline cinematic space-journey score generated with Web Audio.
// No downloaded music, external services, or network assets are used.
export function startAmbientMusic() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return () => {};

  const context = new AudioContextClass();
  const master = context.createGain();
  const compressor = context.createDynamicsCompressor();
  master.gain.setValueAtTime(0.0001, context.currentTime);
  master.gain.linearRampToValueAtTime(0.72, context.currentTime + 2.2);
  compressor.threshold.value = -20;
  compressor.knee.value = 18;
  compressor.ratio.value = 3;
  compressor.attack.value = 0.03;
  compressor.release.value = 0.25;
  master.connect(compressor);
  compressor.connect(context.destination);
  context.resume().catch(() => {});

  const bpm = 68;
  const beat = 60 / bpm;
  const bar = beat * 4;
  const cycle = bar * 4;
  const progression = [
    [146.83, 174.61, 220.00], // D minor
    [116.54, 146.83, 174.61], // B flat
    [130.81, 164.81, 196.00], // C
    [110.00, 146.83, 174.61]  // A minor colour
  ];

  const envelope = (gain, start, duration, peak, attack, release) => {
    const end = start + duration;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), start + Math.min(attack, duration * 0.45));
    gain.gain.setValueAtTime(Math.max(0.0002, peak), Math.max(start + attack, end - release));
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
  };

  const tone = (frequency, start, duration, options = {}) => {
    const oscillator = context.createOscillator();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    oscillator.type = options.type || "sine";
    oscillator.frequency.setValueAtTime(frequency, start);
    if (options.detune) oscillator.detune.setValueAtTime(options.detune, start);
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(options.cutoff || 900, start);
    filter.Q.value = options.q || 0.5;
    envelope(gain, start, duration, options.level || 0.018, options.attack || 0.25, options.release || 0.5);
    oscillator.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.04);
  };

  const timpani = (start, level = 0.055) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(74, start);
    oscillator.frequency.exponentialRampToValueAtTime(42, start + 0.7);
    envelope(gain, start, 1.35, level, 0.025, 0.9);
    oscillator.connect(gain);
    gain.connect(master);
    oscillator.start(start);
    oscillator.stop(start + 1.4);
  };

  const scheduleCycle = start => {
    progression.forEach((chord, barIndex) => {
      const barStart = start + barIndex * bar;
      chord.forEach((frequency, voice) => {
        tone(frequency / 2, barStart, bar * 1.28, {
          type: "sawtooth", level: 0.022, attack: 1.0, release: 1.1, cutoff: 420, detune: voice % 2 ? -5 : 5
        });
        tone(frequency, barStart, bar * 1.2, {
          type: "triangle", level: 0.014, attack: 0.9, release: 0.9, cutoff: 850
        });
        tone(frequency * 2, barStart + beat * 0.35, beat * 1.65, {
          type: "sawtooth", level: 0.012, attack: 0.12, release: 0.65, cutoff: 1250
        });
      });

      const arpeggio = [chord[0] * 2, chord[1] * 2, chord[2] * 2, chord[1] * 2];
      arpeggio.forEach((frequency, index) => {
        tone(frequency, barStart + index * beat, beat * 0.82, {
          type: "sine", level: 0.009, attack: 0.04, release: 0.32, cutoff: 2400
        });
      });

      if (barIndex === 0 || barIndex === 2) timpani(barStart, barIndex === 0 ? 0.06 : 0.035);
    });
  };

  const firstStart = context.currentTime + 0.12;
  scheduleCycle(firstStart);
  const timer = window.setInterval(() => {
    if (context.state === "closed") return;
    scheduleCycle(context.currentTime + 0.12);
  }, cycle * 1000);

  let stopped = false;
  return () => {
    if (stopped) return;
    stopped = true;
    window.clearInterval(timer);
    const now = context.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setTargetAtTime(0.0001, now, 0.35);
    window.setTimeout(() => context.close().catch(() => {}), 1500);
  };
}
