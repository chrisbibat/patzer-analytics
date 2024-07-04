import * as uci from "./uci.js";


const N_VAL = 781;
const B_VAL = 825;
const R_VAL = 1276;
const Q_VAL = 2538;

const MG_VAL_LIMIT = 15258;
const EG_VAL_LIMIT = 3915;

const OPEN_PHASE = "o";
const MID_PHASE = "m";
const END_PHASE = "e";


export async function calcEvals(gameObj) {
    for(let n = 0; n < gameObj.moves.length; n++) {
        const evalObj = await uci.evalPos(gameObj.moves[n].fen);
        
        gameObj.moves[n].mate = evalObj.mate;
        gameObj.moves[n].cps = evalObj.cps;
    }
};

export function calcWinPcts(gameObj) {
    for(let n = 0; n < gameObj.moves.length; n++) {
        gameObj.moves[n].winPct = calcWinPct(gameObj.moves[n].cps);
    }
};

export function calcAccs(gameObj) {
    let prevWinPct = 50.00;

    for(let n = 0; n < gameObj.moves.length; n++) {
        gameObj.moves[n].acc = calcAcc(gameObj.moves[n].winPct, prevWinPct);
        gameObj.moves[n].acc = clamp(gameObj.moves[n].acc, 0, 100);

        prevWinPct = gameObj.moves[n].winPct;
    }
};

export function calcPhases(gameObj) {
    let phase = OPEN_PHASE;

    for(let n = 0; n < gameObj.moves.length; n++) {
        const npm = getNonPawnMat(gameObj.moves[n].fen);

        if(phase === OPEN_PHASE && npm < MG_VAL_LIMIT) {
            phase = MID_PHASE;
        } else if(phase === MID_PHASE && npm < EG_VAL_LIMIT) {
            phase = END_PHASE;
        }

        gameObj.moves[n].phase = phase;
    }
};


export function calcGameAccs(gameObj) {
    let whiteAccSum = 0;
    let blackAccSum = 0;

    for(let n = 0; n < gameObj.moves.length; n++) {
        if(gameObj.moves[n].color === "w") { whiteAccSum += gameObj.moves[n].acc; }
        else if(gameObj.moves[n].color === "b") { blackAccSum += gameObj.moves[n].acc; }
    }

    const numMovesWhite =
        gameObj.moves.length % 2 === 0 ? gameObj.moves.length / 2 : ((gameObj.moves.length - 1) / 2) + 1;
    
    const numMovesBlack =
        gameObj.moves.length % 2 === 0 ? gameObj.moves.length / 2 : (gameObj.moves.length - 1) / 2;

    gameObj.tags.whiteAcc =
        Math.round(((whiteAccSum / numMovesWhite) + Number.EPSILON) * 100) / 100;

    gameObj.tags.blackAcc =
        Math.round(((blackAccSum / numMovesBlack) + Number.EPSILON) * 100) / 100;
};


function clamp(n, minN, maxN) {
    return Math.max(Math.min(n, maxN), minN);
};

function calcWinPct(cps) {
    return Math.round(((50 + 50 * (2 / (1 + Math.E ** (-0.00368208 * cps)) - 1)) + Number.EPSILON) * 100) / 100;
}

function calcAcc(winPct, prevWinPct) {
    return Math.round(((103.1668 * Math.E ** (-0.04354 * ((100 - prevWinPct) - winPct)) - 3.1669) + Number.EPSILON) * 100) / 100;
}

function getNonPawnMat(fen) {
    var npm = 0;

    for(const ch of fen) {
        switch(ch.toLowerCase()) {
            case "n":
                npm += N_VAL;
                break;
            case "b":
                npm += B_VAL;
                break;
            case "r":
                npm += R_VAL;
                break;
            case "q":
                npm += Q_VAL;
                break;
            default:
                break;
        }
    }

    return npm;
};
