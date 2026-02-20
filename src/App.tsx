import { useEffect, useRef, useState } from 'react';
import { GameEngine } from './game/GameEngine';

function App() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const engineRef = useRef<GameEngine | null>(null);
    const [activeProject, setActiveProject] = useState<string | null>(null);

    useEffect(() => {
        if (!canvasRef.current) return;
        const engine = new GameEngine(canvasRef.current, setActiveProject);
        engineRef.current = engine;
        engine.start();

        return () => {
            engine.stop();
        };
    }, []);

    const handleCloseModal = () => {
        setActiveProject(null);
        if (engineRef.current) {
            engineRef.current.resumeGame();
        }
    };

    return (
        <div className="game-container">
            <canvas ref={canvasRef} className="game-canvas" />

            {/* UI Layer */}
            <div className="ui-layer">
                <header className="game-header">
                    <h1>Simulated Portfolio</h1>
                    <p>Use WASD/Arrows to explore. Approach projects to interact.</p>
                </header>

                {/* Project Modal Overlay */}
                {activeProject && (
                    <div className="project-modal-backdrop">
                        <div className="project-modal">
                            <h2>{activeProject}</h2>
                            <p>Details about this portfolio project. Content can be injected later.</p>
                            <button onClick={handleCloseModal}>Resume Game</button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default App;
