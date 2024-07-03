import dotenv from "dotenv";
dotenv.config();

import fs from "fs";

import express from "express";
import cors from "cors";

import multer from "multer";
import pgnStorage from "./pgnStorage.js";

import * as gameProcess from "./gameProcess.js";
import * as db from "./db/index.js";

const storage = pgnStorage({});

const upload = multer({
    storage
    //limits: {
    //    files: 1,
    //    fileSize: 1048576
    //}
});

const app = express();

app.use(cors());
app.use(express.json());


app.post("/api/v1/pgn-upload", upload.single("file"), async(req, res) => {    
    //console.log(req.file.destination + req.file.filename + "/" + n + ".json");

    for(var n = 0; n < req.file.numGames; n++) {
        const game = await fs.promises.readFile(
            req.file.destination + req.file.filename + "/" + n + ".json",
            {encoding: "utf8"}            
        );

        var gameObj = JSON.parse(game);

        await gameProcess.calcEvals(gameObj);
        gameProcess.calcWinPcts(gameObj);
        gameProcess.calcAccs(gameObj);
        gameProcess.calcPhases(gameObj);

        gameProcess.calcGameAccs(gameObj);

        console.log(gameObj);
    }

    //try {
    //    const ret = await db.query("");
//
    //    res.status(200).json({
    //        status: "test"
    //    });
    //} catch(err) {
    //    console.log(err);
    //}
});

const port = process.env.PORT || 5000;
app.listen(port, () => {
    console.log(`Server has started and is listening on port ${port}...`);
});
