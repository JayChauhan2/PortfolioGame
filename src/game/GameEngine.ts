import { World } from './World';

export class GameEngine {
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private animationId: number = 0;
    private setActiveProject: (project: string | null) => void;
    public world: World;
    private currentActiveProject: string | null = null;
    private isPaused: boolean = false; // When modal is open

    constructor(canvas: HTMLCanvasElement, setActiveProject: (project: string | null) => void) {
        this.canvas = canvas;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error("Could not get 2D context");
        this.ctx = ctx;
        this.setActiveProject = setActiveProject;

        this.resize = this.resize.bind(this);
        window.addEventListener('resize', this.resize);
        this.resize();

        this.world = new World(this.canvas.width, this.canvas.height);
    }

    private resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        if (this.world) {
            this.world.resize(this.canvas.width, this.canvas.height);
        }
    }

    public start() {
        let lastTime = performance.now();
        const loop = (time: number) => {
            const dt = Math.min((time - lastTime) / 1000, 0.1); // cap dt
            lastTime = time;

            this.update(dt);
            this.draw();
            this.animationId = requestAnimationFrame(loop);
        };
        this.animationId = requestAnimationFrame(loop);
    }

    public stop() {
        cancelAnimationFrame(this.animationId);
        window.removeEventListener('resize', this.resize);
    }

    private update(dt: number) {
        if (this.isPaused) return; // Don't process game logic when UI is active

        this.world.update(dt);

        const projectInteraction = this.world.checkProjectInteraction();
        if (projectInteraction !== this.currentActiveProject) {
            this.currentActiveProject = projectInteraction;
            this.setActiveProject(projectInteraction);

            // Optionally pause the game while inspecting a project
            if (projectInteraction) {
                this.isPaused = true;
            }
        }
    }

    public resumeGame() {
        this.isPaused = false;
        // Move player slightly so they don't immediately re-trigger it
        this.world.player.y += 20;
    }

    private draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Grid pattern background
        const gridSpacing = 60;
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
        this.ctx.lineWidth = 1;

        this.ctx.beginPath();
        for (let x = (Date.now() / 50) % gridSpacing; x <= this.canvas.width; x += gridSpacing) {
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
        }
        for (let y = (Date.now() / 50) % gridSpacing; y <= this.canvas.height; y += gridSpacing) {
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
        }
        this.ctx.stroke();

        this.world.draw(this.ctx);

        // Dim the background if paused
        if (this.isPaused) {
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        }
    }
}
