/* global Phaser, GAME_W, GAME_H */

'use strict';

/**
 * Bug
 * An insect with one of three flight personalities:
 *  - fly     : gentle sine-wave floating (easy, big target)
 *  - mosquito: erratic zipping (fast, twitchy)
 *  - beetle  : slow drifting golden prize (rare, worth a lot of potion)
 *
 * Each bug fades out and leaves after a short life, so the pond always feels
 * lively but never overcrowds the screen.
 */
window.Bug = class Bug {

    constructor(scene, type, x, y) {
        this.scene = scene;
        this.type = type;               // 'fly' | 'mosquito' | 'beetle'
        this.path = this.pathFor(type); // 'float' | 'zip' | 'drift'
        this.active = true;

        var texture = type;
        var scale = (type === 'beetle') ? 1.35 : 1;

        this.sprite = scene.add.image(x, y, texture)
            .setScale(scale)
            .setDepth(20)
            .setAlpha(0);

        // fade in
        scene.tweens.add({
            targets: this.sprite, alpha: { from: 0, to: 1 }, duration: 260
        });

        this.x = x;
        this.y = y;

        // path params
        this.t0 = scene.time.now / 1000 + Math.random() * 2;
        this.baseX = x;
        this.baseY = y;
        this.amp = 18 + Math.random() * 26;
        this.freq = 1.6 + Math.random() * 1.2;
        this.vel = { x: 0, y: 0 };
        this.nextTurn = scene.time.now + 600 + Math.random() * 900;
        this.speed = (type === 'beetle') ? 26 : 60 + Math.random() * 70;

        this.bornAt = scene.time.now;
        this.lifeMs = 11000 + Math.random() * 6000;
    }

    pathFor(type) {
        if (type === 'fly') return 'float';
        if (type === 'mosquito') return 'zip';
        return 'drift';
    }

    /* ---------------------------------------------------------------- */

    update(delta) {
        if (!this.active) return;

        var now = this.scene.time.now;
        var t = now / 1000;
        var dt = delta / 1000;

        if (this.path === 'float') {
            // sine float: slow x drift, bobbing up/down
            this.x = this.baseX + (now - this.bornAt) / 1000 * 24 + Math.sin(t * this.freq) * this.amp;
            this.y = this.baseY + Math.sin(t * this.freq * 1.7 + 1.2) * (this.amp * 0.7);
            // gentle body bob
            this.sprite.rotation = Math.sin(t * this.freq * 2) * 0.12;
        } else if (this.path === 'zip') {
            // erratic: pick a random velocity, then change it abruptly
            if (now > this.nextTurn) {
                this.nextTurn = now + 500 + Math.random() * 700;
                var a = Math.random() * Math.PI * 2;
                var s = this.speed * 1.5;
                this.vel.x = Math.cos(a) * s;
                this.vel.y = Math.sin(a) * s * 0.7;
            }
            this.x += this.vel.x * dt;
            this.y += this.vel.y * dt;
            this.sprite.rotation = Math.atan2(this.vel.y, this.vel.x) + Math.PI / 2;
        } else {
            // slow drift along a gentle diagonal, with little pauses
            if (now > this.nextTurn) {
                this.nextTurn = now + 1200 + Math.random() * 1200;
                this.vel.x = (Math.random() - 0.5) * 30;
                this.vel.y = (Math.random() - 0.5) * 24;
            }
            this.x += this.vel.x * dt;
            this.y += this.vel.y * dt;
            this.sprite.rotation = Math.sin(t * 1.5) * 0.1;
        }

        // keep inside the pond
        if (this.x < 30) this.x = 30;
        if (this.x > GAME_W - 30) this.x = GAME_W - 30;
        if (this.y < 70) this.y = 70;
        if (this.y > GAME_H - 160) this.y = GAME_H - 160;

        // wiggle wings
        this.sprite.scaleY = 1 + Math.sin(t * 40) * 0.05;

        this.sprite.x = this.x;
        this.sprite.y = this.y;

        // life timer -> fade out & die
        if (now - this.bornAt > this.lifeMs) {
            this.kill(true);
        }
    }

    /* ---------------------------------------------------------------- */

    // consumed by the frog (scale-pop + burst handled by the scene)
    consume() {
        this.active = false;
        this.scene.tweens.add({
            targets: this.sprite,
            scale: this.sprite.scale * 2.4,
            alpha: 0,
            duration: 220,
            ease: 'Back.Out',
            onComplete: () => this.destroy()
        });
    }

    // fades out naturally (escaped)
    kill(fade) {
        if (!this.active) return;
        this.active = false;
        if (fade) {
            this.scene.tweens.add({
                targets: this.sprite, alpha: 0, duration: 400,
                onComplete: () => this.destroy()
            });
        } else {
            this.destroy();
        }
    }

    destroy() {
        if (this.sprite) {
            this.sprite.destroy();
            this.sprite = null;
        }
    }

    get color() {
        if (this.type === 'fly') return 0x9adf4f;
        if (this.type === 'mosquito') return 0x6cc9ef;
        return 0xffd24a;
    }
};

/* ==================================================================== */

/**
 * BugManager
 * Emits insects onto the pond on a timer, up to a concurrent cap, weighted
 * towards easier targets for young kids.
 */
window.BugManager = class BugManager {

    constructor(scene) {
        this.scene = scene;
        this.bugs = [];
        this.maxConcurrent = 8;
        this.spawnTimer = scene.time.now + 700;
        this.spawnGap = 950; // ms between spawns (scales down as kids do well)
    }

    spawn() {
        if (this.bugs.length >= this.maxConcurrent) return;

        // weighted: 50% fly, 35% mosquito, 15% golden beetle
        var r = Math.random();
        var type = (r < 0.50) ? 'fly' : (r < 0.85 ? 'mosquito' : 'beetle');

        // spawn in the upper play area, away from the frog
        var x = 90 + Math.random() * (GAME_W - 180);
        var y = 90 + Math.random() * (GAME_H - 320);

        var bug = new Bug(this.scene, type, x, y);
        this.bugs.push(bug);
    }

    update(delta) {
        var now = this.scene.time.now;
        if (now > this.spawnTimer) {
            this.spawn();
            this.spawnTimer = now + this.spawnGap;
        }

        // update + prune dead bugs
        for (var i = this.bugs.length - 1; i >= 0; i--) {
            var b = this.bugs[i];
            if (b.active) {
                b.update(delta);
            } else {
                this.bugs.splice(i, 1);
            }
        }
    }

    // find the bug nearest to (x,y) within hitRadius, for kid-friendly locks
    findNearest(x, y, hitRadius) {
        var best = null;
        var bestD = hitRadius * hitRadius;
        for (var i = 0; i < this.bugs.length; i++) {
            var b = this.bugs[i];
            if (!b.active) continue;
            var dx = b.x - x;
            var dy = b.y - y;
            var d = dx * dx + dy * dy;
            if (d < bestD) {
                bestD = d;
                best = b;
            }
        }
        return best;
    }

    // speed the pace up slightly as the kid gets good
    increasePace() {
        this.spawnGap = Math.max(520, this.spawnGap - 60);
    }
};
