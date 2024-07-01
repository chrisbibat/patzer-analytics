import * as fs from "fs";
import * as readln from "readline";

import { v7 as uuidv7 } from "uuid";

import * as chessjs from "chess.js";


const defaultDest = (req, file, cb) => {
    cb(null, "temp/");
};

const defaultFilename = (req, file, cb) => {
    cb(null, uuidv7());
};

class pgnStorage {
    constructor(options) {
        this.getDestination = (options.destination || defaultDest);
        this.getFilename = (options.filename || defaultFilename);
    }

    _handleFile(req, file, cb) {
        this.getDestination(req, file, (err, dest) => {
            if(err) {
                return cb(err);
            }

            this.getFilename(req, file, async(err, name) => {
                if(err) {
                    return cb(err);
                }

                try {
                    await fs.promises.mkdir(dest + name, {recursive: true});
                } catch(err) {
                    console.log(err);
                }

                const readStream = readln.createInterface({
                    input: file.stream,
                    crlfDelay: Infinity
                });

                var buf = "";

                var chunkId = 0;
                var sectionsRead = 0;
                for await(const line of readStream) {
                    if(buf === "") {
                        if(line !== "") {
                            buf += line + "\n";
                        }
                    } else if(line === "") {
                        sectionsRead++;
            
                        buf += "\n"
                        if(sectionsRead === 2) {
                            const gameObj = pgn2gameObj(buf);
                            await fs.promises.writeFile(
                                dest + name + "/" + chunkId.toString() + ".json",
                                JSON.stringify(gameObj)
                            );
            
                            buf = "";
            
                            chunkId++;
                            sectionsRead = 0;
                        }
                    } else {
                        buf += line + "\n";
                    }
                }
            
                readStream.close();
                
                cb(null, {
                    destination: dest,
                    filename: name,
                    numGames: chunkId
                });
            });            
        });
    }

    _removeFile(req, file, cb) {}
}

const pgn2gameObj = (pgn) => {
    const tagsList = [...pgn.matchAll(/\[([A-Za-z_]+) \"(.+)\"\]/g)].map((group) => {
        return [[group[1]], group[2]];
    });

    const tags = Object.fromEntries(tagsList);

    const chess = new chessjs.Chess();

    chess.loadPgn(pgn);
    var moves = chess.history({verbose: true})
    for(var n = 0; n < moves.length; n++) {
        moves[n].moveNum = (n + 1) % 2 === 0 ? (n + 1) / 2 : (n + 2) / 2;

        delete moves[n].piece;
        delete moves[n].from;
        delete moves[n].to;
        delete moves[n].flags;
        delete moves[n].before;
        delete moves[n].captured;

        delete Object.assign(moves[n], {"fen": moves[n].after}).after;
    }

    return {
        tags,
        moves
    };
};

export default (options) => {
    return new pgnStorage(options);
};
