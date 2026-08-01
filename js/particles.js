/**
 * Particles, Starfield, Fireworks, Confetti, and Physics Engine
 */

class ParticleEngine {
    constructor() {
        this.canvas = document.getElementById('bg-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.width = window.innerWidth;
        this.height = window.innerHeight;

        this.stars = [];
        this.warpSpeed = 1;
        this.targetWarpSpeed = 1;
        this.isWarping = false;

        this.fireworks = [];
        this.particles = [];
        this.confetti = [];
        this.coins = [];
        this.lanterns = [];
        this.mouseTrail = [];

        this.mouse = { x: -100, y: -100 };

        this.initCanvas();
        this.createStarfield(400);
        this.bindEvents();
        this.animate();
    }

    initCanvas() {
        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.canvas.width = this.width;
        this.canvas.height = this.height;
    }

    bindEvents() {
        window.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;

            // Spawn mouse sparkles
            for (let i = 0; i < 2; i++) {
                this.mouseTrail.push({
                    x: e.clientX + (Math.random() - 0.5) * 10,
                    y: e.clientY + (Math.random() - 0.5) * 10,
                    vx: (Math.random() - 0.5) * 1.5,
                    vy: (Math.random() - 0.5) * 1.5,
                    size: Math.random() * 3 + 1,
                    color: Math.random() > 0.5 ? '#ffd700' : '#00f3ff',
                    alpha: 1,
                    decay: Math.random() * 0.03 + 0.015
                });
            }
        });

        window.addEventListener('click', (e) => {
            if (this.isWarping) return;
            // Launch minor firework explosion at click position
            this.launchFirework(e.clientX, e.clientY);
        });
    }

    createStarfield(count) {
        this.stars = [];
        for (let i = 0; i < count; i++) {
            this.stars.push({
                x: (Math.random() - 0.5) * this.width * 2,
                y: (Math.random() - 0.5) * this.height * 2,
                z: Math.random() * this.width,
                pz: 0,
                color: ['#ffffff', '#ffd700', '#7928ca', '#00f3ff'][Math.floor(Math.random() * 4)],
                size: Math.random() * 1.5 + 0.5
            });
            this.stars[i].pz = this.stars[i].z;
        }
    }

    triggerSpaceWarp(duration = 2500) {
        this.isWarping = true;
        this.targetWarpSpeed = 25;
        setTimeout(() => {
            this.targetWarpSpeed = 1;
            setTimeout(() => {
                this.isWarping = false;
            }, 1000);
        }, duration);
    }

    // Launch Fireworks
    launchFirework(x = null, y = null) {
        const targetX = x !== null ? x : Math.random() * (this.width - 200) + 100;
        const targetY = y !== null ? y : Math.random() * (this.height * 0.4) + 100;
        const startX = targetX + (Math.random() - 0.5) * 100;
        const startY = this.height;

        this.fireworks.push({
            x: startX,
            y: startY,
            tx: targetX,
            ty: targetY,
            vx: (targetX - startX) / 30,
            vy: (targetY - startY) / 30,
            color: ['#ffd700', '#ff007f', '#00f3ff', '#a855f7', '#ff4500'][Math.floor(Math.random() * 5)],
            trail: []
        });

        if (window.soundEngine) {
            window.soundEngine.playFireworks();
        }
    }

    explodeFirework(x, y, baseColor) {
        const particleCount = 80;
        for (let i = 0; i < particleCount; i++) {
            const angle = (Math.PI * 2 / particleCount) * i + Math.random() * 0.2;
            const speed = Math.random() * 6 + 2;
            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                gravity: 0.08,
                color: baseColor,
                alpha: 1,
                decay: Math.random() * 0.02 + 0.01,
                size: Math.random() * 3 + 1.5
            });
        }
    }

    // Launch Confetti Shower
    triggerConfettiBurst(count = 120) {
        const colors = ['#ffd700', '#ff007f', '#00f3ff', '#a855f7', '#ffffff', '#ff9900'];
        for (let i = 0; i < count; i++) {
            this.confetti.push({
                x: Math.random() * this.width,
                y: -20,
                vx: (Math.random() - 0.5) * 4,
                vy: Math.random() * 4 + 2,
                rotation: Math.random() * 360,
                rSpeed: (Math.random() - 0.5) * 10,
                color: colors[Math.floor(Math.random() * colors.length)],
                size: Math.random() * 8 + 6,
                shape: Math.random() > 0.3 ? 'rect' : 'circle',
                alpha: 1
            });
        }
        if (window.soundEngine) {
            window.soundEngine.playConfetti();
        }
    }

    // Trigger Flying Golden Coins (For Treasure Chest)
    triggerCoinShower(count = 50) {
        const startX = this.width / 2;
        const startY = this.height / 2 + 100;
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const velocity = Math.random() * 12 + 4;
            this.coins.push({
                x: startX,
                y: startY,
                vx: Math.cos(angle) * velocity,
                vy: Math.sin(angle) * velocity - 8,
                gravity: 0.3,
                rotation: Math.random() * Math.PI * 2,
                vRot: (Math.random() - 0.5) * 0.2,
                size: Math.random() * 10 + 12,
                alpha: 1,
                bounce: 0.6
            });
        }
        if (window.soundEngine) {
            for (let j = 0; j < 5; j++) {
                setTimeout(() => window.soundEngine.playCoinSound(), j * 80);
            }
        }
    }

    // Launch Sky Lanterns (For Ending Sequence)
    spawnSkyLanterns(count = 25) {
        this.lanterns = [];
        for (let i = 0; i < count; i++) {
            this.lanterns.push({
                x: Math.random() * this.width,
                y: this.height + Math.random() * 300,
                vy: -(Math.random() * 1.2 + 0.6),
                vx: Math.sin(Math.random() * Math.PI) * 0.4,
                width: Math.random() * 16 + 18,
                height: Math.random() * 24 + 28,
                alpha: 0.85,
                sway: Math.random() * 0.05
            });
        }
    }

    animate() {
        // Clear background with translucent overlay for motion trail
        this.ctx.fillStyle = 'rgba(8, 7, 17, 0.35)';
        this.ctx.fillRect(0, 0, this.width, this.height);

        // Smooth interpolate warp speed
        this.warpSpeed += (this.targetWarpSpeed - this.warpSpeed) * 0.08;

        // Render Starfield
        const cx = this.width / 2;
        const cy = this.height / 2;

        this.stars.forEach(star => {
            star.z -= this.warpSpeed;
            if (star.z <= 0) {
                star.z = this.width;
                star.x = (Math.random() - 0.5) * this.width * 2;
                star.y = (Math.random() - 0.5) * this.height * 2;
                star.pz = star.z;
            }

            const k = 128 / star.z;
            const px = star.x * k + cx;
            const py = star.y * k + cy;

            if (px >= 0 && px <= this.width && py >= 0 && py <= this.height) {
                const pk = 128 / (star.pz || star.z);
                const ppx = star.x * pk + cx;
                const ppy = star.y * pk + cy;

                const size = (1 - star.z / this.width) * star.size * (this.warpSpeed > 5 ? 2 : 1);
                this.ctx.beginPath();
                if (this.warpSpeed > 3) {
                    this.ctx.strokeStyle = star.color;
                    this.ctx.lineWidth = size;
                    this.ctx.moveTo(ppx, ppy);
                    this.ctx.lineTo(px, py);
                    this.ctx.stroke();
                } else {
                    this.ctx.fillStyle = star.color;
                    this.ctx.arc(px, py, size, 0, Math.PI * 2);
                    this.ctx.fill();
                }
            }
            star.pz = star.z;
        });

        // Render Mouse Trail Sparkles
        for (let i = this.mouseTrail.length - 1; i >= 0; i--) {
            const p = this.mouseTrail[i];
            p.x += p.vx;
            p.y += p.vy;
            p.alpha -= p.decay;

            if (p.alpha <= 0) {
                this.mouseTrail.splice(i, 1);
                continue;
            }

            this.ctx.save();
            this.ctx.globalAlpha = p.alpha;
            this.ctx.fillStyle = p.color;
            this.ctx.shadowBlur = 8;
            this.ctx.shadowColor = p.color;
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        }

        // Render Fireworks Launch Rockets
        for (let i = this.fireworks.length - 1; i >= 0; i--) {
            const fw = this.fireworks[i];
            fw.x += fw.vx;
            fw.y += fw.vy;

            fw.trail.push({ x: fw.x, y: fw.y });
            if (fw.trail.length > 8) fw.trail.shift();

            // Draw rocket trail
            this.ctx.beginPath();
            this.ctx.strokeStyle = fw.color;
            this.ctx.lineWidth = 2;
            for (let j = 0; j < fw.trail.length - 1; j++) {
                this.ctx.moveTo(fw.trail[j].x, fw.trail[j].y);
                this.ctx.lineTo(fw.trail[j + 1].x, fw.trail[j + 1].y);
            }
            this.ctx.stroke();

            // Check arrival at target
            const dist = Math.hypot(fw.tx - fw.x, fw.ty - fw.y);
            if (dist < 15 || fw.y <= fw.ty) {
                this.explodeFirework(fw.x, fw.y, fw.color);
                this.fireworks.splice(i, 1);
            }
        }

        // Render Exploding Firework Particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += p.gravity;
            p.alpha -= p.decay;

            if (p.alpha <= 0) {
                this.particles.splice(i, 1);
                continue;
            }

            this.ctx.save();
            this.ctx.globalAlpha = p.alpha;
            this.ctx.fillStyle = p.color;
            this.ctx.shadowBlur = 10;
            this.ctx.shadowColor = p.color;
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        }

        // Render Confetti
        for (let i = this.confetti.length - 1; i >= 0; i--) {
            const c = this.confetti[i];
            c.x += c.vx;
            c.y += c.vy;
            c.rotation += c.rSpeed;

            if (c.y > this.height + 20) {
                this.confetti.splice(i, 1);
                continue;
            }

            this.ctx.save();
            this.ctx.translate(c.x, c.y);
            this.ctx.rotate((c.rotation * Math.PI) / 180);
            this.ctx.fillStyle = c.color;

            if (c.shape === 'rect') {
                this.ctx.fillRect(-c.size / 2, -c.size / 4, c.size, c.size / 2);
            } else {
                this.ctx.beginPath();
                this.ctx.arc(0, 0, c.size / 2, 0, Math.PI * 2);
                this.ctx.fill();
            }
            this.ctx.restore();
        }

        // Render Coins
        for (let i = this.coins.length - 1; i >= 0; i--) {
            const coin = this.coins[i];
            coin.x += coin.vx;
            coin.y += coin.vy;
            coin.vy += coin.gravity;
            coin.rotation += coin.vRot;

            if (coin.y >= this.height - 40) {
                coin.y = this.height - 40;
                coin.vy = -coin.vy * coin.bounce;
                coin.vx *= 0.8;
                if (Math.abs(coin.vy) < 1) coin.alpha -= 0.02;
            }

            if (coin.alpha <= 0) {
                this.coins.splice(i, 1);
                continue;
            }

            this.ctx.save();
            this.ctx.globalAlpha = coin.alpha;
            this.ctx.translate(coin.x, coin.y);
            this.ctx.rotate(coin.rotation);

            // Draw Shiny Gold Coin
            this.ctx.beginPath();
            this.ctx.fillStyle = '#ffd700';
            this.ctx.shadowBlur = 12;
            this.ctx.shadowColor = '#ffd700';
            this.ctx.arc(0, 0, coin.size, 0, Math.PI * 2);
            this.ctx.fill();

            // Inner rim
            this.ctx.beginPath();
            this.ctx.strokeStyle = '#b8860b';
            this.ctx.lineWidth = 2;
            this.ctx.arc(0, 0, coin.size * 0.7, 0, Math.PI * 2);
            this.ctx.stroke();

            // Dollar / Star symbol inside
            this.ctx.fillStyle = '#b8860b';
            this.ctx.font = `bold ${coin.size * 0.9}px sans-serif`;
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText('★', 0, 0);

            this.ctx.restore();
        }

        // Render Sky Lanterns
        for (let i = 0; i < this.lanterns.length; i++) {
            const l = this.lanterns[i];
            l.y += l.vy;
            l.x += Math.sin(l.y * 0.01) * 0.5;

            this.ctx.save();
            this.ctx.globalAlpha = l.alpha;
            this.ctx.fillStyle = '#ffaa33';
            this.ctx.shadowBlur = 20;
            this.ctx.shadowColor = '#ff6600';

            // Lantern silhouette
            this.ctx.beginPath();
            this.ctx.roundRect(l.x - l.width / 2, l.y - l.height / 2, l.width, l.height, [6, 6, 2, 2]);
            this.ctx.fill();

            // Inner warm flame glow
            this.ctx.fillStyle = '#ffffcc';
            this.ctx.shadowBlur = 10;
            this.ctx.shadowColor = '#ffffff';
            this.ctx.beginPath();
            this.ctx.arc(l.x, l.y + l.height * 0.2, l.width * 0.25, 0, Math.PI * 2);
            this.ctx.fill();

            this.ctx.restore();
        }

        requestAnimationFrame(() => this.animate());
    }
}

window.particleEngine = new ParticleEngine();
