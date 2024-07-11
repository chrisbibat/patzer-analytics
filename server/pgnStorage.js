import dotenv from "dotenv";
dotenv.config();

import * as fs from "fs";
import * as readln from "readline";
import { EOL } from "os";

import { v7 as uuidv7 } from "uuid";

import * as chessjs from "chess.js";

const tagRegex = /\[([A-Za-z_]+) \"(.+)\"\]/g;


class pgnStorage {
    constructor() {
        this.getDestination = queueDest;
        this.getFilename = genDirName;
    }

    _handleFile(req, file, cb) {
        this.getDestination(req, file, (err, dest) => {
            if(err) {
                return cb(err);
            }

            this.getFilename(req, file, async(err, dirName) => {
                if(err) {
                    return cb(err);
                }

                try {
                    await fs.promises.mkdir(dest + dirName, { recursive: true });
                } catch(err) {
                    console.log(err);
                }

                const readStream = readln.createInterface({
                    input: file.stream,
                    crlfDelay: Infinity
                });

                let buf = "";
                let fileId = 0;
                let sectionsRead = 0;

                for await(const line of readStream) {
                    if(buf.length === 0) {
                        if(line.length > 0) {
                            buf += line + EOL;
                        }                        
                    } else if(line.length === 0) {
                        sectionsRead++;            
                        buf += EOL;

                        if(sectionsRead === 2) {                            
                            const gameObj = pgn2obj(buf);

                            await fs.promises.writeFile(
                                dest + dirName + "/" + fileId.toString() + ".json",
                                JSON.stringify(gameObj)
                            );
            
                            buf = "";            
                            fileId++;
                            sectionsRead = 0;
                        }
                    } else {
                        buf += line + EOL;
                    }
                }
            
                readStream.close();

                cb(null, {
                    dest,
                    dirName,
                    numFiles: fileId
                });
            });            
        });
    }

    //_removeFile(req, file, cb) {}
}

function queueDest(req, file, cb) {
    cb(null, process.env.PROC_QUEUE_PATH);
};

function genDirName(req, file, cb) {
    cb(null, uuidv7());
};

function pgn2obj(pgn) {
    const tagsList = [...pgn.matchAll(tagRegex)].map((group) => {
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
    chess.loadPgn(pgn);

    let halfMoves = chess.history({ verbose: true });
    
    for(let n = 0; n < halfMoves.length; n++) {
        halfMoves.at(n).moveNum = (n + 1) % 2 === 0 ? (n + 1) / 2 : (n + 2) / 2;

        delete halfMoves.at(n)["piece"];
        delete halfMoves.at(n)["from"];
        delete halfMoves.at(n)["to"];
        delete halfMoves.at(n)["flags"];
        delete halfMoves.at(n)["before"];
        delete halfMoves.at(n)["captured"];

        delete Object.assign(halfMoves.at(n), { "fen": halfMoves.at(n)["after"] })["after"];
    }

    return { tags, halfMoves };
};

export default () => {
    return new pgnStorage();
};
