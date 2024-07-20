import dotenv from "dotenv";
dotenv.config();

import os from "os";
import path from "path";

import fs from "fs";
import readline from "readline";

import { v5 as uuidv5, v7 as uuidv7 } from "uuid";
import chessjs from "chess.js";

import * as database from "./database/index.js";

const checkTagsRegex = /(?:\[(?:[A-Za-z_]+) \"(?:.+)\"\](?:\r?\n)?)+/;
const checkMovesRegex = /(?:\d+\. (?:O-O(?:-O)? |(?:[NBRQK](?:[a-h]|[1-8])?[a-h]?|[a-h])[1-8]?(?:=[NBRQ])?(?:x[a-h][1-8](?:=[NBRQ])?)?(?:\+|#)? ){1,2})+(?:1-0|0-1|1\/2-1\/2|\*)/;

const captureTagsRegex = /\[([A-Za-z_]+) \"(.+)\"\]/g;


class gameStore {
    constructor() {
        this.getDestination = getDest;
        this.getFilename = getFileBaseName;
    }

    _handleFile(req, file, cb) {
        this.getDestination(req, file, (err, dest) => {
            if(err) {
                return cb(err);
            }

            this.getFilename(req, file, async(err, baseName) => {
                if(err) {
                    return cb(err);
                }

                const readStream = readline.createInterface({
                    input: file.stream,
                    crlfDelay: Infinity
                });

                let game = "";
                let section = "";

                let sectionsRead = 0;
                let fileId = 0;

                for await(const line of readStream) {
                    if(section.length === 0) {
                        if(line.length > 0) {
                            section += line + os.EOL;
                        }
                    } else if(line.length === 0) {
                        if(!(checkTagsRegex.test(section) || checkMovesRegex.test(section))) {
                            console.log("Not a valid PGN file. Rejecting...");

                            return cb(null, {});
                        }

                        game += section + os.EOL;
                        section = "";

                        sectionsRead++;

                        if(sectionsRead === 2) {
                            await fs.promises.writeFile(
                                dest + baseName + "-" + fileId.toString() + ".pgn",
                                game
                            );
            
                            game = "";
                            section = "";
                            
                            sectionsRead = 0;
                            fileId++;
                        }
                    } else {
                        section += line + os.EOL;
                    }
                }
            
                readStream.close();

                cb(null, { dest, name: baseName + fileId });
            });            
        });
    }

    _removeFile(req, file, cb) {
        fs.unlink(file.dest + file.name, cb);
    }
}

function getDest(req, file, cb) {
    cb(null, process.env.GAME_STAGING_PATH);
};

function getFileBaseName(req, file, cb) {
    cb(null, uuidv7());
};


async function stageNextGame() {
    clearInterval(stageGameInterval);

    const filename = (await fs.promises.readdir(process.env.GAME_STAGING_PATH)).at(0);

    const game = await fs.promises.readFile(
        process.env.GAME_STAGING_PATH + filename,
        { encoding: "utf8" }            
    );

    const { tags, halfmoves } = pgn2obj(game);

    const gameHashName = [
        tags["white"],
        tags["black"],
        tags["utcDate"],
        tags["utcTime"],
        ...halfmoves.map((halfmove) => { return halfmove["san"]; })
    ].join("").replace(/\s+/g, "");

    const gameId = uuidv5(
        gameHashName,
        process.env.PA_NAMESPACE,
    );

    try {
        await database.query(
            "INSERT INTO games \
            (id, event, site, \
            white, black, result, \
            utc_date, utc_time, \
            white_elo, black_elo, \
            variant, time_control, \
            eco, opening, termination) \
            VALUES \
            ($1, $2, $3, $4, $5, $6, $7, $8, \
            $9, $10, $11, $12, $13, $14, $15)",
            [gameId, tags["event"], tags["site"],
            tags["white"], tags["black"], tags["result"],
            tags["utcDate"], tags["utcTime"],
            tags["whiteElo"], tags["blackElo"],
            tags["variant"], tags["timeControl"],
            tags["eco"], tags["opening"], tags["termination"]]
        );
    } catch(err) {
        console.log(err);
    }

    try {
        await Promise.all(halfmoves.map(async(halfmove) => {
            return await database.query(
                "INSERT INTO \
                halfmoves \
                (game_id, move_num, color, san) \
                VALUES \
                ($1, $2, $3, $4)",
                [gameId, halfmove["moveNum"],
                halfmove["color"], halfmove["san"]]
            );
        }));
    } catch(err) {
        console.log(err);
    }

    const moveData = {
        gameId,
        halfmoves: [...halfmoves.map((halfmove) => {
            return {
                moveNum: halfmove["moveNum"],
                color: halfmove["color"],
                lan: halfmove["lan"],
                fen: halfmove["fen"]
            }
        })],
    };

    await fs.promises.writeFile(
        process.env.GAME_QUEUE_PATH + path.parse(filename).name + ".json",
        JSON.stringify(moveData)
    );

    await fs.promises.unlink(process.env.GAME_STAGING_PATH + filename);
    stageGameInterval = setInterval(stageNextGame, 100);
}

function pgn2obj(game) {
    const tagsList = [...game.matchAll(captureTagsRegex)].map((group) => {
        return [group.at(1), group.at(2)];
    });

    const tags = Object.fromEntries(tagsList);

    tags["UTCDate"] = tags["UTCDate"].replace(/\./g, "-");
    tags["WhiteElo"] = parseInt(tags["WhiteElo"]);
    tags["BlackElo"] = parseInt(tags["BlackElo"]);

    delete tags["Date"];
    delete tags["WhiteRatingDiff"];
    delete tags["BlackRatingDiff"];

    delete Object.assign(tags, { "event": tags["Event"] })["Event"];
    delete Object.assign(tags, { "site": tags["Site"] })["Site"];
    delete Object.assign(tags, { "white": tags["White"] })["White"];
    delete Object.assign(tags, { "black": tags["Black"] })["Black"];
    delete Object.assign(tags, { "result": tags["Result"] })["Result"];
    delete Object.assign(tags, { "variant": tags["Variant"] })["Variant"];
    delete Object.assign(tags, { "timeControl": tags["TimeControl"] })["TimeControl"];
    delete Object.assign(tags, { "eco": tags["ECO"] })["ECO"];
    delete Object.assign(tags, { "opening": tags["Opening"] })["Opening"];
    delete Object.assign(tags, { "termination": tags["Termination"] })["Termination"];
    delete Object.assign(tags, { "utcDate": tags["UTCDate"] })["UTCDate"];
    delete Object.assign(tags, { "utcTime": tags["UTCTime"] })["UTCTime"];
    delete Object.assign(tags, { "whiteElo": tags["WhiteElo"] })["WhiteElo"];
    delete Object.assign(tags, { "blackElo": tags["BlackElo"] })["BlackElo"];

    const chess = new chessjs.Chess();
    chess.loadPgn(game, { strict: true });

    let halfmoves = chess.history({ verbose: true });
    
    for(let n = 0; n < halfmoves.length; n++) {
        halfmoves.at(n).moveNum = (n + 1) % 2 === 0 ? (n + 1) / 2 : (n + 2) / 2;

        delete halfmoves.at(n)["piece"];
        delete halfmoves.at(n)["from"];
        delete halfmoves.at(n)["to"];
        delete halfmoves.at(n)["flags"];
        delete halfmoves.at(n)["before"];
        delete halfmoves.at(n)["captured"];

        delete Object.assign(halfmoves.at(n), { "fen": halfmoves.at(n)["after"] })["after"];
    }

    return { tags, halfmoves };
};


let stageGameInterval;

if((await fs.promises.readdir(process.env.GAME_STAGING_PATH)).length > 0) {
    stageGameInterval = setInterval(stageNextGame, 100);
}

fs.watch(process.env.GAME_STAGING_PATH, async(eventType) => {
    if(eventType === "rename") {
        const stagingDir = await fs.promises.readdir(process.env.GAME_STAGING_PATH);

        if(!stageGameInterval && stagingDir.length > 0) {
            stageGameInterval = setInterval(stageNextGame, 100);
        } else if(stageGameInterval && stagingDir.length === 0) {
            clearInterval(stageGameInterval);
            stageGameInterval = null;
        }
    }
});


export default () => {
    return new gameStore();
};
