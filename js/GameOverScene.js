export class GameOverScene extends Phaser.Scene {
    constructor() {
        super("GameOverScene");
    }

    init(data) {
        this.finalScore = data.score || 0;
        this.category = data.category || "";
        this.difficulty = data.difficulty || "easy";
    }

    create() {
        const { width, height } = this.scale;

        this.add.rectangle(width / 2, height / 2, width, height, 0x090b10);

        this.add.text(width / 2, 80, "TIME'S UP", {
            fontFamily: "Arial Black",
            fontSize: width < 500 ? "36px" : "52px",
            color: "#ff7c7c",
            stroke: "#000000",
            strokeThickness: 6
        }).setOrigin(0.5);

        this.add.text(width / 2, 145, `${this.category} • ${this.difficulty.toUpperCase()}`, {
            fontFamily: "Arial Black",
            fontSize: width < 500 ? "22px" : "28px",
            color: "#ffd85e"
        }).setOrigin(0.5);

        this.add.text(width / 2, 220, `${this.finalScore}`, {
            fontFamily: "Arial Black",
            fontSize: width < 500 ? "56px" : "76px",
            color: "#ffffff"
        }).setOrigin(0.5);

        this.makeButton(width / 2, 380, Math.min(width * 0.78, 280), 58, "SPIN AGAIN", () => {
            GAME.spinnerLocked = false;
            this.scene.start("SpinnerScene");
        });
    }

    makeButton(x, y, w, h, label, onClick) {
        const c = this.add.container(x, y);
        const bg = this.add.rectangle(0, 0, w, h, 0x26365e)
            .setStrokeStyle(3, 0x86a7ff)
            .setInteractive({ useHandCursor: true });
        const txt = this.add.text(0, 0, label, {
            fontFamily: "Arial Black",
            fontSize: "28px",
            color: "#ffffff"
        }).setOrigin(0.5);

        c.add([bg, txt]);
        bg.on("pointerover", () => c.setScale(1.03));
        bg.on("pointerout", () => c.setScale(1));
        bg.on("pointerdown", onClick);
    }
}
