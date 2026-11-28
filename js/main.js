/* global Phaser, PreloadScene, PondScene */

'use strict';

/**
 * Pond Life - Frog Ninja
 * A touch-first, kid-friendly (ages 5-6) Phaser 3 action game.
 *
 * Fixed 4:3 internal resolution (960x720), SCALE_FIT + auto-center so it fills
 * an iPad Safari / WebView nicely at 60 FPS without letterboxing weirdness.
 */
var GAME_W = 960;
var GAME_H = 720;

var config = {
    type: Phaser.AUTO,
    parent: 'game',

    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: GAME_W,
        height: GAME_H
    },

    backgroundColor: 0x0a3a3a,

    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false
        }
    },

    // iOS Safari / WebView performance tuning
    fps: {
        target: 60,
        smoothStep: true,
        forceSetTimeOut: false
    },
    render: {
        antialias: true,
        antialiasGL: true,
        roundPixels: false,
        clearBeforeRender: true,
        powerPreference: 'high-performance',
        failIfMajorPerformanceCaveat: false
    },
    input: {
        touch: {
            capture: true,
            calculateTouches: true
        },
        activePointers: 6
    },

    scene: [ PreloadScene, PondScene ]
};

var game = new Phaser.Game(config);
