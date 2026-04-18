import { GAME } from "./BootScene.js";
const submitBtn = document.getElementById("submit-btn");
const answerUI = document.getElementById("answer-ui");
const answerInput = document.getElementById("answer-input");


export class GameScene extends Phaser.Scene {
    constructor() {
        super("GameScene");
        this.timerEvent = null;
    }

    preload() {
        this.load.json("songData", "../assets/song_data.json");
    }

    create() {
        const { width, height } = this.scale;
        this.add.rectangle(width / 2, height / 2, width, height, 0x0b1020);
        this.SONG_DATA = this.cache.json.get("songData") || {};

        this.createHud();
        this.createPanels();
        this.bindUi();

        this.showAnswerUI(true);
        this.loadNextQuestion();
        this.startTimer();
    }

    createHud() {
        const { width } = this.scale;

        this.categoryText = this.add.text(18, 16, GAME.category, {
            fontFamily: "Arial Black",
            fontSize: width < 500 ? "20px" : "24px",
            color: "#ffd54a"
        });

        this.scoreText = this.add.text(width / 2, 16, "0", {
            fontFamily: "Arial Black",
            fontSize: width < 500 ? "22px" : "28px",
            color: "#ffffff"
        }).setOrigin(0.5, 0);

        this.timerText = this.add.text(width - 18, 16, "30", {
            fontFamily: "Arial Black",
            fontSize: width < 500 ? "22px" : "28px",
            color: "#7fffd4"
        }).setOrigin(1, 0);

        this.diffText = this.add.text(width / 2, 50, GAME.difficulty.toUpperCase(), {
            fontFamily: "Arial Black",
            fontSize: width < 500 ? "14px" : "16px",
            color: "#9eb5ff"
        }).setOrigin(0.5, 0);
    }

    createPanels() {
        const { width, height } = this.scale;
        const panelW = width - 24;
        const topY = 112;
        const panelH = Math.min(height * 0.50, 360);

        this.add.rectangle(width / 2, topY + panelH / 2, panelW, panelH, 0x151c31, 0.96)
            .setStrokeStyle(3, 0x5068b8, 0.95);

        this.promptLabel = this.add.text(width / 2, topY + 24, "FINISH THE LYRIC", {
            fontFamily: "Arial Black",
            fontSize: width < 500 ? "18px" : "22px",
            color: "#9eb7ff"
        }).setOrigin(0.5, 0);

        this.promptText = this.add.text(width / 2, topY + 162, "", {
            fontFamily: "Arial Black",
            fontSize: width < 500 ? "28px" : "36px",
            color: "#ffffff",
            align: "center",
            wordWrap: { width: width - 60 }
        }).setOrigin(0.5);

        this.metaText = this.add.text(width / 2, topY + panelH - 76, "", {
            fontFamily: "Arial",
            fontSize: width < 500 ? "32px" : "42px",
            color: "#bfcaf1",
            align: "center",
            wordWrap: { width: width - 60 }
        }).setOrigin(0.5);

        this.feedbackText = this.add.text(width / 2, topY + panelH + 24, "", {
            fontFamily: "Arial Black",
            fontSize: width < 500 ? "18px" : "24px",
            color: "#ffffff",
            align: "center",
            wordWrap: { width: width - 30 }
        }).setOrigin(0.5).setAlpha(0);

        this.bonusText = this.add.text(width / 2, topY + panelH + 56, "", {
            fontFamily: "Arial Black",
            fontSize: width < 500 ? "16px" : "18px",
            color: "#ffe17a",
            align: "center",
            wordWrap: { width: width - 30 }
        }).setOrigin(0.5).setAlpha(0);
    }

    bindUi() {
        submitBtn.onclick = () => this.submitAnswer();
        answerInput.onkeydown = (e) => {
            if (e.key === "Enter") this.submitAnswer();
        };
    }

    showAnswerUI(show) {
        answerUI.style.display = show ? "flex" : "none";
        if (show) {
            setTimeout(() => answerInput.focus(), 40);
        } else {
            answerInput.blur();
        }
    }

    getQuestion(category, difficulty) {
        const all = this.SONG_DATA[category] || [];
        const filtered = all.filter(q => q.difficulty === difficulty);

        if (!filtered.length) {
            throw new Error(`No questions found for ${category} / ${difficulty}`);
        }

        if (!GAME.used[category]) GAME.used[category] = [];

        let available = filtered.filter(q => !GAME.used[category].includes(q.song + "|" + q.artist));
        if (!available.length) {
            GAME.used[category] = [];
            available = filtered.slice();
        }

        const chosen = Phaser.Utils.Array.GetRandom(available);
        GAME.used[category].push(chosen.song + "|" + chosen.artist);
        return chosen;
    }

    normalizeAnswer(str) {
        return String(str || "")
            .toLowerCase()
            .trim()
            .replace(/[^\w\s]/g, "")
            .replace(/\s+/g, " ");
    }

    isCorrect(input, question) {
        const value = this.normalizeAnswer(input);
        if (value === this.normalizeAnswer(question.answer)) return true;
        return (question.alternates || []).some(alt => value === normalizeAnswer(alt));
    }

    loadNextQuestion() {
        GAME.currentQuestion = this.getQuestion(GAME.category, GAME.difficulty);
        GAME.questionStartTime = this.time.now;

        this.promptText.setText(GAME.currentQuestion.prompt);
        this.metaText.setText("");
        this.feedbackText.setAlpha(0);
        this.bonusText.setAlpha(0);
        answerInput.value = "";
        answerInput.focus();
    }

    startTimer() {
        GAME.roundLive = true;

        this.timerEvent = this.time.addEvent({
            delay: 1000,
            loop: true,
            callback: () => {
                GAME.remainingTime--;
                this.timerText.setText(String(GAME.remainingTime));

                if (GAME.remainingTime <= 0) {
                    this.endRound();
                }
            }
        });
    }

    submitAnswer() {
        if (!GAME.roundLive || !GAME.currentQuestion) return;

        const raw = answerInput.value.trim();
        if (!raw) {
            this.flashFeedback("Type an answer first", "#ffd75b");
            return;
        }

        const q = GAME.currentQuestion;

        if (this.isCorrect(raw, q)) {
            const elapsed = (this.time.now - GAME.questionStartTime) / 1000;
            const speedBonus = Math.max(10, Math.round((8 - Math.min(elapsed, 8)) * 15));
            const basePoints = 100;
            const diffBonusMap = { easy: 0, medium: 20, deep: 40, expert: 60 };
            const diffBonus = diffBonusMap[q.difficulty] || 0;
            const total = basePoints + diffBonus + speedBonus;

            GAME.score += total;
            GAME.remainingTime += 2;

            this.scoreText.setText(String(GAME.score));
            this.timerText.setText(String(GAME.remainingTime));
            this.metaText.setText(`${q.song} • ${q.artist} • ${q.year}`);
            this.flashFeedback(`CORRECT — ${q.answer.toUpperCase()}`, "#71f7a0");
            this.flashBonus(`+${basePoints} base  +${diffBonus} diff  +${speedBonus} speed`, "#ffe17a");

            this.time.delayedCall(4200, () => {
                if (GAME.roundLive) this.loadNextQuestion();
            });
        } else {
            GAME.remainingTime = Math.max(0, GAME.remainingTime - 2);
            this.timerText.setText(String(GAME.remainingTime));
            this.metaText.setText(`${q.song} • ${q.artist} • ${q.year}`);
            this.flashFeedback(`ANSWER: ${q.answer.toUpperCase()}`, "#ff8a8a");
            this.flashBonus("-2 seconds", "#ffba75");

            this.time.delayedCall(4200, () => {
                if (GAME.roundLive && GAME.remainingTime > 0) this.loadNextQuestion();
                else if (GAME.remainingTime <= 0) this.endRound();
            });
        }
    }

    flashFeedback(text, color) {
        this.feedbackText.setText(text).setColor(color).setAlpha(1);
        this.tweens.killTweensOf(this.feedbackText);
        this.tweens.add({
            targets: this.feedbackText,
            alpha: 1,
            duration: 150,
            hold: 500,
            onComplete: () => {
                this.tweens.add({
                    targets: this.feedbackText,
                    alpha: 0,
                    duration: 240
                });
            }
        });
    }

    flashBonus(text, color) {
        this.bonusText.setText(text).setColor(color).setAlpha(1);
        this.tweens.killTweensOf(this.bonusText);
        this.tweens.add({
            targets: this.bonusText,
            alpha: 1,
            duration: 180,
            hold: 550,
            onComplete: () => {
                this.tweens.add({
                    targets: this.bonusText,
                    alpha: 0,
                    duration: 220
                });
            }
        });
    }

    endRound() {
        GAME.roundLive = false;
        if (this.timerEvent) this.timerEvent.remove(false);
        showAnswerUI(false);
        this.scene.start("GameOverScene", {
            score: GAME.score,
            category: GAME.category,
            difficulty: GAME.difficulty
        });
    }
}

