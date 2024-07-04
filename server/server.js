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
        
        const game = await processGame(gameObj);
        console.log(game);

        //try {
        //    const ret = await db.query("");
        //
        //    res.status(200).json({
        //        status: "test"
        //    });
        //} catch(err) {
        //    console.log(err);
        //}
        //
        //try {
        //    const ret = await db.query("");
        //
        //    res.status(200).json({
        //        status: "test"
        //    });
        //} catch(err) {
        //    console.log(err);
        //}
    }
});

const port = process.env.PORT || 5000;
app.listen(port, () => {
    console.log("Server has started and is listening on port " + port.toString() + "...");
});
