import dotenv from "dotenv";
dotenv.config();

import { EOL } from "os";
import * as fs from "fs";
import * as readln from "readline";

import { v7 as uuidv7 } from "uuid";

const tagRegex = /\[(?:[A-Za-z_]+) \"(?:.+)\"\]/;
const movesRegex = /(?:\d+\. (?:O-O(?:-O)? |(?:[NBRQK](?:[a-h]|[1-8])?[a-h]?|[a-h])[1-8]?(?:=[NBRQ])?(?:x[a-h][1-8](?:=[NBRQ])?)?(?:\+|#)? ){1,2})+(?:1-0|0-1|1\/2-1\/2|\*)/;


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

                const readStream = readln.createInterface({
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
                            section += line + EOL;
                        }
                    } else if(line.length === 0) {
                        if(!(tagRegex.test(section) || movesRegex.test(section))) {
                            console.log("Not a valid PGN file. Rejecting...");

                            return cb(null, {});
                        }

                        game += section + EOL;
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
                        section += line + EOL;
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
    return new gameStore();
};
