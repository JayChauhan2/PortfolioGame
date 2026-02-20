import { Player } from './Player';
import { SimulatedAgent } from './SimulatedAgent';

export interface ProjectZone {
    id: string;
    name: string;
    x: number;
    y: number;
    width: number;
    height: number;
    color: string;
}

export class World {
    public player: Player;
    public agents: SimulatedAgent[] = [];
    public projects: ProjectZone[] = [];
    public width: number;
    public height: number;

    constructor(width: number, height: number, initializeDefaults: boolean = true) {
        this.width = width;
        this.height = height;

        this.player = new Player(width / 2, height / 2);

        if (initializeDefaults) {
            this.projects.push({ id: 'proj1', name: 'AI Behavior Tree', x: this.width * 0.15, y: this.height * 0.3, width: 180, height: 120, color: '#ff7b72' });
            this.projects.push({ id: 'proj2', name: 'Neural Net Visualizer', x: this.width * 0.7, y: this.height * 0.2, width: 220, height: 140, color: '#79c0ff' });
            this.projects.push({ id: 'proj3', name: 'Boids Flocking System', x: this.width * 0.5, y: this.height * 0.7, width: 200, height: 160, color: '#d2a8ff' });

            for (let i = 0; i < 40; i++) {
                this.agents.push(new SimulatedAgent(
                    Math.random() * width,
                    Math.random() * height
                ));
            }
        }
    }

    public resize(width: number, height: number) {
        this.width = width;
        this.height = height;
        // simple bounds check just in case window shrinks
        if (this.player.x > width) this.player.x = width - this.player.radius;
        if (this.player.y > height) this.player.y = height - this.player.radius;
    }

    public update(dt: number) {
        this.player.update(dt, this.width, this.height);
        this.agents.forEach(agent => agent.update(dt, this.width, this.height, this.agents, this.player));
    }

    public draw(ctx: CanvasRenderingContext2D) {
        // Draw Projects
        this.projects.forEach(p => {
            // Glow effect background
            ctx.shadowBlur = 20;
            ctx.shadowColor = p.color + '88';
            ctx.fillStyle = p.color + '22';
            ctx.strokeStyle = p.color + 'aa';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(p.x, p.y, p.width, p.height, 12);
            ctx.fill();
            ctx.shadowBlur = 0; // reset
            ctx.stroke();

            ctx.fillStyle = p.color;
            ctx.font = 'bold 16px Inter';
            ctx.textAlign = 'center';

            // Floating text effect
            const floatY = Math.sin(Date.now() / 500) * 3;
            ctx.fillText(p.name, p.x + p.width / 2, p.y - 12 + floatY);
        });

        this.agents.forEach(agent => agent.draw(ctx));
        this.player.draw(ctx);
    }

    public checkProjectInteraction(): string | null {
        for (const p of this.projects) {
            if (this.player.x > p.x && this.player.x < p.x + p.width &&
                this.player.y > p.y && this.player.y < p.y + p.height) {
                return p.name;
            }
        }
        return null;
    }
}
