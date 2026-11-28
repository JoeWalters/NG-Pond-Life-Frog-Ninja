/* global Phaser, GAME_W, GAME_H */

'use strict';

/**
 * PreloadScene
 * Generates all artwork procedurally (no external asset files needed) and
 * registers the water shader. This keeps the game 100% self-contained and
 * avoids load-time stalls on iPad.
 */
window.PreloadScene = class PreloadScene extends Phaser.Scene {

    constructor() {
        super({ key: 'Preload' });
    }

    create() {
        this.buildTextures();
        this.buildWaterShader();
        this.scene.start('Pond');
    }

    /* ---------------------------------------------------------------- */
    /*  Procedural vector art                                            */
    /* ---------------------------------------------------------------- */

    buildTextures() {
        // Frog
        this.makeFrog();
        // Pond flora
        this.makeLilyPad();
        this.makeReed();
        this.makeStone();
        // Bugs
        this.makeFly();
        this.makeMosquito();
        this.makeBeetle();
        // UI
        this.makeStar();
        this.makePotionIcon();
        // Particles
        this.makeSoftCircle('particle', 24, 0xffffff);
        this.makeSoftCircle('spark', 10, 0xffffff);
        this.makeSoftCircle('glow', 40, 0xffffff);
        this.makeSoftCircle('bubble', 14, 0xffffff);
        // Tongue rope strip
        this.makeTongue();
    }

    makeFrog() {
        var g = this.newG();
        var W = 130, H = 104;

        // Body: big rounded green blob
        g.fillGradientStyle(0x7ec850, 0x5da63f, 0x4d9436, 0x4d9436, true);
        g.fillEllipse(W / 2, H / 2 + 6, W * 0.9, H * 0.72);

        // Darker back stripe
        g.fillStyle(0x3f7a2e, 1);
        g.fillEllipse(W / 2, H / 2 - 4, W * 0.5, H * 0.34);

        // Belly patch
        g.fillStyle(0xa8d96e, 1);
        g.fillEllipse(W / 2, H / 2 + 30, W * 0.55, H * 0.32);

        // Spots
        g.fillStyle(0x3f7a2e, 0.9);
        g.fillCircle(W * 0.28, H * 0.34, 7);
        g.fillCircle(W * 0.72, H * 0.34, 6);
        g.fillCircle(W * 0.6, H * 0.55, 5);

        // Front feet (little nubs)
        g.fillStyle(0x4d9436, 1);
        g.fillEllipse(W * 0.20, H * 0.80, 30, 18);
        g.fillEllipse(W * 0.80, H * 0.80, 30, 18);

        // Nostrils / mouth smile
        g.lineStyle(3, 0x2e5c1e, 1);
        g.strokeCircle(W * 0.44, H * 0.62, 3);
        g.strokeCircle(W * 0.56, H * 0.62, 3);
        g.lineStyle(3, 0x2e5c1e, 1);
        g.beginPath();
        g.arc(W * 0.5, H * 0.60, 26, 0.25 * Math.PI, 0.75 * Math.PI, true);
        g.strokePath();

        g.generateTexture('frogBody', W, H);
        g.destroy();

        // Eyes (separate sprites so we can blink)
        var e = this.newG();
        e.fillStyle(0xffffff, 1);
        e.fillEllipse(20, 18, 40, 34);
        e.fillStyle(0xfff3d6, 1);
        e.fillEllipse(20, 18, 36, 30);
        e.generateTexture('frogEye', 40, 36);
        e.destroy();

        var p = this.newG();
        p.fillStyle(0x2b2b3a, 1);
        p.fillCircle(8, 8, 7);
        p.fillStyle(0xffffff, 1);
        p.fillCircle(5, 5, 2.5);
        p.generateTexture('frogPupil', 16, 16);
        p.destroy();
    }

    makeLilyPad() {
        var g = this.newG();
        var W = 200, H = 120;

        g.fillGradientStyle(0x3fae4f, 0x2f8f3c, 0x2f8f3c, 0x2f8f3c, true);
        // Notched lily pad: two overlapping ellipses with a wedge cut
        g.fillEllipse(W * 0.5, H * 0.5, W, H * 0.8);
        g.fillStyle(0x2f8f3c, 1);
        // wedge cut at the "notch" (bottom-left)
        g.beginPath();
        g.moveTo(W * 0.18, H * 0.5);
        g.lineTo(W * 0.02, H * 0.9);
        g.lineTo(W * 0.30, H * 0.86);
        g.closePath();
        g.fillPath();
        // rim highlight
        g.lineStyle(4, 0x5fd96e, 0.55);
        g.strokeEllipse(W * 0.5, H * 0.5, W * 0.94, H * 0.74);

        // veined leaf lines
        g.lineStyle(3, 0x1f6b2a, 0.5);
        this.line(g, W * 0.5, H * 0.5, W * 0.2, H * 0.3);
        this.line(g, W * 0.5, H * 0.5, W * 0.78, H * 0.34);
        this.line(g, W * 0.5, H * 0.5, W * 0.5, H * 0.14);

        g.generateTexture('lilypad', W, H);
        g.destroy();
    }

    makeReed() {
        var g = this.newG();
        var W = 24, H = 160;
        g.fillStyle(0x2c7a4a, 1);
        g.fillRect(8, 0, 7, H);
        g.fillStyle(0x58c46b, 1);
        g.fillEllipse(12, 6, 24, 12);
        g.fillEllipse(12, 40, 20, 10);
        g.generateTexture('reed', W, H);
        g.destroy();
    }

    makeStone() {
        var g = this.newG();
        var W = 90, H = 56;
        g.fillGradientStyle(0x9aa5b5, 0x7d8798, 0x6b7484, 0x6b7484, true);
        g.fillEllipse(W / 2, H / 2, W, H);
        g.lineStyle(4, 0xcfd7e2, 0.6);
        g.strokeEllipse(W / 2, H / 2, W * 0.85, H * 0.8);
        g.generateTexture('stone', W, H);
        g.destroy();
    }

    makeFly() {
        var g = this.newG();
        var W = 34, H = 26;
        // wings (translucent)
        g.fillStyle(0xbfd6e8, 0.55);
        g.fillEllipse(8, 4, 16, 10);
        g.fillEllipse(24, 4, 16, 10);
        // body
        g.fillGradientStyle(0x4a4f5a, 0x33363d, 0x22252b, 0x22252b, true);
        g.fillEllipse(17, 13, 14, 10);
        // head
        g.fillStyle(0x2b2e35, 1);
        g.fillCircle(10, 11, 5);
        g.fillStyle(0xd94a4a, 1);
        g.fillCircle(9, 10, 2);
        g.generateTexture('fly', W, H);
        g.destroy();
    }

    makeMosquito() {
        var g = this.newG();
        var W = 40, H = 30;
        // wings
        g.fillStyle(0xbfd6e8, 0.5);
        g.fillEllipse(10, 6, 18, 12);
        g.fillEllipse(28, 6, 18, 12);
        // slim body
        g.fillGradientStyle(0x6a7d8c, 0x4c5a66, 0x39444d, 0x39444d, true);
        g.fillEllipse(20, 15, 12, 18);
        // proboscis (stinger)
        g.fillStyle(0x2b3440, 1);
        g.fillRect(20, 2, 4, 12);
        // legs
        g.lineStyle(2, 0x39444d, 1);
        this.line(g, 14, 22, 6, 28);
        this.line(g, 26, 22, 34, 28);
        g.fillStyle(0xd94a4a, 1);
        g.fillCircle(18, 14, 2);
        g.generateTexture('mosquito', W, H);
        g.destroy();
    }

    makeBeetle() {
        var g = this.newG();
        var W = 44, H = 34;
        // golden shell with shine
        g.fillGradientStyle(0xffe08a, 0xf7b500, 0xc98f00, 0xa97c00, true);
        g.fillEllipse(22, 16, 40, 30);
        // shell split line
        g.lineStyle(2, 0x8a6a00, 0.6);
        this.line(g, 22, 4, 22, 26);
        // highlight
        g.fillStyle(0xfff6d4, 0.7);
        g.fillEllipse(12, 10, 12, 8);
        // head
        g.fillStyle(0x7a5a00, 1);
        g.fillCircle(22, 6, 8);
        g.generateTexture('beetle', W, H);
        g.destroy();
    }

    makeStar() {
        var g = this.newG();
        var S = 34;
        g.fillGradientStyle(0xffe08a, 0xffc93c, 0xf0a500, 0xf0a500, true);
        g.fillTriangle(S / 2, 0, S * 0.2, S, S * 0.8, S);         // top point
        g.fillTriangle(S / 2, S, S * 0.2, 0, S * 0.8, 0);          // bottom
        g.fillTriangle(S, S / 2, 0, S * 0.2, 0, S * 0.8);          // right
        g.fillTriangle(0, S / 2, S * 0.8, 0, S * 0.8, S);          // left
        g.generateTexture('star', S, S);
        g.destroy();
    }

    makePotionIcon() {
        var g = this.newG();
        var W = 40, H = 52;
        // bottle
        g.fillGradientStyle(0x9fe8ff, 0x6cc9ef, 0x3aa8dd, 0x3aa8dd, true);
        g.fillRoundedRect(6, 14, 28, 34, 8);
        g.fillStyle(0x3aa8dd, 1);
        g.fillRect(6, 14, 28, 6);
        // neck + cork
        g.fillStyle(0x3aa8dd, 1);
        g.fillRect(16, 6, 8, 12);
        g.fillStyle(0xc9a06b, 1);
        g.fillRect(15, 0, 10, 7);
        // shine
        g.fillStyle(0xffffff, 0.55);
        g.fillRoundedRect(9, 18, 8, 12, 4);
        g.generateTexture('potionIcon', W, H);
        g.destroy();
    }

    makeTongue() {
        var g = this.newG();
        var W = 64, H = 12;
        // pink tongue strip (stretched along the rope)
        g.fillGradientStyle(0xff8fb0, 0xff6b98, 0xe84a7f, 0xe84a7f, true);
        g.fillRect(0, 0, W, H);
        // darker tip end (right side)
        g.fillStyle(0xd63a6b, 1);
        g.fillRect(W - 12, 0, 12, H);
        // highlight line
        g.lineStyle(2, 0xffd0e0, 0.6);
        this.line(g, 2, 2, W - 4, 2);
        g.generateTexture('tongue', W, H);
        g.destroy();
    }

    /* ---------------------------------------------------------------- */

    makeSoftCircle(key, radius, color) {
        var g = this.newG();
        var size = radius * 2;
        var steps = 14;
        for (var i = steps; i > 0; i--) {
            var a = i / steps;
            g.fillStyle(color, a * 0.5);
            g.fillCircle(radius, radius, radius * (i / steps));
        }
        g.generateTexture(key, size, size);
        g.destroy();
    }

    newG() {
        return this.make.graphics({ x: 0, y: 0, add: false });
    }

    // Graphics has no strokeLine; draw an explicit path instead
    line(g, x1, y1, x2, y2) {
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(x2, y2);
        g.strokePath();
    }

    /* ---------------------------------------------------------------- */
    /*  Water shader (caustics + tap ripples)                            */
    /* ---------------------------------------------------------------- */

    buildWaterShader() {
        var fragSrc = [
            'precision highp float;',
            'varying vec2 outTexCoord;',
            // Phaser default fragment uniforms (no 'u' prefix)
            'uniform float time;',
            'uniform vec2 resolution;',
            'uniform float uMode;',
            'uniform vec2 uRipples[8];',
            'uniform float uRippleCount;',

            'float hash(vec2 p){',
            '  p = fract(p * vec2(123.34, 34.21));',
            '  p += dot(p, p + 7.31);',
            '  return fract(p.x * p.y);',
            '}',
            'float noise(vec2 p){',
            '  vec2 i = floor(p);',
            '  vec2 f = fract(p);',
            '  f = f * f * (3.0 - 2.0 * f);',
            '  float a = hash(i);',
            '  float b = hash(i + vec2(1.0, 0.0));',
            '  float c = hash(i + vec2(0.0, 1.0));',
            '  float d = hash(i + vec2(1.0, 1.0));',
            '  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);',
            '}',
            'float fbm(vec2 p){',
            '  float v = 0.0;',
            '  v += 0.55 * noise(p);',
            '  v += 0.28 * noise(p * 2.1);',
            '  v += 0.14 * noise(p * 4.3);',
            '  v += 0.07 * noise(p * 8.6);',
            '  return v;',
            '}',

            'void main(){',
            '  vec2 uv = vec2(outTexCoord.x, 1.0 - outTexCoord.y);',
            '  vec2 p = uv * resolution;',

            '  // drifting caustics',
            '  float c1 = fbm(uv * 3.5 + vec2(time * 0.05, time * 0.02));',
            '  float c2 = fbm(uv * 3.5 * vec2(0.9, 0.6) - vec2(0.0, time * 0.04));',
            '  float caustic = c1 * 0.6 + c2 * 0.4;',

            '  // ripple displacement rings',
            '  float disp = 0.0;',
            '  for (int i = 0; i < 8; i++){',
            '    vec2 r = uRipples[i];',
            '    if (r.x < 0.0) continue;',
            '    vec2 rc = vec2(r.x, resolution.y - r.y);',
            '    float d = length(p - rc);',
            '    float ring = sin(d * 0.14 - time * 12.0);',
            '    disp += ring * exp(-d * 0.02);',
            '  }',
            '  vec2 uv2 = uv + vec2(disp) * 0.022;',

            '  // base water color per mode (0 day, 1 night, 2 ice)',
            '  vec3 day = mix(vec3(0.16, 0.72, 0.68), vec3(0.08, 0.42, 0.55), uv2.y);',
            '  vec3 night = mix(vec3(0.05, 0.12, 0.34), vec3(0.02, 0.06, 0.22), uv2.y);',
            '  vec3 ice = mix(vec3(0.80, 0.93, 1.00), vec3(0.62, 0.80, 0.93), uv2.y);',
            '  vec3 col = day;',
            '  if (uMode > 0.5 && uMode < 1.5) col = night;',
            '  else if (uMode > 1.5) col = ice;',

            '  // caustic light highlights',
            '  col += caustic * 0.16 * vec3(1.0, 1.0, 0.8) * (1.0 - uMode * 0.6);',

            '  // bioluminescent glow in night mode',
            '  float bio = fbm(uv * 6.0 + vec2(time * 0.1, time * 0.06));',
            '  col += bio * 0.22 * vec3(0.4, 0.9, 1.3) * smoothstep(0.5, 1.5, uMode);',

            '  // subtle edge vignette',
            '  float vig = smoothstep(0.0, 0.25, length(uv - 0.5));',
            '  col *= 0.85 + vig * 0.35;',

            '  gl_FragColor = vec4(col, 1.0);',
            '}'
        ].join('\n');

        var shader = new Phaser.Display.BaseShader('pondWater', fragSrc, null, {
            uMode: { type: '1f', value: 0 },
            uRipples: { type: '2fv', value: new Float32Array(16).fill(-1) },
            uRippleCount: { type: '1f', value: 0 }
        });

        this.cache.shader.add('pondWater', shader);
    }
};
