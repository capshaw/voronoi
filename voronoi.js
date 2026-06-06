/**
 * Configurations for the display of the canvas and particles upon that canvas
 */
class DisplaySettings {
    framesPerSecond = 30;
    canvasBackgroundColor = '#eee';
    gridColor = '#ccc';
    canvasId;
    canvasWidth;
    canvasHeight;

    constructor() {}

    setFramesPerSecond(framesPerSecond) {
        this.framesPerSecond = framesPerSecond;
        return this;
    }

    setCanvasBackgroundColor(canvasBackgroundColor) {
        this.canvasBackgroundColor = canvasBackgroundColor;
        return this;
    }

    setCanvasId(canvasId) {
        this.canvasId = canvasId;
        return this;
    }

    setCanvasWidth(canvasWidth) {
        this.canvasWidth = canvasWidth;
        return this;
    }

    setCanvasHeight(canvasHeight) {
        this.canvasHeight = canvasHeight;
        return this;
    }

    setGridColor(gridColor) {
        this.gridColor = gridColor;
        return this;
    }
}

/**
 * Represents a position on a 2D grid
 */
class Position2D {
    x;
    y;

    constructor (x, y) {
        this.x = x;
        this.y = y;
    }
}

/**
 * An active seed in the simulation with a position and a color.
 */
class Seed {
    color;
    position;

    constructor (position, color) {
        this.position = position;
        this.color = color;
    }
}

/**
 * Configuration for the simulation fundamentals
 */
class SimulationSettings {
    seedCount;
    gridSize;
    environmentWidth;
    environmentHeight;

    constructor() {}

    setSeedCount(seedCount) {
        this.seedCount = seedCount;
        return this;
    }

    setGridSize(gridSize) {
        this.gridSize = gridSize;
        return this;
    }

    setEnvironmentWidth(environmentWidth) {
        this.environmentWidth = environmentWidth;
        return this;
    }

    setEnvironmentHeight(environmentHeight) {
        this.environmentHeight = environmentHeight;
        return this;
    }
}

/**
 * Handles the display of the simulation
 */
class CanvasHandler {
    context;
    canvas;
    displaySettings;
    simulationSettings;
    firstTime; // TODO: replace with something more sensible

    constructor(displaySettings, simulationSettings) {
        this.displaySettings = displaySettings;
        this.simulationSettings = simulationSettings;
        this.canvas = document.getElementById(this.displaySettings.canvasId);
        this.firstTime = true;
        this.setUpCanvas();
    }

    updateDisplaySettings(displaySettings) {
        this.displaySettings = displaySettings;
        this.setUpCanvas();
    }

    setUpCanvas() {
        const ratio = window.devicePixelRatio;

        if (this.displaySettings.canvasWidth) {
            this.canvas.width = this.displaySettings.canvasWidth * ratio;
            this.canvas.style.width = this.displaySettings.canvasWidth + "px";
        }

        if (this.displaySettings.canvasHeight) {
            this.canvas.height = this.displaySettings.canvasHeight * ratio;
            this.canvas.style.height = this.displaySettings.canvasHeight + "px";
        }

        this.canvas.getContext("2d").scale(ratio, ratio);
        this.context = this.canvas.getContext('2d');
    }

    reset() {
        this.firstTime = true;
    }

    _drawSeed(seed) {
        this.context.beginPath();
        this.context.fillStyle = seed.color;
        if (this.firstTime) {
            this.context.fillStyle = '#000'
        }
        this.context.rect(seed.position.x, seed.position.y, this.simulationSettings.gridSize, this.simulationSettings.gridSize);
        this.context.stroke();
        this.context.fill();
    }

    _drawGridLine(from, to) {
        this.context.beginPath();
        this.context.moveTo(from.x, from.y);
        this.context.lineTo(to.x, to.y);
        this.context.strokeStyle = this.displaySettings.gridColor;
        this.context.stroke();
    }

    _drawGrid() {
        const columns = Math.floor(this.canvas.width / this.simulationSettings.gridSize);
        const rows = Math.floor(this.canvas.height / this.simulationSettings.gridSize);

        for (var i = 0; i <= columns; i++) {
            this._drawGridLine(
                new Position2D(this.simulationSettings.gridSize * i, 0),
                new Position2D(this.simulationSettings.gridSize * i, this.canvas.height)
            )
        }

        for (var i = 0; i <= rows; i++) {
            this._drawGridLine(
                new Position2D(0, this.simulationSettings.gridSize * i),
                new Position2D(this.canvas.width, this.simulationSettings.gridSize * i)
            )
        }
    }

    /**
     * Reset the canvas to a blank slate
     */
    _resetCanvas() {
        this.context.fillStyle = this.displaySettings.canvasBackgroundColor;
        this.context.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawState(seeds) {
        if (this.firstTime) {
            this._resetCanvas();
            this._drawGrid();
        }

        for (const key in seeds) {
            this._drawSeed(seeds[key]);
        }

        this.firstTime = false;
    }
}

/**
 * Represents state values in a two dimensional plane. For each (x, y) position can store state and represent stored state.
 */
class PlaneState2D {
    plane;

    constructor() {
        this.plane = {}
    }

    addState(position, value) {
        const x = position.x;
        const y = position.y;

        if (!(x in this.plane)) {
            this.plane[x] = {}
        }

        this.plane[x][y] = value;
    }

    hasState(position) {
        const x = position.x;
        const y = position.y;

        if (!(x in this.plane)) {
            return false;
        }

        if (!(y in this.plane[x])) {
            return false;
        }

        return true;
    }

    getState(position, value) {
        if (!this.hasState(position)) {
            return null;
        }

        return this.plane[position.x][position.y];
    }
}

/**
 * Handles the underlying calculations of the simulation
 */
class SimulationHandler {
    simulationSettings;
    seeds;
    recentChanges;
    frame;
    seen;

    constructor(simulationSettings) {
        this.simulationSettings = simulationSettings;
        this.seeds = [];
        this.recentChanges = [];
        this.frame = 0;
        this.seen = new PlaneState2D();
    }

    reset() {
        this.seeds = [];
        this.recentChanges = [];
        this.frame = 0;
        this.seen = new PlaneState2D();
    }

    updateSimulationSettings() {
        this.simulationSettings = this.simulationSettings;
    }

    _getRandomIntegerInRange(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }   

    _getRandomColor() {
        const h = this._getRandomIntegerInRange(0, 360);
        const s = this._getRandomIntegerInRange(100, 120);
        const l = this._getRandomIntegerInRange(40, 90);
        return `hsl(${h},${s}%,${l}%)`;
    }

    setupSeedInitialState() {
        for (var i = 0; i < this.simulationSettings.seedCount; i++) {
            this.seeds.push(new Seed(
                new Position2D(
                    Math.floor(Math.random() * this.simulationSettings.environmentWidth / this.simulationSettings.gridSize) * this.simulationSettings.gridSize,
                    Math.floor(Math.random() * this.simulationSettings.environmentHeight / this.simulationSettings.gridSize) * this.simulationSettings.gridSize
                ),
                this._getRandomColor()
            ));
        }

        this.recentChanges = this.seeds;
        for(const key in this.seeds) {
            this.seen.addState(this.seeds[key].position, true);
        }
    }

    getRecentChanges() {
        return this.recentChanges;
    }

    _isInSimulationSpace(position) {
        return (
            position.x < this.simulationSettings.environmentWidth &&
            position.y < this.simulationSettings.environmentHeight &&
            position.x >= 0 &&
            position.y >= 0
        )
    }

    advanceSimulation() {
        if (this.frame == 0) {
            this.frame++;
            return;
        }

        var newRecentChanges = [];

        for(const key in this.recentChanges) {
            const seed = this.recentChanges[key];

            /**
             * Check the left, right, top, and bottom grid spaces as possible neighbors to move into.
             */
            const inspection = [
                new Seed(new Position2D(seed.position.x - this.simulationSettings.gridSize, seed.position.y), seed.color),
                new Seed(new Position2D(seed.position.x, seed.position.y - this.simulationSettings.gridSize), seed.color),
                new Seed(new Position2D(seed.position.x + this.simulationSettings.gridSize, seed.position.y), seed.color),
                new Seed(new Position2D(seed.position.x, seed.position.y + this.simulationSettings.gridSize), seed.color)
            ]

            for (const toInspect in inspection) {
                const seedToConsider = inspection[toInspect];

                /**
                 * Don't go beyond the simulation's bounds.
                 */
                if (!this._isInSimulationSpace(seedToConsider.position)) {
                    continue;
                }

                /**
                 * Don't continue exploring if another color has already taken the space.
                 */
                if (!this.seen.hasState(seedToConsider.position)) {
                    newRecentChanges.push(seedToConsider);
                    this.seen.addState(seedToConsider.position, true);
                }
            }
        }
        this.recentChanges = newRecentChanges;
        this.frame++;
    }
}

/**
 * The main entry-point for users of this simulation. A user should build their settings objects,
 * instantiate the simulation, and start it!
 */
class VoronoiSimulation {
    canvasHandler;
    simulationHandler;
    globalID;

    constructor(displaySettings, simulationSettings) {
        this.canvasHandler = new CanvasHandler(displaySettings, simulationSettings);
        this.simulationHandler = new SimulationHandler(simulationSettings);
    }

    updateDisplaySettings(displaySettings) {
        this.displaySettings = displaySettings;
        this.canvasHandler.updateDisplaySettings(displaySettings);
    }

    updateSimulationSettings(simulationSettings) {
        this.simulationSettings = simulationSettings;
        this.simulationHandler.updateSimulationSettings(simulationSettings);
    }

    start() {
        this.simulationHandler.setupSeedInitialState();
        this.nextFrame();
    }

    reset() {
        this.canvasHandler.reset();
        this.simulationHandler.reset();
        this.simulationHandler.setupSeedInitialState();
    }

    // TODO: this should cancel after there is nothing left to do.
    nextFrame() {
        setTimeout(() => {
            this.simulationHandler.advanceSimulation();
            this.globalID = requestAnimationFrame(() => {
                this.canvasHandler.drawState(this.simulationHandler.getRecentChanges());
            });
            this.nextFrame();
        }, 1000 / this.canvasHandler.displaySettings.framesPerSecond);
    }
}