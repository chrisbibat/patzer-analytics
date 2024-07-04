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


export async function processGame(gameObj) {
    const { tags, moves } = gameObj;

    const evals = await calcEvals(moves);
    const winPcts = calcWinPcts(evals);
    const accs = calcAccs(winPcts);
    const phases = calcPhases(moves);

    const finalMoves = moves.map((_, n) => {
        return {
            ...moves.at(n),
            ...evals.at(n),
            winPct: winPcts.at(n),
            acc: accs.at(n),
            phase: phases.at(n)
        };
    });

    const [ whiteAcc, blackAcc ] = calcGameAccs(moves, accs);     

    return {
        tags: {...tags, whiteAcc, blackAcc},
        moves: finalMoves
    };
}


async function calcEvals(moves) {
    let evals = [];
    for(const move of moves) {
        const evalObj = await uci.evalPos(move["fen"]);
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

function calcPhases(moves) {
    let phases = [];
    let phase = OPEN_PHASE;

    for(const move of moves) {
        const npm = getNonPawnMat(move["fen"]);
        if(phase === OPEN_PHASE && npm < MG_VAL_LIMIT) {
            phase = MID_PHASE;
        } else if(phase === MID_PHASE && npm < EG_VAL_LIMIT) {
            phase = END_PHASE;
        }

        phases.push(phase);
    }

    return phases;
};


function calcGameAccs(moves, accs) {
    let whiteAccSum = 0;
    let blackAccSum = 0;

    for(let n = 0; n < moves.length; n++) {
        if(moves[n]["color"] === "w") { whiteAccSum += accs[n]; }
        else if(moves[n]["color"] === "b") { blackAccSum += accs[n]; }
    }

    const numMovesWhite =
        moves.length % 2 === 0 ? moves.length / 2 : ((moves.length - 1) / 2) + 1;
    
    const numMovesBlack =
        moves.length % 2 === 0 ? moves.length / 2 : (moves.length - 1) / 2;

    const whiteAcc = Math.round(((whiteAccSum / numMovesWhite) + Number.EPSILON) * 100) / 100;
    const blackAcc = Math.round(((blackAccSum / numMovesBlack) + Number.EPSILON) * 100) / 100;

    return [ whiteAcc, blackAcc ];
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
