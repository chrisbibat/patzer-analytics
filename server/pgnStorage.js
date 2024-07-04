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
            if(err) { return cb(err); }

            this.getFilename(req, file, async(err, name) => {
                if(err) { return cb(err); }

                try { await fs.promises.mkdir(dest + name, { recursive: true }); }
                catch(err) { console.log(err); }

                const readStream = readln.createInterface({
                    input: file.stream,
                    crlfDelay: Infinity
                });

                let buf = "";
                let fileId = 0;
                let sectionsRead = 0;                
                for await(const line of readStream) {
                    if(buf.length === 0) {
                        if(line.length > 0) { buf += line + EOL; }
                    } else if(line.length === 0) {
                        sectionsRead++;            
                        buf += EOL;

                        if(sectionsRead === 2) {                            
                            const gameObj = pgn2gameObj(buf);   

                            await fs.promises.writeFile(
                                dest + name + "/" + fileId.toString() + ".json",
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
                    destination: dest,
                    filename: name,
                    numFiles: fileId
                });
            });            
        });
    }

    _removeFile(req, file, cb) {

    }
}

function queueDest(req, file, cb) {
    cb(null, "queue/");
};

function genDirName(req, file, cb) {
    cb(null, uuidv7());
};

function pgn2gameObj(pgn) {
    const tagsList = [...pgn.matchAll(tagRegex)].map((group) => {
        return [group.at(1), group.at(2)];
    });

    const tags = Object.fromEntries(tagsList);

    tags["UTCDate"].replace(".", "-");
    tags["WhiteElo"] = parseInt(tags["WhiteElo"]);
    tags["BlackElo"] = parseInt(tags["BlackElo"]);

    delete tags["Date"];
    delete tags["WhiteRatingDiff"];
    delete tags["BlackRatingDiff"];

    delete Object.assign(tags, {"utcDate": tags["UTCDate"]})["UTCDate"];
    delete Object.assign(tags, {"whiteElo": tags["WhiteElo"]})["WhiteElo"];
    delete Object.assign(tags, {"blackElo": tags["BlackElo"]})["BlackElo"];

    const chess = new chessjs.Chess();
    chess.loadPgn(pgn);

    let moves = chess.history({ verbose: true });
    for(let n = 0; n < moves.length; n++) {
        moves.at(n).moveNum = (n + 1) % 2 === 0 ? (n + 1) / 2 : (n + 2) / 2;

        delete moves.at(n)["piece"];
        delete moves.at(n)["from"];
        delete moves.at(n)["to"];
        delete moves.at(n)["flags"];
        delete moves.at(n)["before"];
        delete moves.at(n)["captured"];

        delete Object.assign(moves.at(n), {"fen": moves.at(n)["after"]})["after"];
    }

    return {
        tags,
        moves
    };
};

export default function() {
    return new pgnStorage();
};
