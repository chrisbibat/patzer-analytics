import dotenv from "dotenv";
dotenv.config();

import * as os from "os";
import * as fs from "fs";
import * as readln from "readline";

import multer from "multer";

import { v6 as uuidv6} from "uuid";
import { stringify as uuidStringify } from "uuid";

function getDestination (req, file, cb) {
    cb(null, '/temp')
}

class pgnStorage {
    constructor(options) {
        this.getDestination = (options.destination || getDestination);
    }

    _handleFile(req, file, cb) {
        this.getDestination(req, file, async(err, path) => {
            if(err) {
                return cb(err);
            }
            
            const fileId = uuidv6();
            try {
                await fs.promises.mkdir(path + fileId);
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
                    if(line === "") {
                        continue;
                    } else {
                        buf += line + "\n";
                    }           
                } else {
                    if(line === "") {
                        sectionsRead++;
                        buf += "\n"
                        if(sectionsRead === 2) {
                            const writeStream = fs.createWriteStream(
                                path +
                                fileId + "/" +
                                chunkId.toString() +
                                ".pgn"
                            );
                            writeStream.write(buf);
                            writeStream.end();

                            buf = "";
                            chunkId++;
                            sectionsRead = 0;
                        }
                    } else {
                        buf += line + "\n";
                    }
                }
            }
        });
    }

    _removeFile(req, file, cb) {
        fs.unlink(file.path, cb)
    }
}

export default (options) => {
    return new pgnStorage(options);
};
