export function startAmbientMusic() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return () => {};

  const context = new AudioContextClass();
  const master = context.createGain();
  master.gain.value = 0.035;
  master.connect(context.destination);

  const notes = [110, 164.81, 220, 329.63];
  const oscillators = notes.map((frequency, index) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = index === 3 ? "triangle" : "sine";
    oscillator.frequency.value = frequency;
    gain.gain.value = index === 3 ? 0.12 : 0.2;
    oscillator.connect(gain);
    gain.connect(master);
    oscillator.start();
    return { oscillator, gain };
  });

  let step = 0;
  const timer = window.setInterval(() => {
    step += 1;
    const sequence = [0, 2, 1, 3, 2, 1];
    const next = notes[sequence[step % sequence.length]];
    oscillators[3].oscillator.frequency.setTargetAtTime(next * 2, context.currentTime, 0.8);
  }, 2600);

  return () => {
    window.clearInterval(timer);
    oscillators.forEach(({ oscillator }) => {
      try { oscillator.stop(); } catch {}
    });
    context.close().catch(() => {});
  };
}
