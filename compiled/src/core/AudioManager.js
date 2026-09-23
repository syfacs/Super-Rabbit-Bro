export class AudioManager {
    constructor() {
        this.bgm = new Audio();
        this.bgm.loop = true;
        this.audioContext = null;
        this.quick_sounds = {};
    }
    init() {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!this.audioContext && AudioContext)
            this.audioContext = new AudioContext();
        if (this.audioContext?.state === 'suspended')
            this.audioContext.resume();
    }
    setMusic(src, { play = true } = {}) {
        if (this.bgm.src.endsWith(src)) {
            if (play)
                this.playMusic();
            return;
        }
        this.bgm.src = src;
        if (play)
            this.playMusic();
    }
    playMusic() {
        this.bgm.play().catch(() => { });
    }
    stopMusic() {
        this.bgm.pause();
    }
    playQuickSound(src, key) {
        const main = this;
        const data = {
            sound: new Audio(src),
            cleanup() {
                data.sound.removeEventListener('ended', data.cleanup);
                data.sound.remove();
                // remove
                if (!main.quick_sounds[key])
                    return;
                const idx = main.quick_sounds[key];
                if (idx !== -1) {
                    main.quick_sounds[key].splice(idx, 1);
                    if (main.quick_sounds[key].length === 0)
                        delete main.quick_sounds[key];
                }
            }
        };
        data.sound.play().catch(() => { });
        data.sound.addEventListener('ended', data.cleanup, { once: true });
        if (!this.quick_sounds[key])
            this.quick_sounds[key] = [];
        this.quick_sounds[key].push(data);
        return data;
    }
    stopQuickSound(key) {
        const container = this.quick_sounds[key];
        if (!container)
            return;
        container.forEach(v => v.cleanup());
    }
    stopAllQuickSounds() {
        Object.values(this.quick_sounds).forEach(v => v.cleanup());
    }
    playTone(freq, type, duration, volume, slideFreq) {
        if (!this.audioContext || this.audioContext.state !== 'running')
            return;
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        osc.type = type;
        osc.connect(gain);
        gain.connect(this.audioContext.destination);
        osc.frequency.setValueAtTime(freq, this.audioContext.currentTime);
        if (slideFreq) {
            osc.frequency.exponentialRampToValueAtTime(slideFreq, this.audioContext.currentTime + duration);
        }
        gain.gain.setValueAtTime(volume, this.audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
        osc.start();
        osc.stop(this.audioContext.currentTime + duration);
    }
    createEffects() {
        return {
            jump: () => this.playTone(350, 'square', 0.2, 0.04, 600),
            stomp: () => {
                this.playQuickSound('audio/Super Mario 64 Damage Sound Effect.mp3');
                this.playTone(150, 'sawtooth', 0.15, 0.05, 50);
            },
            hurt: () => {
                this.playQuickSound('audio/Super Mario 64 Damage Sound Effect.mp3');
                this.playTone(120, 'triangle', 0.3, 0.08, 40);
            },
            coin: () => this.playTone(800, 'sine', 0.1, 0.03, 1200),
            bounce: () => this.playTone(250, 'sine', 0.3, 0.05, 700),
            death: () => {
                this.stopMusic();
                this.playQuickSound('audio/Mario Fall (Waa) - Sound Effect (HD).mp3');
                this.playTone(300, 'sawtooth', 0.15, 0.08, 200);
                setTimeout(() => this.playTone(250, 'sawtooth', 0.15, 0.08, 150), 200);
                setTimeout(() => this.playTone(200, 'sawtooth', 0.5, 0.08, 50), 400);
            },
            win: () => {
                this.stopMusic();
                this.playQuickSound('audio/Super Mario Bros. Music - Level Complete.mp3');
            },
            gameover: () => this.playQuickSound('audio/Mario Death - Sound Effect (HD).mp3'),
        };
    }
}
