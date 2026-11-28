/* global Phaser, GAME_W, GAME_H */

'use strict';

/**
 * Water
 * Wraps the full-screen pond surface. On WebGL it uses a fragment Shader for
 * caustics + ripples + smooth day/night/ice mode transitions. If WebGL is
 * unavailable it gracefully falls back to a flat tinted rectangle (still
 * color-cycling through the ecosystem modes) so the game never crashes.
 *
 * Exposes:
 *  - setMode(0|1|2)  : day / night / ice environment
 *  - addRipple(x, y) : spawns a visual ripple ring at a tap point
 */
window.Water = class Water {

    constructor(scene) {
        this.scene = scene;
        this.mode = 0;
        this.modeLerp = 0;

        // detect WebGL renderer (has a GL context); Canvas renderer has none
        this._useShader = !!(scene.sys.renderer && scene.sys.renderer.gl);

        if (this._useShader) {
            this.shader = scene.add.shader('pondWater', 0, 0, GAME_W, GAME_H)
                .setDepth(-100);

            // ripple slots: {x, y, t0} (screen coords, y down)
            this.slots = [];
            this.MAX_RIPPLES = 8;

            // flat uniform buffer: vec2 x 8
            this.rippleData = new Float32Array(16).fill(-1);

            this.shader.setUniform('uMode.value', 0);
        } else {
            // fallback: flat pond-colored rectangle (WebGL-less environments)
            this.rect = scene.add.rectangle(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H,
                0x1e90ff, 1).setDepth(-100);
        }
    }

    /* ---------------------------------------------------------------- */

    addRipple(x, y) {
        if (!this._useShader) return;          // no shader -> no ripple slots
        if (this.slots.length >= this.MAX_RIPPLES) {
            this.slots.shift();
        }
        this.slots.push({ x: x, y: y, t0: this.scene.time.now });
    }

    setMode(mode) {
        this.mode = mode;
    }

    getMode() {
        return this.mode;
    }

    /* ---------------------------------------------------------------- */

    update() {
        var now = this.scene.time.now;
        var target = this.mode;
        this.modeLerp += (target - this.modeLerp) * 0.05;

        if (this._useShader) {
            var slots = this.slots;
            var data = this.rippleData;
            var i;

            // clear buffer
            for (i = 0; i < 16; i++) data[i] = -1;

            var write = 0;
            var kept = 0;
            for (i = 0; i < slots.length; i++) {
                var s = slots[i];
                // ripples live ~1.3s then fade out
                if (now - s.t0 > 1300) continue;

                slots[kept++] = s;
                data[write++] = s.x;
                data[write++] = s.y;
            }
            slots.length = kept;

            // push uniforms
            this.shader.setUniform('uMode.value', this.modeLerp);
            this.shader.setUniform('uRipples.value', data);
            this.shader.setUniform('uRippleCount.value', kept);
        } else {
            // fallback: lerp rectangle color across the three environments
            var colors = [0x1e90ff, 0x0c1440, 0xbfe3ff];
            var a = Math.max(0, Math.min(2, this.modeLerp));
            var i0 = Math.floor(a);
            var i1 = Math.min(2, i0 + 1);
            var t = a - i0;
            var c0 = colors[i0], c1 = colors[i1];
            var r = (c0 >> 16 & 255) + ((c1 >> 16 & 255) - (c0 >> 16 & 255)) * t;
            var g = (c0 >> 8 & 255) + ((c1 >> 8 & 255) - (c0 >> 8 & 255)) * t;
            var b = (c0 & 255) + ((c1 & 255) - (c0 & 255)) * t;
            this.rect.setFillStyle((r << 16 | g << 8 | b) >>> 0);
        }
    }
};
