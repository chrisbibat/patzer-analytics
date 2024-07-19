import dotenv from "dotenv";
dotenv.config();

import * as uci from "./uci.js";

import { v5 as uuidv5 } from "uuid";

const N_VAL = 781;
const B_VAL = 825;
const R_VAL = 1276;
const Q_VAL = 2538;

const MG_VAL_LIMIT = 15258;
const EG_VAL_LIMIT = 3915;

const OPEN_PHASE = "o";
const MID_PHASE = "m";
const END_PHASE = "e";


async function procGame(gameObj) {
    const { tags, halfMoves } = gameObj;

    const hashName = [
        tags["event"],
        tags["white"],
        tags["black"],
        tags["result"],
        tags["utcDate"],
        tags["utcTime"],
        ...halfMoves.map((halfMove) => { return halfMove["san"]; })
    ].join("").replace(/\s+/g, "");

    const hash = uuidv5(
        hashName,
        process.env.PA_NAMESPACE,
    );

    const evals = await calcEvals(halfMoves);
    const winPcts = calcWinPcts(evals);
    const accs = calcAccs(winPcts);
    const phases = calcPhases(halfMoves);

    const [ whiteAcc, blackAcc ] = calcGameAccs(halfMoves, accs);     

    return {
        tags: { hash, ...tags, whiteAcc, blackAcc },
        halfMoves: halfMoves.map((_, n) => {
            return {
                ...halfMoves.at(n),
                ...evals.at(n),
                winPct: winPcts.at(n),
                acc: accs.at(n),
                phase: phases.at(n)
            };
        })
    };
}


async function calcEvals(halfMoves) {
    let evals = [];

    for(const halfMove of halfMoves) {
        const evalObj = await uci.evalPos(halfMove["fen"]);
        evals.push({ mate: evalObj.mate, cps: evalObj.cps });
    }

    return evals;
};

function calcWinPcts(evals) {
    let winPcts = [];

    for(const evalu of evals) {
        winPcts.push(calcWinPct(evalu["cps"]));
    }

    return winPcts;
};

function calcAccs(winPcts) {
    let accs = [];
    let prevWinPct = 50;

    for(const winPct of winPcts) {
        const rawAcc = calcAcc(winPct, prevWinPct);
        accs.push(clamp(rawAcc, 0, 100));

        prevWinPct = winPct;
    }

    return accs;
};

function calcPhases(halfMoves) {
    let phases = [];
    let phase = OPEN_PHASE;

    for(const halfMove of halfMoves) {
        const npm = getNonPawnMat(halfMove["fen"]);
        if(phase === OPEN_PHASE && npm < MG_VAL_LIMIT) {
            phase = MID_PHASE;
        } else if(phase === MID_PHASE && npm < EG_VAL_LIMIT) {
            phase = END_PHASE;
        }

        phases.push(phase);
    }

    return phases;
};


function calcGameAccs(halfMoves, accs) {
    let whiteAccSum = 0;
    let blackAccSum = 0;

    for(let n = 0; n < halfMoves.length; n++) {
        if(halfMoves.at(n)["color"] === "w") {
            whiteAccSum += accs.at(n);
        } else if(halfMoves.at(n)["color"] === "b") {
            blackAccSum += accs.at(n);
        }
    }

    const whiteHalfMoveSum =
        halfMoves.length % 2 === 0 ? halfMoves.length / 2 : ((halfMoves.length - 1) / 2) + 1;
    
    const blackHalfMoveSum =
        halfMoves.length % 2 === 0 ? halfMoves.length / 2 : (halfMoves.length - 1) / 2;

    const whiteAcc =
        Math.round(((whiteAccSum / whiteHalfMoveSum) + Number.EPSILON) * 100) / 100;
    
    const blackAcc =
        Math.round(((blackAccSum / blackHalfMoveSum) + Number.EPSILON) * 100) / 100;

    return [ whiteAcc, blackAcc ];
};


function clamp(n, minN, maxN) {
    return Math.max(Math.min(n, maxN), minN);
};

function calcWinPct(cps) {
    return Math.round(
        ((50 + 50 * (2 / (1 + Math.E ** (-0.00368208 * cps)) - 1)) + Number.EPSILON)
    * 100) / 100;
}

function calcAcc(winPct, prevWinPct) {
    return Math.round(
        ((103.1668 * Math.E ** (-0.04354 * ((100 - prevWinPct) - winPct)) - 3.1669) + Number.EPSILON)
    * 100) / 100;
}

function getNonPawnMat(fen) {
    let npm = 0;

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

export default procGame;
