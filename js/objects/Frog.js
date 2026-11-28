/* global Phaser */

'use strict';

/**
 * Frog
 * The hero: a cute green frog sitting on a lily pad. It breathes, blinks and
 * its pupils track wherever the tongue is flying - so kids always know exactly
 * where the frog is "looking". Exposes a mouth anchor point for the tongue.
 */
window.Frog = class Frog {

    constructor(scene, x, y) {
        this.scene = scene;
        this.x = x;
        this.y = y;

        // lily pad the frog sits on
        this.pad = scene.add.image(x, y + 30, 'lilypad')
            .setScale(1.05)
            .setDepth(5);

        // body
        this.body = scene.add.image(x, y, 'frogBody')
            .setDepth(10);

        // eyes (separate so we can blink)
        this.eyeL = scene.add.image(x - 24, y - 30, 'frogEye').setDepth(11);
        this.eyeR = scene.add.image(x + 24, y - 30, 'frogEye').setDepth(11);

        // pupils
        this.pupilL = scene.add.image(x - 24, y - 30, 'frogPupil').setDepth(12);
        this.pupilR = scene.add.image(x + 24, y - 30, 'frogPupil').setDepth(12);

        this.pupilOffset = 0;   // look direction
        this.targetDir = { x: 0, y: -1 };

        this.blinkTimer = scene.time.now + 2000 + Math.random() * 2000;
        this.blinking = 0;

        this.breathPhase = 0;
    }

    /* ---------------------------------------------------------------- */

    getMouth() {
        return { x: this.x, y: this.y - 34 };
    }

    lookAt(wx, wy) {
        var dx = wx - this.x;
        var dy = wy - this.y;
        var len = Math.sqrt(dx * dx + dy * dy) || 1;
        this.targetDir.x = dx / len;
        this.targetDir.y = dy / len;
    }

    celebrate() {
        var tween = (obj) => this.scene.tweens.add({
            targets: obj,
            scale: { from: 0.6, to: 1.0 },
            duration: 260,
            ease: 'Back.Out'
        });
        tween(this.body);
        tween(this.eyeL);
        tween(this.eyeR);
    }

    /* ---------------------------------------------------------------- */

    update(delta) {
        var now = this.scene.time.now;
        var t = now / 1000;

        // breathing bob
        this.breathPhase += delta / 1000;
        var b = Math.sin(this.breathPhase * 2.6) * 0.025;
        this.body.scaleY = 1 + b;
        this.body.y = this.y - b * 26;

        // pupils track look direction
        var dx = this.targetDir.x * 5;
        var dy = this.targetDir.y * 5;
        this.pupilL.x = (this.x - 24) + dx;
        this.pupilL.y = (this.y - 30) + dy;
        this.pupilR.x = (this.x + 24) + dx;
        this.pupilR.y = (this.y - 30) + dy;

        // blink
        if (this.blinking > 0) {
            this.blinking -= delta / 1000;
            var e = Math.min(1, this.blinking * 6);
            this.eyeL.scaleY = 1 - e * 0.92;
            this.eyeR.scaleY = 1 - e * 0.92;
        } else if (now > this.blinkTimer) {
            this.blinking = 0.32;
            this.blinkTimer = now + 1800 + Math.random() * 2600;
            this.eyeL.scaleY = 0.08;
            this.eyeR.scaleY = 0.08;
        }
    }
};
