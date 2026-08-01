/**
 * Web Audio API Synth & Sound Effects Engine
 * Provides rich ambient soundscapes, procedural SFX, and piano melodies
 * without relying on external mp3 assets that could break.
 */

class SoundEngine {
    constructor() {
        this.ctx = null;
        this.masterGain = null;
        this.isMuted = false;
        this.sfxMuted = false;
        this.isPlayingBgm = false;
        this.bgmOscillators = [];
        this.bgmTimer = null;
        this.bgmAudio = null;
        this.bgmGain = null;
        this.bgmSource = null;
        this.bgmVolumePercent = 50;
    }

    init() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioCtx();
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.value = 0.6;
            this.masterGain.connect(this.ctx.destination);

            this.bgmGain = this.ctx.createGain();
            this.bgmGain.gain.value = this.bgmVolumePercent / 100;
            this.bgmGain.connect(this.masterGain);
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    setMasterVolume(val) {
        if (this.masterGain) {
            this.masterGain.gain.setValueAtTime(val, this.ctx.currentTime);
        }
    }

    setBgmVolumePercent(percent) {
        const clamped = Math.max(0, Math.min(100, percent));
        this.bgmVolumePercent = clamped;
        const level = clamped / 100;

        if (this.bgmGain && this.ctx) {
            this.bgmGain.gain.setValueAtTime(level, this.ctx.currentTime);
        }
        if (this.bgmAudio) {
            this.bgmAudio.volume = level;
        }

        return clamped;
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        if (this.masterGain) {
            this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 0.6, this.ctx.currentTime);
        }
        return this.isMuted;
    }

    // Ambient background track from the uploaded MP3
    startAmbientBgm() {
        if (this.isPlayingBgm) return;
        this.init();
        this.isPlayingBgm = true;

        if (!this.bgmAudio) {
            this.bgmAudio = new Audio();
            this.bgmAudio.src = './Champ Has Arrived - NaaSongs.mp3';
            this.bgmAudio.loop = true;
            this.bgmAudio.volume = this.bgmVolumePercent / 100;
            this.bgmAudio.preload = 'auto';

            if (!this.bgmSource) {
                this.bgmSource = this.ctx.createMediaElementSource(this.bgmAudio);
                this.bgmSource.connect(this.bgmGain);
            }
        }

        this.bgmAudio.currentTime = 0;
        this.bgmAudio.play().catch(() => {});
    }

    stopAmbientBgm() {
        this.isPlayingBgm = false;
        if (this.bgmTimer) clearTimeout(this.bgmTimer);
        if (this.bgmAudio) {
            this.bgmAudio.pause();
        }
    }

    // Procedural Piano Notes (Soft Happy Birthday melody)
    playBirthdayMelody() {
        this.init();
        // Happy Birthday notes: [freq, durationInSec]
        const notes = [
            [261.63, 0.4], [261.63, 0.4], [293.66, 0.8], [261.63, 0.8], [349.23, 0.8], [329.63, 1.2],
            [261.63, 0.4], [261.63, 0.4], [293.66, 0.8], [261.63, 0.8], [392.00, 0.8], [349.23, 1.2],
            [261.63, 0.4], [261.63, 0.4], [523.25, 0.8], [440.00, 0.8], [349.23, 0.8], [329.63, 0.8], [293.66, 0.8],
            [466.16, 0.4], [466.16, 0.4], [440.00, 0.8], [349.23, 0.8], [392.00, 0.8], [349.23, 1.4]
        ];

        let delay = 0;
        notes.forEach(([freq, dur]) => {
            setTimeout(() => {
                if (this.isMuted) return;
                this.playPianoNote(freq, dur);
            }, delay * 1000);
            delay += dur + 0.05;
        });
    }

    playPianoNote(freq, duration = 0.8) {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

        const now = this.ctx.currentTime;
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start(now);
        osc.stop(now + duration);
    }

    // SFX: Click
    playClick() {
        if (this.isMuted || !this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(200, this.ctx.currentTime + 0.08);

        gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.08);

        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.08);
    }

    // SFX: Space Warp Sweep
    playWarp() {
        if (this.isMuted || !this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(100, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1200, this.ctx.currentTime + 1.2);

        gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.2, this.ctx.currentTime + 0.8);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 1.2);

        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start();
        osc.stop(this.ctx.currentTime + 1.2);
    }

    // SFX: Fireworks Explosion
    playFireworks() {
        if (this.isMuted || !this.ctx) return;
        // Low boom + noise crackle
        const now = this.ctx.currentTime;

        // Sub Boom
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(30, now + 0.5);

        gain.gain.setValueAtTime(0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);

        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.5);

        // Crackle Noise
        const bufferSize = this.ctx.sampleRate * 0.4;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }

        const whiteNoise = this.ctx.createBufferSource();
        whiteNoise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1000, now);
        filter.Q.setValueAtTime(3, now);

        const noiseGain = this.ctx.createGain();
        noiseGain.gain.setValueAtTime(0.15, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

        whiteNoise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(this.masterGain);

        whiteNoise.start(now);
    }

    // SFX: Balloon Pop
    playBalloonPop() {
        if (this.isMuted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'square';
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.exponentialRampToValueAtTime(80, now + 0.06);

        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.06);

        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.06);
    }

    // SFX: Candle Blow / Air
    playCandleBlow() {
        if (this.isMuted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const bufferSize = this.ctx.sampleRate * 0.8;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(500, now);
        filter.frequency.linearRampToValueAtTime(200, now + 0.8);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        noise.start(now);
    }

    // SFX: Golden Coin Ringing
    playCoinSound() {
        if (this.isMuted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc1.type = 'sine';
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(987.77, now); // B5
        osc2.frequency.setValueAtTime(1318.51, now + 0.08); // E6

        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(this.masterGain);

        osc1.start(now);
        osc1.stop(now + 0.2);
        osc2.start(now + 0.08);
        osc2.stop(now + 0.4);
    }

    // SFX: Envelope Unfold Chime
    playEnvelopeOpen() {
        if (this.isMuted || !this.ctx) return;
        const freqs = [523.25, 659.25, 783.99, 1046.50];
        freqs.forEach((freq, i) => {
            setTimeout(() => {
                this.playPianoNote(freq, 0.5);
            }, i * 70);
        });
    }

    // SFX: Victory Fanfare
    playVictory() {
        if (this.isMuted || !this.ctx) return;
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
        notes.forEach((freq, index) => {
            setTimeout(() => {
                this.playPianoNote(freq, index === 3 ? 1.2 : 0.25);
            }, index * 120);
        });
    }
}

window.soundEngine = new SoundEngine();
