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
            //SPLIT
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

const setPosition = (fen) => {
    sendCmd("position fen " + fen);
};

const calcScore = async(move) => {
    sendCmd("go depth " + depth + " searchmoves " + move);
    const output = await getBufUntil((line) => /bestmove/.test(line))
    const finalInfo = output[output.length - 2];

    const score = [...finalInfo.matchAll(/(cp|mate) (-?\d+)/g)];

    return {
        type: score[0][1],
        value: score[0][2]
    };
};

const score = await calcScore("e2e4");
console.log(score);






