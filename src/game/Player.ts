export class Player {
    public x: number;
    public y: number;
    public radius = 15;
    public speed = 350;

    private keys: { [key: string]: boolean } = {};

    constructor(x: number, y: number) {
        this.x = x;
        this.y = y;

        window.addEventListener('keydown', (e) => this.keys[e.key.toLowerCase()] = true);
        window.addEventListener('keyup', (e) => this.keys[e.key.toLowerCase()] = false);
    }

    public update(dt: number, worldWidth: number, worldHeight: number) {
        let dx = 0;
        let dy = 0;

        if (this.keys['w'] || this.keys['arrowup']) dy -= 1;
        if (this.keys['s'] || this.keys['arrowdown']) dy += 1;
        if (this.keys['a'] || this.keys['arrowleft']) dx -= 1;
        if (this.keys['d'] || this.keys['arrowright']) dx += 1;

        // Normalize
        if (dx !== 0 && dy !== 0) {
            const length = Math.sqrt(dx * dx + dy * dy);
            dx /= length;
            dy /= length;
        }

        this.x += dx * this.speed * dt;
        this.y += dy * this.speed * dt;

        // Constrain to world bounds
        this.x = Math.max(this.radius, Math.min(this.x, worldWidth - this.radius));
        this.y = Math.max(this.radius, Math.min(this.y, worldHeight - this.radius));
    }

    public draw(ctx: CanvasRenderingContext2D) {
        ctx.fillStyle = '#58a6ff';
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#58a6ff';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();

        // Halo
        ctx.shadowBlur = 0;
        ctx.strokeStyle = 'rgba(88, 166, 255, 0.4)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius + 6, 0, Math.PI * 2);
        ctx.stroke();
    }
}
