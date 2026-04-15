import { GAME } from "./BootScene.js";



export class SpinnerScene extends Phaser.Scene {
    constructor() {
        super("SpinnerScene");
        this.categories = ["50s", "60s", "70s", "80s", "90s", "2000s"];
        this.sliceAngle = 360 / this.categories.length;
    }

    create() {

        const { width, height } = this.scale;

        this.add.rectangle(width / 2, height / 2, width, height, 0x090b10);

        this.add.text(width / 2, 52, "SONGBURST", {
            fontFamily: "Arial Black",
            fontSize: width < 500 ? "30px" : "42px",
            color: "#ffd54a",
            stroke: "#000000",
            strokeThickness: 6
        }).setOrigin(0.5);

        this.add.text(width / 2, 90, "Spin a decade", {
            fontFamily: "Arial",
            fontSize: width < 500 ? "18px" : "24px",
            color: "#d9e2ff"
        }).setOrigin(0.5);

        this.wheelRadius = Math.min(width * 0.34, height * 0.18, 155);
        this.wheelX = width / 2;
        this.wheelY = Math.min(height * 0.34, 280);

        this.wheelContainer = this.add.container(this.wheelX, this.wheelY);
        this.drawWheel();
        this.drawPointer();

        this.selectedDifficulty = GAME.difficulty || "easy";

        this.add.text(width / 2, this.wheelY + this.wheelRadius + 28, "Select difficulty", {
            fontFamily: "Arial Black",
            fontSize: width < 500 ? "18px" : "22px",
            color: "#9eb7ff"
        }).setOrigin(0.5);

        this.diffButtons = [];
        const diffNames = ["easy", "medium", "deep", "expert"];
        const diffY = this.wheelY + this.wheelRadius + 68;

        if (width < 470) {
            const row1 = ["easy", "medium"];
            const row2 = ["deep", "expert"];
            const spacing = 120;

            row1.forEach((diff, i) => {
                const x = width / 2 - spacing / 2 + i * spacing;
                const btn = this.makeDifficultyButton(x, diffY, 104, 42, diff, () => {
                    this.selectedDifficulty = diff;
                    GAME.difficulty = diff;
                    this.refreshDifficultyButtons();
                });
                this.diffButtons.push(btn);
            });

            row2.forEach((diff, i) => {
                const x = width / 2 - spacing / 2 + i * spacing;
                const btn = this.makeDifficultyButton(x, diffY + 54, 104, 42, diff, () => {
                    this.selectedDifficulty = diff;
                    GAME.difficulty = diff;
                    this.refreshDifficultyButtons();
                });
                this.diffButtons.push(btn);
            });

            this.spinButtonY = diffY + 118;
        } else {
            const spacing = 110;
            const startX = width / 2 - spacing * 1.5;

            diffNames.forEach((diff, i) => {
                const btn = this.makeDifficultyButton(startX + i * spacing, diffY, 92, 42, diff, () => {
                    this.selectedDifficulty = diff;
                    GAME.difficulty = diff;
                    this.refreshDifficultyButtons();
                });
                this.diffButtons.push(btn);
            });

            this.spinButtonY = diffY + 62;
        }

        this.refreshDifficultyButtons();

        this.spinButton = this.makeButton(
            width / 2,
            this.spinButtonY,
            Math.min(width * 0.7, 260),
            58,
            "SPIN",
            () => {
                if (!GAME.spinnerLocked) this.spinWheel();
            }
        );

        this.infoText = this.add.text(width / 2, this.spinButton.y + 62, "Land on a decade to start a 30-second round", {
            fontFamily: "Arial",
            fontSize: width < 500 ? "16px" : "20px",
            color: "#9db0e8",
            align: "center",
            wordWrap: { width: width - 40 }
        }).setOrigin(0.5);

        this.add.text(width / 2, height - 84, "Correct answers: +100 plus speed bonus\nWrong answers: -2 seconds", {
            fontFamily: "Arial",
            fontSize: width < 500 ? "15px" : "18px",
            color: "#9ea8c9",
            align: "center"
        }).setOrigin(0.5);

        this.addCrtFrame();
    }

    drawWheel() {
        const r = this.wheelRadius;
        const colors = [0xff6b6b, 0xffb347, 0xffe66d, 0x70e27f, 0x5ecbff, 0xb884ff];

        for (let i = 0; i < this.categories.length; i++) {
            const g = this.add.graphics();
            const startDeg = -90 + i * this.sliceAngle;
            const endDeg = startDeg + this.sliceAngle;

            g.fillStyle(colors[i], 0.95);
            g.lineStyle(4, 0x111111, 0.9);
            g.beginPath();
            g.moveTo(0, 0);
            g.slice(0, 0, r, Phaser.Math.DegToRad(startDeg), Phaser.Math.DegToRad(endDeg), false);
            g.closePath();
            g.fillPath();
            g.strokePath();

            const midDeg = startDeg + this.sliceAngle / 2;
            const tx = Math.cos(Phaser.Math.DegToRad(midDeg)) * r * 0.62;
            const ty = Math.sin(Phaser.Math.DegToRad(midDeg)) * r * 0.62;

            const label = this.add.text(tx, ty, this.categories[i], {
                fontFamily: "Arial Black",
                fontSize: r < 150 ? "20px" : "24px",
                color: "#101010",
                align: "center"
            }).setOrigin(0.5);

            label.setRotation(Phaser.Math.DegToRad(midDeg + 90));

            this.wheelContainer.add(g);
            this.wheelContainer.add(label);
        }

        const centerOuter = this.add.circle(0, 0, 24, 0x111827, 1).setStrokeStyle(4, 0xf4e58a);
        const centerInner = this.add.circle(0, 0, 10, 0xf4e58a, 1);
        this.wheelContainer.add(centerOuter);
        this.wheelContainer.add(centerInner);
    }

    drawPointer() {
        const g = this.add.graphics();
        g.fillStyle(0xffe36c, 1);
        g.lineStyle(3, 0x000000, 1);
        g.beginPath();
        g.moveTo(this.wheelX, this.wheelY - this.wheelRadius);
        g.lineTo(this.wheelX - 18, this.wheelY - this.wheelRadius - 20);
        g.lineTo(this.wheelX + 18, this.wheelY - this.wheelRadius - 20);
        g.closePath();
        g.fillPath();
        g.strokePath();
    }

    makeDifficultyButton(x, y, w, h, label, onClick) {
        const c = this.add.container(x, y);
        const bg = this.add.rectangle(0, 0, w, h, 0x1d2744)
            .setStrokeStyle(2, 0x6f89da)
            .setInteractive({ useHandCursor: true });

        const txt = this.add.text(0, 0, label.toUpperCase(), {
            fontFamily: "Arial Black",
            fontSize: "14px",
            color: "#ffffff"
        }).setOrigin(0.5);

        c.add([bg, txt]);

        bg.on("pointerdown", onClick);
        bg.on("pointerover", () => c.setScale(1.04));
        bg.on("pointerout", () => c.setScale(1));

        c.bg = bg;
        c.txt = txt;
        c.diffValue = label;
        return c;
    }

    refreshDifficultyButtons() {
        this.diffButtons.forEach(btn => {
            const active = btn.diffValue === this.selectedDifficulty;
            btn.bg.setFillStyle(active ? 0xffd54a : 0x1d2744);
            btn.bg.setStrokeStyle(2, active ? 0xffffff : 0x6f89da);
            btn.txt.setColor(active ? "#111111" : "#ffffff");
        });
    }

    spinWheel() {
        GAME.spinnerLocked = true;

        const extraTurns = Phaser.Math.Between(5, 8) * 360;
        const stopIndex = Phaser.Math.Between(0, this.categories.length - 1);

        const targetCenter = stopIndex * this.sliceAngle + this.sliceAngle / 2;
        const finalRotation = extraTurns + (360 - targetCenter);

        this.tweens.add({
            targets: this.wheelContainer,
            angle: finalRotation,
            duration: 3200,
            ease: "Cubic.easeOut",
            onComplete: () => {
                GAME.category = this.categories[stopIndex];
                GAME.score = 0;
                GAME.remainingTime = 30;
                GAME.roundLive = false;

                this.time.delayedCall(700, () => {
                    GAME.spinnerLocked = false;
                    this.scene.start("GameScene");
                });
            }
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
        return c;
    }

    addCrtFrame() {
        const { width, height } = this.scale;
        this.add.rectangle(width / 2, height / 2, width - 8, height - 8)
            .setStrokeStyle(6, 0x2c3558, 0.55)
            .setFillStyle(0x000000, 0);
    }
}
