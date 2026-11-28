/* Headless smoke test: boot the game in jsdom + node-canvas and run a few
 * frames, simulating taps, to catch runtime errors. */
'use strict';

const { JSDOM } = require('jsdom');
const { createCanvas } = require('@napi-rs/canvas');

const dom = new JSDOM('<!DOCTYPE html><html><body></body></html>', {
    pretendToBeVisual: true
});
const window = dom.window;
const document = window.document;
window.focus = function () {};

// Provide a real 2D canvas context so Phaser's Canvas renderer can run.
const _canvas = createCanvas(960, 720);
window.HTMLCanvasElement.prototype.getContext = function (type) {
    return _canvas.getContext(type);
};

// jsdom lacks CanvasRenderingContext2D; define it so Phaser detects canvas
window.CanvasRenderingContext2D = function () {};

// minimal WebGL detection -> force Canvas renderer
global.window = window;
global.document = document;
global.navigator = { userAgent: 'node' };
global.self = window;
global.Element = window.Element;
global.HTMLCanvasElement = window.HTMLCanvasElement;
global.HTMLVideoElement = window.HTMLVideoElement || function () {};
global.Image = window.Image;
global.screen = {
    width: 960, height: 720, availWidth: 960, availHeight: 720,
    colorDepth: 24, pixelDepth: 24,
    orientation: { type: 'portrait-primary', angle: 0, onchange: null }
};

// load phaser source (non-min) with its module requires
const fs = require('fs');
const path = require('path');

// Phaser is a UMD build; load via require
const Phaser = require('./node_modules/phaser/dist/phaser.js');

// force Canvas feature so the renderer boots under jsdom
if (Phaser.Device && Phaser.Device.features) {
    Phaser.Device.features.canvas = true;
    Phaser.Device.features.webGL = false;
}

// Now load our game classes in order
const files = [
    'js/scenes/PreloadScene.js',
    'js/scenes/PondScene.js',
    'js/scenes/PondScene.js',
    'js/objects/Water.js',
    'js/objects/Tongue.js',
    'js/objects/Frog.js',
    'js/objects/Bug.js',
    'js/objects/PotionMeter.js'
];

// stub a global Phaser on window
global.Phaser = Phaser;

// run each game file in a fresh context with globals available
const vm = require('vm');
const sandbox = {
    Phaser, window, document, console,
    GAME_W: 960, GAME_H: 720,
    module, exports, require
};
vm.createContext(sandbox);

const classFiles = [
    'js/scenes/PreloadScene.js',
    'js/scenes/PondScene.js',
    'js/objects/Water.js',
    'js/objects/Tongue.js',
    'js/objects/Frog.js',
    'js/objects/Bug.js',
    'js/objects/PotionMeter.js'
];

for (const f of classFiles) {
    const src = fs.readFileSync(path.join(__dirname, f), 'utf8');
    vm.runInContext(src, sandbox, { filename: f });
}

// expose window classes as bare globals (browser does this automatically)
console.log('win classes:', Object.keys(sandbox.window).filter(k => /Preload|Pond|Water|Tongue|Frog|Bug|Potion|Score/.test(k)));
['PreloadScene', 'PondScene', 'Water', 'Tongue', 'Frog', 'Bug', 'BugManager', 'ScoreMeter', 'PotionMeter']
    .forEach((k) => { sandbox[k] = sandbox.window[k]; });

// now boot the game
vm.runInContext(fs.readFileSync(path.join(__dirname, 'js/main.js'), 'utf8'), sandbox, { filename: 'js/main.js' });

// create game and drive frames
const game = sandbox.game;
console.log('game created', !!game);

let frames = 0;
let tapped = false;
let verified = false;
let pondScene = null;
let forcedDefaults = false;
let simMs = 0;

function step() {
    simMs += 16.67;
    game.loop.step(simMs);
    frames++;

    if (!pondScene) {
        pondScene = game.scene.getScene('Pond');
        if (!pondScene && frames === 1) {
            console.log('scene keys:', Object.keys(game.scene.keys));
        }
        // jsdom never fires image load events, so the TextureManager never
        // gets its 3 default textures and the Game never finishes booting.
        // Add them synchronously via addCanvas so 'ready' fires naturally.
        if (game.isBooted && game.textures && !forcedDefaults) {
            forcedDefaults = true;
            // stub the Canvas renderer: jsdom can't rasterize, but we only
            // need to exercise game logic (update / tweens / physics / input)
            if (game.renderer) game.renderer.render = function () {};
            // use a real jsdom canvas element, but back its 2d context with napi-rs
            const fc = document.createElement('canvas');
            fc.width = 32; fc.height = 32;
            fc.getContext = () => _canvas.getContext('2d');
            ['__WHITE', '__DEFAULT', '__MISSING'].forEach((k) => {
                if (!game.textures.exists(k)) {
                    game.textures.addCanvas(k, fc, false);
                }
            });
            console.log('after add: white exists=', game.textures.exists('__WHITE'));
            // decrement the 3 pending base64 loads, emitting 'ready' at 0
            game.textures.updatePending();
            game.textures.updatePending();
            game.textures.updatePending();
            console.log('after ready: keys=', Object.keys(game.scene.keys), 'pending=', game.textures._pending);
        }
    }
    if (!tapped && pondScene && pondScene.bugManager && pondScene.bugManager.bugs.length > 0) {
        const b = pondScene.bugManager.bugs[0];
        pondScene.onTap({ worldX: b.x, worldY: b.y }, null);   // simulate a direct tap
        tapped = true;
    }

    if (!tapped && pondScene && pondScene.bugManager && pondScene.bugManager.bugs.length > 0) {
        const b = pondScene.bugManager.bugs[0];
        pondScene.onTap({ worldX: b.x, worldY: b.y }, null);   // simulate a direct tap
        tapped = true;
    }

    if (pondScene && pondScene.bugManager && frames % 40 === 0) {
        console.log('f', frames,
            'time', pondScene.time ? pondScene.time.now.toFixed(0) : '?',
            'bugs', pondScene.bugManager.bugs.length, 'mode', pondScene.mode,
            'potion', pondScene.potion ? pondScene.potion.progress.toFixed(1) : '?',
            'caught', pondScene.scoreMeter ? pondScene.scoreMeter.totalCaught : '?',
            'state', pondScene.tongue ? pondScene.tongue.state : '?');
    }
    if (!pondScene && frames % 40 === 0) {
        console.log('f', frames, 'no scene yet; status=', game.scene.keys.Pond ? game.scene.keys.Pond.sys.status : 'none');
    }

    // keep catching: tap whenever a bug is visible and the tongue is idle
    if (pondScene && pondScene.bugManager && pondScene.tongue && pondScene.tongue.state === 'idle') {
        const b = pondScene.bugManager.bugs.find(x => x.active);
        if (b) pondScene.onTap({ worldX: b.x, worldY: b.y }, null);
    }

    if (frames < 2000) {
        setTimeout(step, 16);
    } else {
        console.log('DONE frames=', frames, 'tapped=', tapped,
            'caught=', pondScene.scoreMeter.totalCaught, 'potion=', pondScene.potion.progress, 'mode=', pondScene.mode);
        process.exit(0);
    }
}
step();
