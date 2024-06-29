import dotenv from "dotenv";
dotenv.config();

import { EOL } from "os";
import { spawn } from "child_process";


const uci = spawn(process.env.UCI_ENGINE_PATH);
const depth = process.env.UCI_ENGINE_DEPTH;

const sendCmd = (cmd) => {
    uci.stdin.write(cmd + "\n");
};

const getBufUntil = async(condition) => {
    var lines = [];

    var listener;

    await new Promise((resolve, reject) => {
        listener = (data) => {
            const output = data.toString().trim().split(EOL);
            for(const line of output) {
                lines.push(line);
            }

            if(condition(lines[lines.length - 1])) {
                resolve();
            }
        }

        uci.stdout.on("data", listener);

        uci.stdout.once("error", reject);
    });

    uci.stdout.removeListener("data", listener);
    return lines;
};

export const setPos = (fen) => {
    sendCmd("position fen " + fen);
};

export const evalPos = async() => {
    sendCmd("go depth " + depth);
    const output = await getBufUntil((line) => /bestmove/.test(line));

    const evalInfo = output[output.length - 2];
    const bestLanInfo = output[output.length - 1];

    const evalu = [...evalInfo.matchAll(/(cp|mate) (-?\d+)/g)];
    const bestLan = [...bestLanInfo.matchAll(/([a-h][1-8][a-h][1-8](?:b|n|r|q)?)/g)];

    return {
        type: evalu[0][1],
        value: parseInt(evalu[0][2]),
        bestLan: bestLan[0][0]
    };
};

sendCmd("isready");
const isready = await getBufUntil((line) => line === "readyok");
console.log("Stockfish " + (isready ? "Ready..." : "Error."));
