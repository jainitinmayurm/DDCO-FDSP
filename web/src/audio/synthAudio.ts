/**
 * Zero-asset Web Audio API synthesizer for subtle alarm hooter and water spray hiss.
 * Always starts muted; callers unlock audio only after explicit user interaction.
 */
class SynthAudioEngine {
  private ctx: AudioContext | null = null;
  private alarmOsc: OscillatorNode | null = null;
  private alarmGain: GainNode | null = null;
  private alarmTimer: number | null = null;
  private spraySource: AudioBufferSourceNode | null = null;
  private sprayGain: GainNode | null = null;
  private muted = true;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setMuted(muted: boolean, alarmActive: boolean, sprayActive: boolean) {
    this.muted = muted;
    if (muted) {
      this.stopAll();
      return;
    }
    this.ensureContext();
    this.syncOutputs(alarmActive, sprayActive);
  }

  public syncOutputs(alarmActive: boolean, sprayActive: boolean) {
    if (this.muted) {
      this.stopAll();
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (alarmActive) {
      this.startAlarm(ctx);
    } else {
      this.stopAlarm();
    }

    if (sprayActive) {
      this.startSpray(ctx);
    } else {
      this.stopSpray();
    }
  }

  private startAlarm(ctx: AudioContext) {
    if (this.alarmOsc) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = 680;
    gain.gain.value = 0.035;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();

    let high = true;
    this.alarmTimer = window.setInterval(() => {
      if (!this.alarmOsc || !this.ctx) return;
      high = !high;
      this.alarmOsc.frequency.setTargetAtTime(high ? 820 : 620, this.ctx.currentTime, 0.04);
    }, 450);

    this.alarmOsc = osc;
    this.alarmGain = gain;
  }

  private stopAlarm() {
    if (this.alarmTimer !== null) {
      window.clearInterval(this.alarmTimer);
      this.alarmTimer = null;
    }
    if (this.alarmOsc) {
      try {
        this.alarmOsc.stop();
        this.alarmOsc.disconnect();
      } catch {
        // ignore
      }
      this.alarmOsc = null;
    }
    if (this.alarmGain) {
      try {
        this.alarmGain.disconnect();
      } catch {
        // ignore
      }
      this.alarmGain = null;
    }
  }

  private startSpray(ctx: AudioContext) {
    if (this.spraySource) return;
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2600;
    filter.Q.value = 0.65;

    const gain = ctx.createGain();
    gain.gain.value = 0.04;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();

    this.spraySource = source;
    this.sprayGain = gain;
  }

  private stopSpray() {
    if (this.spraySource) {
      try {
        this.spraySource.stop();
        this.spraySource.disconnect();
      } catch {
        // ignore
      }
      this.spraySource = null;
    }
    if (this.sprayGain) {
      try {
        this.sprayGain.disconnect();
      } catch {
        // ignore
      }
      this.sprayGain = null;
    }
  }

  public stopAll() {
    this.stopAlarm();
    this.stopSpray();
  }
}

export const synthAudio = new SynthAudioEngine();
