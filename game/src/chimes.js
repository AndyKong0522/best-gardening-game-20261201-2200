const melodies = new Map([
  ['select', [480]],
  ['sow', [440, 587]],
  ['water', [740, 620]],
  ['harvest', [523, 659, 880]],
  ['clear', [290, 430]],
  ['trade', [660, 990]],
  ['day', [392, 523]],
  ['finish', [392, 523, 659, 784]],
]);

export function gardenChimes() {
  let context;

  function unlock() {
    const Audio = window.AudioContext ?? window.webkitAudioContext;
    if (!Audio) return;
    context ??= new Audio();
    if (context.state !== 'running') void context.resume().catch(() => {});
  }

  function play(cue) {
    const phrase = melodies.get(cue);
    if (!phrase || !context) return;
    const now = context.currentTime;
    phrase.forEach((frequency, step) => {
      const attack = now + step * 0.062;
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      oscillator.type = 'triangle';
      oscillator.frequency.setValueAtTime(frequency, attack);
      envelope.gain.setValueAtTime(0.0001, attack);
      envelope.gain.exponentialRampToValueAtTime(0.042, attack + 0.012);
      envelope.gain.exponentialRampToValueAtTime(0.0001, attack + 0.14);
      oscillator.connect(envelope);
      envelope.connect(context.destination);
      oscillator.onended = () => {
        oscillator.disconnect();
        envelope.disconnect();
      };
      oscillator.start(attack);
      oscillator.stop(attack + 0.15);
    });
  }

  return { unlock, play };
}
