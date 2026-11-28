/* global Phaser */

'use strict';

/**
 * Tongue
 * A stretchy, wiggling frog tongue built on a Phaser Rope mesh (WebGL).
 * State machine: idle -> extend -> retract.
 *
 * The Rope's origin sits at the frog's mouth; its points are local offsets
 * along the tongue line, so collapsing them to the origin retracts the tongue
 * and stretching them out extends it. A perpendicular sine "wiggle" makes the
 * tongue feel alive as it flies to the target.
 */
window.Tongue = class Tongue {

    constructor(scene) {
        this.scene = scene;
        this.segments = 14;

        var pts = [];
        for (var i = 0; i < this.segments; i++) {
            pts.push({ x: 0, y: 0 });
        }

        // NOTE: Phaser Rope has no setOrigin/setAlpha; points are absolute
        // world-space vertex positions and alpha is set via setAlphas().
        this.rope = scene.add.rope(0, 0, 'tongue', null, pts, true)
            .setDepth(30);

        this.state = 'idle';   // idle | extend | retract
        this.progress = 0;
        this.target = null;    // {x,y} fixed point OR a live Bug object
        this.speed = 0;

        this.EXTEND_TIME = 0.16;  // seconds to shoot out
        this.RETRACT_TIME = 0.22; // seconds to pull back

        this.rope.visible = false;
    }

    /* ---------------------------------------------------------------- */

    shoot(mouthX, mouthY, tx, ty, target) {
        this.rope.setPosition(mouthX, mouthY);
        this.rope.visible = true;
        this.state = 'extend';
        this.progress = 0;
        this.tx = tx;
        this.ty = ty;
        this.target = target || null;
        this.rope.setAlphas(1);
    }

    update(delta, mouthX, mouthY) {
        if (this.state === 'idle') {
            this.rope.visible = false;
            return;
        }

        // keep rope anchored at the (breathing) mouth
        this.rope.setPosition(mouthX, mouthY);

        // target point follows the bug if we locked onto one
        var tx = this.tx, ty = this.ty;
        if (this.target && this.target.active) {
            tx = this.target.x;
            ty = this.target.y;
        }

        var dt = delta / 1000;

        if (this.state === 'extend') {
            this.progress += dt / this.EXTEND_TIME;
            if (this.progress >= 1) {
                this.progress = 1;
                // reached the tip -> hit (bug) or splash (water)
                if (this.onHit) this.onHit(this.target, tx, ty);
                this.state = 'retract';
            }
        } else { // retract
            this.progress -= dt / this.RETRACT_TIME;
            if (this.progress <= 0) {
                this.progress = 0;
                this.state = 'idle';
                this.rope.visible = false;
                this.rope.setAlphas(0);
                return;
            }
        }

        this.layout(tx, ty);
    }

    /* ---------------------------------------------------------------- */

    layout(tx, ty) {
        var mouthX = this.rope.x;
        var mouthY = this.rope.y;
        var dirX = tx - mouthX;
        var dirY = ty - mouthY;
        var len = Math.sqrt(dirX * dirX + dirY * dirY) || 1;
        dirX /= len; dirY /= len;

        var perpX = -dirY;
        var perpY = dirX;

        var progress = this.progress;
        var pts = this.rope.points;
        var n = this.segments;
        var time = this.scene.time.now / 1000;

        for (var i = 0; i < n; i++) {
            var t = i / (n - 1);
            var along = progress * len * t;

            var wig = Math.sin(time * 22 + t * 8.0) * 3.0 * t;
            var sag = Math.sin(t * Math.PI) * 2.0;

            pts[i].x = mouthX + dirX * along + perpX * wig;
            pts[i].y = mouthY + dirY * along + perpY * wig + sag;
        }

        this.rope.setDirty();
    }

    /* ---------------------------------------------------------------- */

    isBusy() {
        return this.state !== 'idle';
    }
};
