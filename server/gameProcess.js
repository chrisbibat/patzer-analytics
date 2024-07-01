import { raw } from "express";
import * as uci from "./uci.js";


const N_VALUE = 781;
const B_VALUE = 825;
const R_VALUE = 1276;
const Q_VALUE = 2538;

const MG_VALUE_LIMIT = 15258;
const EG_VALUE_LIMIT = 3915;


const clamp = (x, minX, maxX) => {
    return Math.max(Math.min(x, maxX), minX);
};

export const evalGame = async(gameObj) => {
    uci.setPos("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1");
    for(var n = 0; n < gameObj.moves.length; n++) {
        uci.setPos(gameObj.moves[n].fen);
        const evalu = await uci.evalPos();
        if(evalu.type == "mate") {
            gameObj.moves[n].mate = evalu.value;
            if(evalu.value >= 0) {
                gameObj.moves[n].cps = 16384 - evalu.value;
            } else if(evalu.value < 0) {
                gameObj.moves[n].cps = -16384 - evalu.value;
            }
        } else {
            gameObj.moves[n].mate = null;
            gameObj.moves[n].cps = evalu.value;
        }
    }
};

export const calcWinPcts = (gameObj) => {
    for(var n = 0; n < gameObj.moves.length; n++) {
        gameObj.moves[n].winPct = Math.round((50 + 50 * (2 / (1 + Math.E ** (-0.00368208 * gameObj.moves[n].cps)) - 1)) * 100) / 100;
    }
};

export const calcAccs = (gameObj) => {
    var prevWinPct = 50.00;
    for(var n = 0; n < gameObj.moves.length; n++) {
        const rawAcc = Math.round((103.1668 * Math.E ** (-0.04354 * ((100 - prevWinPct) - gameObj.moves[n].winPct)) - 3.1669) * 100) / 100;
        gameObj.moves[n].acc = clamp(rawAcc, 0, 100);

        prevWinPct = gameObj.moves[n].winPct;
    }
};

const calcNonPawnMat = (fen) => {
    var npm = 0;

    for(const ch of fen) {
        switch(ch.toLowerCase()) {
            case "n":
                npm += N_VALUE;
                break;
            case "b":
                npm += B_VALUE;
                break;
            case "r":
                npm += R_VALUE;
                break;
            case "q":
                npm += Q_VALUE;
                break;
            default:
                break;
        }
    }

    return npm;
};

export const calcPhases = (gameObj) => {
    var phase = "o";
    for(var n = 0; n < gameObj.moves.length; n++) {
        const npm = calcNonPawnMat(gameObj.moves[n].fen);

        if(phase === "o" && npm < MG_VALUE_LIMIT) {
            phase = "m";
        } else if(phase === "m" && npm < EG_VALUE_LIMIT) {
            phase = "e";
        }

        gameObj.moves[n].phase = phase;
    }
};

export const calcGameAccs = (gameObj) => {
    var numMovesWhite = 0;
    var whiteAccSum = 0;

    var numMovesBlack = 0;
    var blackAccSum = 0;

    for(var n = 0; n < gameObj.moves.length; n++) {
        if(gameObj.moves[n].color === "w") {
            whiteAccSum += gameObj.moves[n].acc;
            numMovesWhite++;
        } else if(gameObj.moves[n].color === "b") {
            blackAccSum += gameObj.moves[n].acc;
            numMovesBlack++;
        }
    }

    gameObj.tags.whiteAcc = Math.round((whiteAccSum / numMovesWhite) * 100) / 100;
    gameObj.tags.blackAcc = Math.round((blackAccSum / numMovesBlack) * 100) / 100;
};
