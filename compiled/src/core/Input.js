export class Input {
    constructor() {
        this.keys = { left: false, right: false, up: false, down: false, restart: false };
        this.bindKeyboard();
        this.bindTouch();
    }
    bindKeyboard() {
        const set = (value) => (event) => {
            const key = this.keyFromCode(event.code);
            if (!key)
                return;
            this.keys[key] = value;
            if (key === 'up')
                event.preventDefault();
        };
        window.addEventListener('keydown', set(true));
        window.addEventListener('keyup', set(false));
    }
    bindTouch() {
        const mappings = {
            'btn-left': 'left',
            'btn-right': 'right',
            'btn-jump': 'up',
        };
        Object.entries(mappings).forEach(([id, key]) => {
            const element = document.getElementById(id);
            if (!element)
                return;
            const set = (value) => (event) => {
                event.preventDefault();
                this.keys[key] = value;
            };
            element.addEventListener('pointerdown', set(true));
            element.addEventListener('pointerup', set(false));
            element.addEventListener('pointercancel', set(false));
            element.addEventListener('pointerleave', set(false));
        });
    }
    consume(key) {
        const value = this.keys[key];
        this.keys[key] = false;
        return value;
    }
    keyFromCode(code) {
        if (['ArrowLeft', 'KeyA'].includes(code))
            return 'left';
        if (['ArrowRight', 'KeyD'].includes(code))
            return 'right';
        if (['ArrowUp', 'KeyW', 'Space'].includes(code))
            return 'up';
        if (['ArrowDown', 'KeyS'].includes(code))
            return 'down';
        if (code === 'KeyR')
            return 'restart';
        return null;
    }
}
