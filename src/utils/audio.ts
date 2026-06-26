/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

class AudioSynth {
  private ctx: AudioContext | null = null;
  private soundEnabled: boolean = true;
  private volume: number = 0.5;
  private musicInterval: any = null;
  private currentSource: OscillatorNode | null = null;

  constructor() {
    // AudioContext is initialized lazily on first user interaction to bypass browser autoplay policies
  }

  private initContext() {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  public setEnabled(enabled: boolean) {
    this.soundEnabled = enabled;
    if (!enabled) {
      this.stopMusic();
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
  }

  private createGain(duration: number, startVol: number = 1, endVol: number = 0.001): GainNode | null {
    if (!this.ctx) return null;
    const gainNode = this.ctx.createGain();
    const now = this.ctx.currentTime;
    gainNode.gain.setValueAtTime(startVol * this.volume * 0.4, now);
    gainNode.gain.exponentialRampToValueAtTime(endVol * this.volume * 0.4, now + duration);
    return gainNode;
  }

  public playClick() {
    if (!this.soundEnabled) return;
    this.initContext();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.createGain(0.08, 0.5);
    if (!gain) return;

    osc.type = "sine";
    osc.frequency.setValueAtTime(800, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(300, this.ctx.currentTime + 0.08);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.08);
  }

  public playJump() {
    if (!this.soundEnabled) return;
    this.initContext();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.createGain(0.18, 0.6);
    if (!gain) return;

    osc.type = "triangle";
    osc.frequency.setValueAtTime(150, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(600, this.ctx.currentTime + 0.18);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.18);
  }

  public playCollect() {
    if (!this.soundEnabled) return;
    this.initContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    
    // Play two beautiful sequential high tones (classic retro coin sound)
    const playTone = (freq: number, startOffset: number, dur: number) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.2 * this.volume, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.001 * this.volume, now + startOffset + dur);

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + startOffset);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now + startOffset);
      osc.stop(now + startOffset + dur);
    };

    playTone(987.77, 0, 0.08); // B5
    playTone(1318.51, 0.06, 0.15); // E6
  }

  public playHit() {
    if (!this.soundEnabled) return;
    this.initContext();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.createGain(0.25, 0.8);
    if (!gain) return;

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(120, this.ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(40, this.ctx.currentTime + 0.25);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.25);
  }

  public playLevelUp() {
    if (!this.soundEnabled) return;
    this.initContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const melody = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    const noteDuration = 0.12;

    melody.forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.25 * this.volume, now + idx * noteDuration);
      gain.gain.exponentialRampToValueAtTime(0.001 * this.volume, now + idx * noteDuration + noteDuration * 1.5);

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * noteDuration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now + idx * noteDuration);
      osc.stop(now + idx * noteDuration + noteDuration * 1.5);
    });
  }

  public playGameOver() {
    if (!this.soundEnabled) return;
    this.initContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const melody = [392.00, 349.23, 311.13, 261.63]; // G4, F4, Eb4, C4
    const noteDuration = 0.2;

    melody.forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.3 * this.volume, now + idx * noteDuration);
      gain.gain.linearRampToValueAtTime(0.001 * this.volume, now + idx * noteDuration + noteDuration * 1.2);

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(freq, now + idx * noteDuration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now + idx * noteDuration);
      osc.stop(now + idx * noteDuration + noteDuration * 1.2);
    });
  }

  public startMusic() {
    if (!this.soundEnabled) return;
    this.initContext();
    if (!this.ctx) return;
    
    this.stopMusic();

    // Catchy pentatonic loop (classic Thai country / Isan music vibe)
    // Notes: C4, D4, E4, G4, A4, C5...
    const scale = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25];
    const bassScale = [130.81, 146.83, 164.81, 196.00];

    // Simple rhythmic pattern
    const pattern = [0, 2, 4, 3, 2, 4, 3, 5];
    const bassPattern = [0, 2, 3, 1];
    let step = 0;

    const playStep = () => {
      if (!this.ctx || !this.soundEnabled) return;
      const now = this.ctx.currentTime;

      // Melody note
      const noteFreq = scale[pattern[step % pattern.length]];
      const melOsc = this.ctx.createOscillator();
      const melGain = this.ctx.createGain();
      melGain.gain.setValueAtTime(0.06 * this.volume, now);
      melGain.gain.exponentialRampToValueAtTime(0.001 * this.volume, now + 0.15);

      melOsc.type = "triangle";
      melOsc.frequency.setValueAtTime(noteFreq, now);
      melOsc.connect(melGain);
      melGain.connect(this.ctx.destination);
      melOsc.start(now);
      melOsc.stop(now + 0.18);

      // Bass note on alternate beats
      if (step % 2 === 0) {
        const bassFreq = bassScale[bassPattern[(step / 2) % bassPattern.length]];
        const bassOsc = this.ctx.createOscillator();
        const bassGain = this.ctx.createGain();
        bassGain.gain.setValueAtTime(0.12 * this.volume, now);
        bassGain.gain.exponentialRampToValueAtTime(0.001 * this.volume, now + 0.3);

        bassOsc.type = "sine";
        bassOsc.frequency.setValueAtTime(bassFreq, now);
        bassOsc.connect(bassGain);
        bassGain.connect(this.ctx.destination);
        bassOsc.start(now);
        bassOsc.stop(now + 0.35);
      }

      step++;
    };

    // Trigger notes every 250ms (120 BPM)
    this.musicInterval = setInterval(playStep, 250);
  }

  public stopMusic() {
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }
}

export const audio = new AudioSynth();
