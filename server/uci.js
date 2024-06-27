import dotenv from "dotenv";
dotenv.config();

import { spawn } from "child_process";

const uci = spawn(process.env.UCI_ENGINE_PATH);


const getBufUntil = async(condition) => {
    var lines = [];

    var listener;

    await new Promise((resolve, reject) => {
        listener = (data) => {
            lines.push(data.toString().trim());

            if(condition(lines[lines.length - 1])) {
                resolve();
            }
        }

        uci.stdout.on("data", listener);

        uci.stdout.once("error", reject);
        uci.stdout.once("close", reject);
    });

    uci.stdout.removeListener("data", listener);
    return lines;
};


uci.stdin.write("isready\n");
const ready = await getBufUntil((line) => line === "readyok");
console.log(ready);
