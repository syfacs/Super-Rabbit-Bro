export class BackgroundRenderer {
    constructor({ ctx }) {
        this.ctx = ctx;
        this.stars = [];
        this.imageCache = new Map();
    }

    resize(width, height) {
        this.stars = Array.from({ length: 150 }, () => ({
            x: Math.random() * width * 3,
            y: Math.random() * height * 3,
            size: Math.random() * 2.5 + 0.5,
            alpha: Math.random(),
        }));
    }

    getImage(src) {
        if (!src) return null;
        if (!this.imageCache.has(src)) {
            const image = new Image();
            image.src = src;
            this.imageCache.set(src, image);
        }
        return this.imageCache.get(src);
    }

    drawImageLayer(layer, { width, height, camera }) {
        const image = this.getImage(layer.image);
        if (!image?.complete || !image.naturalWidth) return;

        const speedX = layer.scrollSpeed?.x ?? layer.scrollSpeed ?? 0;
        const speedY = layer.scrollSpeed?.y ?? 0;
        const scale = layer.scale ?? Math.max(width / image.naturalWidth, height / image.naturalHeight);
        const drawWidth = image.naturalWidth * scale;
        const drawHeight = image.naturalHeight * scale;
        const repeat = layer.repeat ?? 'x';
        let x = (-(camera.x * speedX) + (layer.offsetX ?? 0)) % drawWidth;
        let y = (-(camera.y * speedY) + (layer.offsetY ?? 0)) % drawHeight;
        if (x > 0) x -= drawWidth;
        if (y > 0) y -= drawHeight;

        const maxX = repeat.includes('x') ? width + drawWidth : x + drawWidth;
        const maxY = repeat.includes('y') ? height + drawHeight : y + drawHeight;
        for (let drawX = x; drawX < maxX; drawX += drawWidth) {
            for (let drawY = y; drawY < maxY; drawY += drawHeight) {
                this.ctx.drawImage(image, drawX, drawY, drawWidth, drawHeight);
                if (!repeat.includes('y')) break;
            }
            if (!repeat.includes('x')) break;
        }
    }

    draw({ width, height, camera, level, definition }) {
        level = definition?.backgroundTheme ?? level;
        const ctx = this.ctx;
        ctx.save();
        const gradient = ctx.createLinearGradient(0, 0, 0, height);
        if (level === 3) { gradient.addColorStop(0, '#1e3a8a'); gradient.addColorStop(1, '#7dd3fc'); }
        else if (level === 4) { gradient.addColorStop(0, '#082f49'); gradient.addColorStop(1, '#bae6fd'); }
        else if (level === 5) { gradient.addColorStop(0, '#020617'); gradient.addColorStop(1, '#1e293b'); }
        else if (level === 6) { gradient.addColorStop(0, '#2e1065'); gradient.addColorStop(1, '#9d174d'); }
        else { gradient.addColorStop(0, '#0f172a'); gradient.addColorStop(1, '#7c2d12'); }
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);

        ctx.fillStyle = '#FFF';
        for (const star of this.stars) {
            ctx.globalAlpha = star.alpha * 0.8;
            let sx = (star.x - camera.x * 0.05) % (width * 2);
            let sy = (star.y - camera.y * 0.02) % (height * 2);
            if (sx < -50) sx += width * 2 + 50;
            if (sy < -50) sy += height * 2 + 50;
            ctx.beginPath(); ctx.arc(sx, sy, star.size, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;

        if (level === 4) {
            this.drawThundraParallax(width, height, camera);
        } else if (definition?.parallax?.length) {
            // Index 0 is the furthest layer; larger indices are closer.
            definition.parallax.forEach(layer => this.drawImageLayer(layer, { width, height, camera }));
        } else {
            if (level !== 5) this.drawMoon(width, height, camera);
            const layers = {
                1: [[0.1, 0.05, '#431407', height - 100, 0.002, 150], [0.3, 0.1, '#7c2d12', height, 0.01, 80]],
                2: [[0.15, 0.05, '#064e3b', height - 50, 0.003, 120], [0.35, 0.1, '#065f46', height + 50, 0.005, 90]],
                3: [[0.1, 0.05, 'rgba(255,255,255,0.15)', height - 200, 0.004, 100], [0.25, 0.1, 'rgba(255,255,255,0.25)', height, 0.006, 70]],
                5: [[0.1, 0.05, '#4c0519', height - 100, 0.003, 200], [0.2, 0.1, '#881337', height - 50, 0.005, 100]],
            };
            if (level === 5) this.drawParallaxLayer(camera.x, camera.y, 0.2, 0.1, '#0f172a', 0, 0.01, 150, width, height, true);
            else (layers[level] ?? []).forEach(args => this.drawParallaxLayer(camera.x, camera.y, ...args, width, height));
        }

        ctx.restore();
    }

    drawThundraParallax(width, height, camera) {
        const ctx = this.ctx;

        const aurora = (speed, phase, alpha, amplitude, yBase) => {
            ctx.beginPath();
            ctx.moveTo(0, yBase);
            for (let x = 0; x <= this.ctx.canvas.width; x += 18) {
                const wx = x + camera.x * speed;
                const y = yBase + Math.sin(wx * 0.004 + phase) * amplitude + Math.cos(wx * 0.009 + phase) * amplitude * 0.35;
                ctx.lineTo(x, y);
            }
            ctx.lineTo(this.ctx.canvas.width, 0);
            ctx.lineTo(0, 0);
            ctx.closePath();
            ctx.fillStyle = `rgba(103,232,249,${alpha})`;
            ctx.fill();
        };

        aurora(0.035, 0, 0.06, 55, height * 0.38);
        aurora(0.055, 1.8, 0.045, 40, height * 0.48);

        const drawMountainLayer = (speed, baseY, amplitude, frequency, color, snowAlpha) => {
            ctx.beginPath();
            ctx.moveTo(0, height);
            for (let x = 0; x <= width; x += 24) {
                const wx = x + camera.x * speed;
                const ridge = Math.abs(Math.sin(wx * frequency)) * amplitude;
                const secondary = Math.abs(Math.sin(wx * frequency * 0.47 + 1.3)) * amplitude * 0.42;
                const y = baseY - ridge - secondary - camera.y * speed * 0.08;
                ctx.lineTo(x, y);
            }
            ctx.lineTo(width, height);
            ctx.closePath();
            ctx.fillStyle = color;
            ctx.fill();

            ctx.beginPath();
            ctx.moveTo(0, baseY);
            for (let x = 0; x <= width; x += 24) {
                const wx = x + camera.x * speed;
                const ridge = Math.abs(Math.sin(wx * frequency)) * amplitude;
                const secondary = Math.abs(Math.sin(wx * frequency * 0.47 + 1.3)) * amplitude * 0.42;
                const y = baseY - ridge - secondary - camera.y * speed * 0.08;
                ctx.lineTo(x, y + Math.min(18, amplitude * 0.16));
            }
            ctx.lineTo(width, baseY);
            ctx.closePath();
            ctx.fillStyle = `rgba(248,250,252,${snowAlpha})`;
            ctx.fill();
        };

        drawMountainLayer(0.10, height * 0.72, 150, 0.006, '#334155', 0.65);
        drawMountainLayer(0.18, height * 0.82, 110, 0.009, '#475569', 0.5);
        drawMountainLayer(0.28, height * 0.91, 75, 0.014, '#64748b', 0.35);
    }

    drawMoon(width, height, camera) {
        const ctx = this.ctx;
        const moonX = width - 300 - camera.x * 0.02;
        const moonY = 150 - camera.y * 0.02;
        ctx.fillStyle = '#FEF08A'; ctx.shadowBlur = 60; ctx.shadowColor = '#FDE047';
        ctx.beginPath(); ctx.arc(moonX, moonY, 120, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(202, 138, 4, 0.15)';
        [[-40, -30, 25], [50, 40, 35], [-20, 50, 15]].forEach(([x, y, r]) => {
            ctx.beginPath(); ctx.arc(moonX + x, moonY + y, r, 0, Math.PI * 2); ctx.fill();
        });
    }

    drawParallaxLayer(camX, camY, speedX, speedY, color, baseHeight, frequency, amplitude, width, height, underground = false) {
        const ctx = this.ctx;
        ctx.fillStyle = color;
        ctx.beginPath();
        if (underground) {
            ctx.moveTo(0, 0);
            for (let i = 0; i <= width; i += 30) {
                const wx = i + camX * speedX;
                const y = Math.abs(Math.sin(wx * frequency)) * amplitude + Math.cos(wx * frequency * 2) * amplitude / 2;
                ctx.lineTo(i, y);
            }
            ctx.lineTo(width, 0); ctx.fill();
            ctx.beginPath(); ctx.moveTo(0, height);
            for (let i = 0; i <= width; i += 30) {
                const wx = i + camX * speedX + 100;
                const y = height - (Math.abs(Math.sin(wx * frequency)) * amplitude + Math.cos(wx * frequency * 2) * amplitude / 2);
                ctx.lineTo(i, y);
            }
            ctx.lineTo(width, height); ctx.fill();
            return;
        }
        ctx.moveTo(0, height);
        for (let i = 0; i <= width; i += 20) {
            const wx = i + camX * speedX;
            const y = baseHeight - camY * speedY - Math.sin(wx * frequency) * amplitude - Math.cos(wx * frequency * 0.5) * amplitude * 0.5;
            ctx.lineTo(i, y);
        }
        ctx.lineTo(width, height); ctx.fill();
    }
}
