import { Player } from './Player';

export class SimulatedAgent {
    public x: number;
    public y: number;
    public vx: number;
    public vy: number;
    public radius = 6;
    public speed = 80;

    constructor(x: number, y: number) {
        this.x = x;
        this.y = y;
        const angle = Math.random() * Math.PI * 2;
        this.vx = Math.cos(angle) * this.speed;
        this.vy = Math.sin(angle) * this.speed;
    }

    public update(dt: number, worldWidth: number, worldHeight: number, allAgents: SimulatedAgent[], player: Player) {
        // Simple flee behavior from player
        const distToPlayer = Math.hypot(player.x - this.x, player.y - this.y);
        if (distToPlayer < 150) {
            const angleFromPlayer = Math.atan2(this.y - player.y, this.x - player.x);
            this.vx += Math.cos(angleFromPlayer) * 800 * dt;
            this.vy += Math.sin(angleFromPlayer) * 800 * dt;
        } else {
            // Wander
            this.vx += (Math.random() - 0.5) * 100 * dt;
            this.vy += (Math.random() - 0.5) * 100 * dt;
        }

        // Flocking / Align with neighbors
        let avgVx = 0;
        let avgVy = 0;
        let count = 0;
        for (const other of allAgents) {
            if (other !== this) {
                const d = Math.hypot(other.x - this.x, other.y - this.y);
                if (d < 50) {
                    avgVx += other.vx;
                    avgVy += other.vy;
                    count++;
                }
            }
        }
        if (count > 0) {
            this.vx += (avgVx / count - this.vx) * 0.05;
            this.vy += (avgVy / count - this.vy) * 0.05;
        }

        // Limit speed
        const currentSpeed = Math.hypot(this.vx, this.vy);
        if (currentSpeed > this.speed * 2) {
            this.vx = (this.vx / currentSpeed) * this.speed * 2;
            this.vy = (this.vy / currentSpeed) * this.speed * 2;
        }

        this.x += this.vx * dt;
        this.y += this.vy * dt;

        // Bounce off walls smoothly
        const margin = 50;
        if (this.x < margin) this.vx += 50 * dt;
        if (this.x > worldWidth - margin) this.vx -= 50 * dt;
        if (this.y < margin) this.vy += 50 * dt;
        if (this.y > worldHeight - margin) this.vy -= 50 * dt;

        // Hard bounds
        if (this.x < 0) this.x = 0;
        if (this.x > worldWidth) this.x = worldWidth;
        if (this.y < 0) this.y = 0;
        if (this.y > worldHeight) this.y = worldHeight;
    }

    public draw(ctx: CanvasRenderingContext2D) {
        ctx.fillStyle = 'rgba(210, 168, 255, 0.9)'; // Purple-ish
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();

        // Trail indicator
        ctx.strokeStyle = 'rgba(210, 168, 255, 0.4)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x - (this.vx * 0.2), this.y - (this.vy * 0.2));
        ctx.stroke();
    }
}
