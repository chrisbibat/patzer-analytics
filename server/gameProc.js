import dotenv from "dotenv";
dotenv.config();

import fs from "fs";

import * as uci from "./uci.js";
import * as database from "./database/index.js";

const N_VAL = 781;
const B_VAL = 825;
const R_VAL = 1276;
const Q_VAL = 2538;

const MG_VAL_LIMIT = 15258;
const EG_VAL_LIMIT = 3915;

const OPEN_PHASE = "o";
const MID_PHASE = "m";
const END_PHASE = "e";


let procGameInterval;

if((await fs.promises.readdir(process.env.GAME_QUEUE_PATH)).length > 0) {
    procGameInterval = setInterval(procNextGame, 100);
}

fs.watch(process.env.GAME_QUEUE_PATH, async(eventType) => {
    if(eventType === "rename") {
        const queueDir = await fs.promises.readdir(process.env.GAME_QUEUE_PATH);

        if(!procGameInterval && queueDir.length > 0) {
            procGameInterval = setInterval(procNextGame, 100);
        } else if(procGameInterval && queueDir.length === 0) {
            clearInterval(procGameInterval);
            procGameInterval = null;
        }
    }
});


async function procNextGame() {
    clearInterval(procGameInterval);

    const filename = (await fs.promises.readdir(process.env.GAME_QUEUE_PATH)).at(0);

    const moveData = JSON.parse(await fs.promises.readFile(
        process.env.GAME_QUEUE_PATH + filename,
        { encoding: "utf8" }            
    ));

    const evals = await calcEvals(moveData["halfmoves"]);
    const winPcts = calcWinPcts(evals);
    const accs = calcAccs(winPcts);
    const phases = calcPhases(moveData["halfmoves"]);

    try {
        await Promise.all(moveData["halfmoves"].map(async(halfmove, n) => {
            return await database.query(
                "INSERT INTO \
                halfmove_stats \
                (game_id, move_num, color, \
                cps, mate, win_pct, acc, phase) \
                VALUES \
                ($1, $2, $3, $4, $5, $6, $7, $8)",
                [moveData["gameId"], halfmove["moveNum"], halfmove["color"],
                evals.at(n)["cps"], evals.at(n)["mate"],
                winPcts.at(n), accs.at(n), phases.at(n)]
            );
        }));
    } catch(err) {
        console.log(err);
    }

    const { whiteGameAcc, blackGameAcc } = calcGameAccs(moveData["halfmoves"], accs);

    try {
        const gameInfoRes = await database.query(
            "SELECT white, black, utc_date, utc_time \
            FROM games \
            WHERE id = $1;", [moveData["gameId"]]
        );

        const white = gameInfoRes["rows"].at(0)["white"];
        const black = gameInfoRes["rows"].at(0)["black"];

        const utcDateRaw = gameInfoRes["rows"].at(0)["utc_date"];
        const utcDate = utcDateRaw.toISOString().split("T").at(0);

        const utcTime = gameInfoRes["rows"].at(0)["utc_time"];

        const playerStatsToDateRes = await database.query(
            "WITH \
                player_stats AS ( \
                    SELECT \
                        games.id, white, black, white_elo, black_elo, white_acc, black_acc \
                    FROM \
                        games \
                    LEFT JOIN \
                        game_stats \
                    ON \
                        games.id = game_stats.id \
                    WHERE  \
                        utc_date <= $1 AND utc_time <= $2 \
                ) \
            SELECT ROUND(AVG(elo)) AS elo, ROUND(AVG(acc), 2) AS acc \
            FROM( \
                SELECT \
                    white, \
                    white_elo AS elo, \
                    white_acc AS acc \
                FROM \
                    player_stats \
                WHERE \
                    white = $3 \
                UNION ALL \
                SELECT \
                    black, \
                    black_elo AS elo, \
                    black_acc AS acc \
                FROM \
                    player_stats \
                WHERE \
                    black = $3 \
            ) \
            GROUP BY white \
            UNION ALL \
            SELECT ROUND(AVG(elo)) AS elo, ROUND(AVG(acc), 2) AS acc \
            FROM( \
                SELECT \
                    black, \
                    black_elo AS elo, \
                    black_acc AS acc \
                FROM \
                    player_stats \
                WHERE \
                    black = $4 \
                UNION ALL \
                SELECT \
                    white, \
                    white_elo AS elo, \
                    white_acc AS acc \
                FROM \
                    player_stats \
                WHERE \
                    white = $4 \
            ) \
            GROUP BY black;",
            [utcDate, utcTime, white, black]
        );

        const whiteStats = playerStatsToDateRes.rows.at(0);
        const blackStats = playerStatsToDateRes.rows.at(1);

        const whitePerfElo =
            Math.round(whiteStats["acc"] ? whiteStats["elo"] * (whiteGameAcc / whiteStats["acc"]) : whiteStats["elo"]);
        const blackPerfElo =
            Math.round(blackStats["acc"] ? blackStats["elo"] * (blackGameAcc / blackStats["acc"]) : blackStats["elo"]);
    
        await database.query(
            "INSERT INTO game_stats \
            (id, \
            white_acc, black_acc, \
            white_perf_elo, black_perf_elo) \
            VALUES \
            ($1, $2, $3, $4, $5)",
            [moveData["gameId"],
            whiteGameAcc, blackGameAcc,
            whitePerfElo, blackPerfElo]
        );        
    } catch(err) {
        console.log(err);
    }

    await fs.promises.unlink(process.env.GAME_QUEUE_PATH + filename);
    procGameInterval = setInterval(procNextGame, 100);
}

async function calcEvals(halfmoves) {
    let evals = [];

    for(const halfmove of halfmoves) {
        const evalObj = await uci.evalPos(halfmove["fen"]);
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

function calcPhases(halfmoves) {
    let phases = [];
    let phase = OPEN_PHASE;

    for(const halfmove of halfmoves) {
        const nonPawnMat = getNonPawnMat(halfmove["fen"]);
        if(phase === OPEN_PHASE && nonPawnMat < MG_VAL_LIMIT) {
            phase = MID_PHASE;
        } else if(phase === MID_PHASE && nonPawnMat < EG_VAL_LIMIT) {
            phase = END_PHASE;
        }

        phases.push(phase);
    }

    return phases;
};


function calcGameAccs(halfmoves, accs) {
    let whiteAccSum = 0;
    let blackAccSum = 0;

    for(let n = 0; n < halfmoves.length; n++) {
        if(halfmoves.at(n)["color"] === "w") {
            whiteAccSum += accs.at(n);
        } else if(halfmoves.at(n)["color"] === "b") {
            blackAccSum += accs.at(n);
        }
    }

    const whiteHalfmoveSum =
        halfmoves.length % 2 === 0 ? halfmoves.length / 2 : ((halfmoves.length - 1) / 2) + 1;
    
    const blackHalfmoveSum =
        halfmoves.length % 2 === 0 ? halfmoves.length / 2 : (halfmoves.length - 1) / 2;

    const whiteGameAcc =
        Math.round((whiteAccSum / whiteHalfmoveSum) * 100) / 100;
    
    const blackGameAcc =
        Math.round((blackAccSum / blackHalfmoveSum) * 100) / 100;

    return { whiteGameAcc, blackGameAcc };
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
    let nonPawnMat = 0;

    for(const ch of fen) {
        switch(ch.toLowerCase()) {
            case "n":
                nonPawnMat += N_VAL;
                break;
            case "b":
                nonPawnMat += B_VAL;
                break;
            case "r":
                nonPawnMat += R_VAL;
                break;
            case "q":
                nonPawnMat += Q_VAL;
                break;
            default:
                break;
        }
    }

    return nonPawnMat;
};
