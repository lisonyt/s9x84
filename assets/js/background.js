(function() {
    const canvas = document.createElement('canvas');
    canvas.id = 'bgCanvas';
    canvas.style.cssText = 'position: fixed; top: 0; left: 0; width: 100%; height: 100%; z-index: -1;';
    document.body.insertBefore(canvas, document.body.firstChild);

    const ctx = canvas.getContext('2d');
    let mouseX = 0;
    let mouseY = 0;
    let targetMouseX = 0;
    let targetMouseY = 0;
    let time = 0;

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    document.addEventListener('mousemove', (e) => {
        targetMouseX = e.clientX;
        targetMouseY = e.clientY;
    });

    class WaterWave {
        constructor(y, amplitude, wavelength, speed, phase, color) {
            this.y = y;
            this.amplitude = amplitude;
            this.wavelength = wavelength;
            this.speed = speed;
            this.phase = phase;
            this.color = color;
        }

        draw() {
            ctx.beginPath();
            ctx.moveTo(0, canvas.height);
            
            for (let x = 0; x <= canvas.width; x += 5) {
                const waveY = this.y + 
                    Math.sin((x / this.wavelength) + time * this.speed + this.phase) * this.amplitude +
                    Math.sin((x / (this.wavelength * 0.5)) + time * this.speed * 1.5 + this.phase) * (this.amplitude * 0.5);
                ctx.lineTo(x, waveY);
            }
            
            ctx.lineTo(canvas.width, canvas.height);
            ctx.closePath();
            
            const gradient = ctx.createLinearGradient(0, this.y - this.amplitude, 0, canvas.height);
            gradient.addColorStop(0, this.color);
            gradient.addColorStop(1, 'rgba(10, 14, 39, 0)');
            ctx.fillStyle = gradient;
            ctx.fill();
        }
    }

    class WaterParticle {
        constructor() {
            this.reset();
        }

        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 3 + 1;
            this.speedY = Math.random() * 2 + 1;
            this.speedX = (Math.random() - 0.5) * 0.5;
            this.alpha = Math.random() * 0.5 + 0.2;
            this.waveOffset = Math.random() * Math.PI * 2;
        }

        update() {
            const dx = targetMouseX - mouseX;
            const dy = targetMouseY - mouseY;
            mouseX += dx * 0.05;
            mouseY += dy * 0.05;

            const waveX = Math.sin((this.y / 100) + time * 2 + this.waveOffset) * 2;
            const waveY = Math.cos((this.x / 100) + time * 2 + this.waveOffset) * 2;

            const distToMouse = Math.hypot(this.x - mouseX, this.y - mouseY);
            if (distToMouse < 150) {
                const force = (150 - distToMouse) / 150;
                const angle = Math.atan2(this.y - mouseY, this.x - mouseX);
                this.x += Math.cos(angle) * force * 3;
                this.y += Math.sin(angle) * force * 3;
            }

            this.x += this.speedX + waveX;
            this.y += this.speedY + waveY;

            if (this.y > canvas.height + 10) {
                this.y = -10;
                this.x = Math.random() * canvas.width;
            }
            if (this.x < -10) this.x = canvas.width + 10;
            if (this.x > canvas.width + 10) this.x = -10;
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(99, 102, 241, ${this.alpha})`;
            ctx.fill();
        }
    }

    const waves = [
        new WaterWave(canvas.height * 0.7, 50, 200, 0.5, 0, 'rgba(99, 102, 241, 0.15)'),
        new WaterWave(canvas.height * 0.75, 40, 180, 0.6, 1, 'rgba(139, 92, 246, 0.12)'),
        new WaterWave(canvas.height * 0.8, 35, 160, 0.7, 2, 'rgba(167, 139, 250, 0.1)'),
        new WaterWave(canvas.height * 0.85, 30, 140, 0.8, 3, 'rgba(99, 102, 241, 0.08)'),
    ];

    const particles = [];
    const particleCount = 100;
    for (let i = 0; i < particleCount; i++) {
        particles.push(new WaterParticle());
    }

    function animate() {
        ctx.fillStyle = 'rgba(10, 14, 39, 0.2)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        time += 0.02;

        waves.forEach(wave => wave.draw());

        particles.forEach(particle => {
            particle.update();
            particle.draw();
        });

        ctx.strokeStyle = 'rgba(99, 102, 241, 0.03)';
        ctx.lineWidth = 1;
        for (let y = 0; y < canvas.height; y += 40) {
            ctx.beginPath();
            for (let x = 0; x <= canvas.width; x += 20) {
                const flowY = y + Math.sin((x / 100) + time * 2 + (y / 50)) * 10;
                if (x === 0) {
                    ctx.moveTo(x, flowY);
                } else {
                    ctx.lineTo(x, flowY);
                }
            }
            ctx.stroke();
        }

        requestAnimationFrame(animate);
    }

    animate();
})();
