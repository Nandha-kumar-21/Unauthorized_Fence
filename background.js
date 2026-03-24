class CyberBackground {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    
    this.ctx = this.canvas.getContext('2d');
    this.stars = [];
    this.lightParticles = [];
    
    this.numStars = Math.floor(window.innerWidth * window.innerHeight / 3000); // Very subtle stars
    this.numLights = Math.floor(window.innerWidth * window.innerHeight / 15000); // Floating lights
    
    this.resize();
    window.addEventListener('resize', () => this.resize());
    
    this.init();
    this.animate();
  }
  
  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = this.width;
    this.canvas.height = this.height;
    
    this.numStars = Math.floor(this.width * this.height / 3000);
    this.numLights = Math.floor(this.width * this.height / 15000);
    this.init(); 
  }
  
  init() {
    this.stars = [];
    for (let i = 0; i < this.numStars; i++) {
      this.stars.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        o: 0.1 + Math.random() * 0.4, // Subtle opacity
        size: 0.5 + Math.random() * 1.2
      });
    }

    this.lightParticles = [];
    for (let i = 0; i < this.numLights; i++) {
        this.lightParticles.push({
            x: Math.random() * this.width,
            y: Math.random() * this.height,
            vx: (Math.random() - 0.5) * 0.5,
            vy: (Math.random() - 0.5) * 0.5,
            size: 2 + Math.random() * 4,
            o: 0.1 + Math.random() * 0.5
        });
    }
  }
  
  animate() {
    this.ctx.clearRect(0, 0, this.width, this.height);
    
    // Draw subtle stars
    for (let i = 0; i < this.numStars; i++) {
      const star = this.stars[i];
      const twinkle = Math.sin(Date.now() * 0.001 + i) * 0.5 + 0.5;
      
      this.ctx.beginPath();
      this.ctx.fillStyle = `rgba(159, 179, 200, ${star.o * twinkle})`; // Secondary text color
      this.ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      this.ctx.fill();
    }

    // Draw floating light particles (Electric Blue)
    for (let i = 0; i < this.numLights; i++) {
        const p = this.lightParticles[i];
        
        p.x += p.vx;
        p.y += p.vy;

        // Bounce off edges
        if (p.x < 0 || p.x > this.width) p.vx *= -1;
        if (p.y < 0 || p.y > this.height) p.vy *= -1;

        // Glow effect
        const gradient = this.ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 3);
        gradient.addColorStop(0, `rgba(220, 20, 60, ${p.o})`);
        gradient.addColorStop(1, 'rgba(220, 20, 60, 0)');

        this.ctx.beginPath();
        this.ctx.fillStyle = gradient;
        this.ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2);
        this.ctx.fill();
    }
    
    requestAnimationFrame(() => this.animate());
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new CyberBackground('bg-canvas');
});
