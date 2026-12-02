const NOTES = {
  sow: [440, 587], water: [740, 620], harvest: [523, 659, 880],
  clear: [290, 430], trade: [660, 990], day: [392, 523], finish: [392, 523, 659, 784],
  select: [480],
};

export function createSound() {
  let audio;
  return function play(kind) {
    const notes = NOTES[kind];
    if (!notes || !window.AudioContext) return;
    audio ??= new AudioContext();
    if (audio.state !== 'running') audio.resume().catch(() => {});
    for (const [index, pitch] of notes.entries()) {
      const start = audio.currentTime + index * .062;
      const tone = audio.createOscillator();
      const volume = audio.createGain();
      tone.type = 'triangle';
      tone.frequency.value = pitch;
      volume.gain.setValueAtTime(.0001, start);
      volume.gain.exponentialRampToValueAtTime(.042, start + .012);
      volume.gain.exponentialRampToValueAtTime(.0001, start + .14);
      tone.connect(volume).connect(audio.destination);
      tone.start(start);
      tone.stop(start + .15);
    }
  };
}
