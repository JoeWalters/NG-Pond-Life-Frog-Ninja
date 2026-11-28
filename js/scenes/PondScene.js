/* global Phaser, GAME_W, GAME_H, Water, Frog, Tongue, BugManager, ScoreMeter, PotionMeter */

'use strict';

/**
 * PondScene
 * The main gameplay scene:
 *  - full-screen water shader (caustics + tap ripples)
 *  - a frog on a lily pad with a stretchy rope tongue
 *  - a BugManager emitting flies, mosquitoes and golden beetles
 *  - direct tap-to-target control with kid-friendly hit locking
 *  - a star score meter + a "pond potion" ecosystem meter
 */
window.PondScene = class PondScene extends Phaser.Scene {

    constructor() {
        super({ key: 'Pond' });
    }

    create() {
        this.water = new Water(this);
        this.makeDecor();

        // frog (center, sitting low on its pad)
        this.frog = new Frog(this, GAME_W / 2, GAME_H - 150);

        // tongue
        this.tongue = new Tongue(this);
        this.tongue.onHit = (target, tx, ty) => this.onTongueHit(target, tx, ty);

        // bugs
        this.bugManager = new BugManager(this);

        // meters
        this.scoreMeter = new ScoreMeter(this, 90, 46);
        this.potion = new PotionMeter(this, GAME_W - 170, 46);

        this.mode = 0; // 0 day, 1 night, 2 ice

        // particles
        this.makeEmitters();

        // input: multi-touch direct taps
        this.input.addPointer(5);
        this.input.on('pointerdown', this.onTap, this);
    }

    /* ---------------------------------------------------------------- */
    /*  Decor + FX                                                       */
    /* ---------------------------------------------------------------- */

    makeDecor() {
        this.pads = [];
        // scatter a few floating lily pads
        var spots = [
            [120, 520], [820, 540], [250, 620], [700, 640], [480, 560]
        ];
        for (var i = 0; i < spots.length; i++) {
            var p = this.add.image(spots[i][0], spots[i][1], 'lilypad')
                .setScale(0.7 + Math.random() * 0.4)
                .setAlpha(0.9)
                .setDepth(4);
            p.phase = Math.random() * Math.PI * 2;
            p.baseY = spots[i][1];
            this.pads.push(p);
        }
        // reeds + stones around the edges
        for (var r = 0; r < 5; r++) {
            this.add.image(20 + r * 40, 600 + Math.random() * 80, 'reed').setDepth(6);
        }
        this.add.image(60, 640, 'stone').setDepth(6);
        this.add.image(900, 630, 'stone').setScale(1.3).setDepth(6);
    }

    makeEmitters() {
        var mk = (color) => this.add.particles(0, 0, 'particle', {
            frequency: -1,
            lifespan: 650,
            speed: { min: 60, max: 180 },
            scale: { start: 1, end: 0.05 },
            tint: color,
            blendMode: Phaser.BlendModes.ADD,
            quantity: 1
        }).setDepth(60);

        this.burstFly = mk(0x9adf4f);
        this.burstMoz = mk(0x6cc9ef);
        this.burstBeetle = mk(0xffd24a);
        this.splash = mk(0xbfeaff);
        this.glowBurst = mk(0x59e8ff);

        // ambient bioluminescent night motes
        this.nightMotes = this.add.particles(0, 0, 'glow', {
            frequency: -1,
            lifespan: 2000,
            speed: { min: 6, max: 24 },
            scale: { start: 1.2, end: 0.1 },
            tint: 0x59e8ff,
            blendMode: Phaser.BlendModes.ADD,
            quantity: 1
        }).setDepth(8);
        this.nightTimer = 0;
        this.nightModeActive = false;
    }

    /* ---------------------------------------------------------------- */
    /*  Input                                                            */
    /* ---------------------------------------------------------------- */

    onTap(pointer, gameObject) {
        if (this.tongue.isBusy()) return;

        var x = pointer.worldX;
        var y = pointer.worldY;

        // ripple at the tap
        this.water.addRipple(x, y);

        // frog looks where it's about to strike
        this.frog.lookAt(x, y);

        // kid-friendly hit locking: grab the nearest bug within a wide radius
        var target = this.bugManager.findNearest(x, y, 90);

        var mouth = this.frog.getMouth();
        this.tongue.shoot(mouth.x, mouth.y, x, y, target);
    }

    onTongueHit(target, tx, ty) {
        if (target && target.active) {
            this.consumeBug(target);
        } else {
            // empty water tap -> just a splash
            this.splash.explode(10, tx, ty);
            this.water.addRipple(tx, ty);
        }
    }

    consumeBug(bug) {
        var x = bug.x;
        var y = bug.y;

        // scale-pop + particle burst
        bug.consume();

        var emitter = bug.type === 'beetle' ? this.burstBeetle
            : bug.type === 'mosquito' ? this.burstMoz : this.burstFly;
        emitter.explode(16, x, y);

        this.frog.celebrate();
        this.water.addRipple(x, y);

        // star score
        var full = this.scoreMeter.addBug();
        if (full) {
            this.burstFly.explode(26, GAME_W / 2, 60);
            this.bugManager.increasePace();
        }

        // pond potion (ecosystem phase)
        var brewed = this.potion.addType(bug.type);
        if (brewed) {
            this.brewPotion();
        }
    }

    brewPotion() {
        // cycle environments: day -> night -> ice -> day
        this.mode = (this.mode + 1) % 3;

        this.water.setMode(this.mode);
        this.potion.brew(this.mode);

        var mouth = this.frog.getMouth();
        this.glowBurst.explode(30, mouth.x, mouth.y - 10);

        if (this.mode === 1) {
            this.nightModeActive = true;
        } else {
            this.nightModeActive = false;
            // ice: frost the lily pads
            this.pads.forEach((p) => p.setTint(0xd6f0ff));
            this.frog.pad.setTint(0xd6f0ff);
        }
    }

    /* ---------------------------------------------------------------- */
    /*  Update                                                            */
    /* ---------------------------------------------------------------- */

    update(time, delta) {
        this.water.update();

        // drift the decorative pads gently
        var t = time / 1000;
        for (var i = 0; i < this.pads.length; i++) {
            var p = this.pads[i];
            p.y = p.baseY + 2 + Math.sin(t * 0.5 + i) * 3;
            p.rotation = Math.sin(t * 0.4 + i) * 0.05;
        }

        this.frog.update(delta);

        var mouth = this.frog.getMouth();
        this.tongue.update(delta, mouth.x, mouth.y);

        this.bugManager.update(delta);

        // ambient night motes
        if (this.nightModeActive && time > this.nightTimer) {
            this.nightTimer = time + 700;
            this.nightMotes.explode(3,
                60 + Math.random() * (GAME_W - 120),
                80 + Math.random() * (GAME_H - 200));
        }
    }
};
