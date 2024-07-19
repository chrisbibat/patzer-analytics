import dotenv from "dotenv";
dotenv.config();

import os from "os";
import child_process from "child_process";

const SCORE_REGEX = /(cp|mate) (-?\d+)/;
const BEST_REGEX = /bestmove[\s\S]*/;

const MATE_CPS_VAL = 16384;

const uci = child_process.spawn(process.env.UCI_ENGINE_PATH);
const depth = process.env.UCI_ENGINE_DEPTH;


sendCmd("isready");
const isready = await getOutUntil((line) => line === "readyok");
console.log("Stockfish " + (isready ? "Ready..." : "Error."));


export async function evalPos(fen) {
    sendCmd("position fen " + fen);
    sendCmd("go depth " + depth);

    const out = await getOutUntil((line) => { return BEST_REGEX.test(line) });

    const evalInfo = out.at(-2);
    const evalMatch = evalInfo.match(SCORE_REGEX);

    const evalType = evalMatch.at(1);
    const evalVal = -parseInt(evalMatch.at(2));

    let mate = null;
    let cps = 0;

    if(evalType == "mate") {
        mate = Object.is(evalVal, -0) ? 0 : evalVal;
        cps = (mate >= 0 ? MATE_CPS_VAL : -MATE_CPS_VAL) - mate;
    } else {
        cps = evalVal;
    }

    return { mate, cps };
};


function sendCmd(cmd) {
    uci.stdin.write(cmd + os.EOL);
};

async function getOutUntil(condition) {
    let lines = [];

    let listener;
    let reject_ref;

    await new Promise((resolve, reject) => {
        reject_ref = reject;

        listener = (data) => {
            const output = data.toString().trim().split(os.EOL);
            for(const line of output) {
                lines.push(line);
            }

            if(condition(lines.at(-1))) {
                resolve();
            }
        }

        uci.stdout.on("data", listener);
        uci.stdout.once("error", reject);
    });

    uci.stdout.removeListener("data", listener);
    uci.stdout.removeListener("error", reject_ref);

    return lines;
};
