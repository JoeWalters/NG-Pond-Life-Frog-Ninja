/* global Phaser */

'use strict';

/**
 * ScoreMeter
 * A kid-friendly visual score: a row of golden stars that light up one by one.
 * No text numbers - just bright, satisfying stars. When the row is full the
 * stars "pop" with a burst and the pace of the pond quickens.
 */
window.ScoreMeter = class ScoreMeter {

    constructor(scene, x, y) {
        this.scene = scene;
        this.stars = [];
        this.score = 0;
        this.MAX = 5;

        for (var i = 0; i < this.MAX; i++) {
            var star = scene.add.image(x + i * 34, y, 'star')
                .setScale(0.9)
                .setTint(0x7a6a4a)         // dim until earned
                .setDepth(40);
            this.stars.push(star);
        }
        this.totalCaught = 0;
    }

    addBug() {
        this.totalCaught++;
        if (this.score >= this.MAX) return;

        var s = this.stars[this.score];
        s.setTint(0xffffff);

        this.scene.tweens.add({
            targets: s,
            scale: { from: 0.4, to: 1.2 },
            duration: 220,
            ease: 'Back.Out'
        });

        this.score++;

        if (this.score >= this.MAX) {
            this.score = 0;
            this.stars.forEach((st) => {
                st.setTint(0x7a6a4a);
                this.scene.tweens.add({
                    targets: st,
                    scale: { from: 1.4, to: 0.9 },
                    duration: 300,
                    ease: 'Back.Out',
                    delay: Math.random() * 120
                });
            });
            return true; // star row full -> scene can celebrate + speed up
        }
        return false;
    }
};

/* ==================================================================== */

/**
 * PotionMeter
 * The "Ecosystem Phase" meter. Catching specific bug combos fills a glowing
 * potion bar. When it overflows, the pond brews a new environment - cycling
 * Night Mode (bioluminescent water) and Ice Mode (frozen, slippery pond).
 *
 * Potion values: fly +1, mosquito +1.5, golden beetle +3 (out of 5).
 */
window.PotionMeter = class PotionMeter {

    constructor(scene, x, y) {
        this.scene = scene;
        this.x = x;
        this.y = y;
        this.progress = 0;
        this.MAX = 5;

        var W = 120, H = 22;

        // potion bottle icon
        this.icon = scene.add.image(x - 44, y, 'potionIcon').setScale(0.9).setDepth(40);

        // background trough
        this.bg = scene.add.rectangle(x, y, W + 8, H + 8, 0x0f4a52, 0.55)
            .setStrokeStyle(3, 0x9fe8ff, 0.8)
            .setDepth(40);

        // colored fill (starts at 0 width)
        this.fill = scene.add.rectangle(x, y, 4, H, 0x6cc9ef, 0.9)
            .setOrigin(0, 0.5)
            .setDepth(41);

        this.fillX = x - (W / 2);
        this.fillW = W;

        this.glow = scene.add.image(x, y, 'glow').setDepth(39).setAlpha(0);
    }

    /* ---------------------------------------------------------------- */

    addType(type) {
        var v = (type === 'beetle') ? 3 : (type === 'mosquito' ? 1.5 : 1);
        this.progress += v;

        if (this.progress >= this.MAX) {
            this.progress = 0;
            this.updateFill();
            return true; // potion full -> brew a new environment
        }
        this.updateFill();
        return false;
    }

    updateFill() {
        var frac = Math.min(1, this.progress / this.MAX);
        this.fill.x = this.fillX + this.fillW * frac;
        this.fill.width = Math.max(6, this.fillW * frac);
    }

    setModeColor(mode) {
        var c = mode === 1 ? 0x59e8ff : (mode === 2 ? 0xbfeaff : 0x6cc9ef);
        this.fill.setFillStyle(c, 0.9);
    }

    // when the potion overflows: flash the bar, glow, and celebrate
    brew(mode) {
        this.setModeColor(mode);

        this.scene.tweens.add({
            targets: this.glow,
            alpha: { from: 0.9, to: 0 },
            scale: { from: 1, to: 4 },
            duration: 700
        });
        this.scene.tweens.add({
            targets: this.fill,
            scaleY: { from: 0.3, to: 1 },
            duration: 240,
            ease: 'Back.Out'
        });
    }
};
