import { BootScene } from "./BootScene.js";
import { SpinnerScene } from "./SpinnerScene.js";
import { GameScene } from "./GameScene.js";
import { GameOverScene } from "./GameOverScene.js";

new Phaser.Game({
    type: Phaser.AUTO,
    parent: "game-container",
    width: 540,
    height: 960,
    backgroundColor: "#090b10",
    scene: [BootScene, SpinnerScene, GameScene, GameOverScene],
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    }
});
