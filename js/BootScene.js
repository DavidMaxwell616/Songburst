
export const GAME = {
    category: null,
    difficulty: "easy",
    score: 0,
    remainingTime: 30,
    currentQuestion: null,
    used: {},
    roundLive: false,
    questionStartTime: 0,
    spinnerLocked: false
};

export class BootScene extends Phaser.Scene {
    constructor() {
        super("BootScene");
    }

    create() {
        this.scene.start("SpinnerScene");
    }
}