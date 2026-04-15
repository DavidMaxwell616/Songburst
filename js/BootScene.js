
let SONG_DATA = {};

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

export function normalizeAnswer(str) {
    return String(str || "")
        .toLowerCase()
        .trim()
        .replace(/[^\w\s]/g, "")
        .replace(/\s+/g, " ");
}

export function isCorrect(input, question) {
    const value = normalizeAnswer(input);
    if (value === normalizeAnswer(question.answer)) return true;
    return (question.alternates || []).some(alt => value === normalizeAnswer(alt));
}




export class BootScene extends Phaser.Scene {
    constructor() {
        super("BootScene");
    }



    create() {
        this.scene.start("SpinnerScene");
    }
}