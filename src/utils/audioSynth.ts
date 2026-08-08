// Web Audio API ambient sound generator for Flow State
export type SoundType = "none" | "white_noise" | "rain" | "waves" | "binaural" | "synth";

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private currentType: SoundType = "none";
  private activeNodes: { stop: () => void }[] = [];
  private gainNode: GainNode | null = null;
  private masterVolume = 0.5;

  private initCtx() {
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

  public setVolume(vol: number) {
    this.masterVolume = Math.max(0, Math.min(1, vol));
    if (this.gainNode && this.ctx) {
      this.gainNode.gain.setValueAtTime(this.masterVolume * 0.3, this.ctx.currentTime);
    }
  }

  public stop() {
    this.activeNodes.forEach((n) => {
      try {
        n.stop();
      } catch (e) {
        // ignore
      }
    });
    this.activeNodes = [];
    this.currentType = "none";
  }

  public play(type: SoundType, volume = 0.5) {
    this.initCtx();
    if (!this.ctx) return;

    if (this.currentType === type && this.activeNodes.length > 0) {
      this.setVolume(volume);
      return;
    }

    this.stop();
    this.currentType = type;
    this.masterVolume = volume;

    if (type === "none") return;

    const ctx = this.ctx;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(volume * 0.25, ctx.currentTime);
    masterGain.connect(ctx.destination);
    this.gainNode = masterGain;

    if (type === "white_noise") {
      this.startWhiteNoise(ctx, masterGain);
    } else if (type === "rain") {
      this.startRainSound(ctx, masterGain);
    } else if (type === "binaural") {
      this.startBinaural(ctx, masterGain);
    } else if (type === "synth") {
      this.startAmbientSynth(ctx, masterGain);
    } else if (type === "waves") {
      this.startOceanWaves(ctx, masterGain);
    }
  }

  private startWhiteNoise(ctx: AudioContext, destination: GainNode) {
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(800, ctx.currentTime);

    noise.connect(filter);
    filter.connect(destination);
    noise.start();

    this.activeNodes.push({
      stop: () => {
        noise.stop();
        noise.disconnect();
      },
    });
  }

  private startRainSound(ctx: AudioContext, destination: GainNode) {
    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02; // Pink noise formula
      lastOut = data[i];
      data[i] *= 3.5; // Gain compensation
    }

    const rain = ctx.createBufferSource();
    rain.buffer = buffer;
    rain.loop = true;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = "bandpass";
    bandpass.frequency.setValueAtTime(1200, ctx.currentTime);
    bandpass.Q.setValueAtTime(0.8, ctx.currentTime);

    rain.connect(bandpass);
    bandpass.connect(destination);
    rain.start();

    this.activeNodes.push({
      stop: () => {
        rain.stop();
        rain.disconnect();
      },
    });
  }

  private startBinaural(ctx: AudioContext, destination: GainNode) {
    // Alpha wave (10Hz difference: 200Hz left, 210Hz right)
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();

    osc1.type = "sine";
    osc2.type = "sine";

    osc1.frequency.setValueAtTime(200, ctx.currentTime);
    osc2.frequency.setValueAtTime(210, ctx.currentTime);

    const merger = ctx.createChannelMerger(2);
    osc1.connect(merger, 0, 0);
    osc2.connect(merger, 0, 1);

    merger.connect(destination);
    osc1.start();
    osc2.start();

    this.activeNodes.push({
      stop: () => {
        osc1.stop();
        osc2.stop();
        osc1.disconnect();
        osc2.disconnect();
      },
    });
  }

  private startAmbientSynth(ctx: AudioContext, destination: GainNode) {
    // Cozy warm major chord drone
    const freqs = [130.81, 164.81, 196.0, 261.63]; // C3, E3, G3, C4
    freqs.forEach((freq) => {
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(450, ctx.currentTime);

      osc.connect(filter);
      filter.connect(destination);
      osc.start();

      this.activeNodes.push({
        stop: () => {
          osc.stop();
          osc.disconnect();
        },
      });
    });
  }

  private startOceanWaves(ctx: AudioContext, destination: GainNode) {
    const bufferSize = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";

    // LFO for wave modulation
    const lfo = ctx.createOscillator();
    lfo.frequency.setValueAtTime(0.1, ctx.currentTime); // Wave swell speed

    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(400, ctx.currentTime);

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    filter.frequency.setValueAtTime(500, ctx.currentTime);

    noise.connect(filter);
    filter.connect(destination);

    noise.start();
    lfo.start();

    this.activeNodes.push({
      stop: () => {
        noise.stop();
        lfo.stop();
        noise.disconnect();
        lfo.disconnect();
      },
    });
  }
}

export const audioEngine = new AmbientAudioEngine();
