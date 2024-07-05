import dotenv from "dotenv";
dotenv.config();

import fs from "fs";

import express from "express";
import cors from "cors";

import multer from "multer";
import pgnStorage from "./pgnStorage.js";

import { processGame } from "./gameProcess.js";
import * as db from "./db/index.js";

const storage = pgnStorage();
const upload = multer({ storage });

const app = express();

app.use(cors());
app.use(express.json());


app.post("/api/v1/pgn-upload", upload.single("file"), async(req, res) => {    
    for(let n = 0; n < req.file.numFiles; n++) {
        const gameObj = JSON.parse(await fs.promises.readFile(
            req.file.dest + req.file.dirName + "/" + n + ".json",
            { encoding: "utf8" }            
        ));
        
        const { tags, halfMoves } = await processGame(gameObj);

        try {
            const tagsRes = await db.query(
                "INSERT INTO \
                \
                games \
                (hash, event, site, \
                white, black, result, \
                utc_date, utc_time, \
                white_elo, black_elo, \
                variant, time_control, \
                eco, opening, termination, \
                white_acc, black_acc) \
                \
                VALUES \
                ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, \
                $11, $12, $13, $14, $15, $16, $17) \
                \
                RETURNING *;",
                [tags["hash"], tags["event"], tags["site"],
                tags["white"], tags["black"], tags["result"],
                tags["utcDate"], tags["utcTime"],
                tags["whiteElo"], tags["blackElo"],
                tags["variant"], tags["timeControl"],
                tags["eco"], tags["opening"], tags["termination"],
                tags["whiteAcc"], tags["blackAcc"]]
            );

            const gameId = parseInt(tagsRes["rows"].at(0)["id"]);

            const halfMovesRes = await Promise.all(halfMoves.map(async(halfMove) => {
                return await db.query(
                    "INSERT INTO \
                    \
                    half_moves \
                    (game_id, move_num, color, \
                    san, lan, fen, \
                    cps, mate, \
                    win_pct, acc, phase) \
                    \
                    VALUES \
                    ($1, $2, $3, $4, $5, \
                    $6, $7, $8, $9, $10, $11) \
                    \
                    RETURNING *;",
                    [gameId, halfMove["moveNum"], halfMove["color"],
                    halfMove["san"], halfMove["lan"], halfMove["fen"],
                    halfMove["cps"], halfMove["mate"],
                    halfMove["winPct"], halfMove["acc"], halfMove["phase"]]
                );
            }));

            console.log(tagsRes["rows"].at(0));
            for(const halfMoveRes of halfMovesRes) {
                console.log(halfMoveRes["rows"].at(0));
            }           
        
            //tagsRes.status(200).json({
            //    status: "test"
            //});
        } catch(err) {
            console.log(err);
        }
    }
});

const port = process.env.PORT || 5000;
app.listen(port, () => {
    console.log("Server has started and is listening on port " + port.toString() + "...");
});
