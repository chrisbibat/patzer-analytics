import dotenv from "dotenv";
dotenv.config();

import fs from "fs";

import express from "express";
import cors from "cors";

import multer from "multer";
import gameStore from "./gameStore.js";

import * as gameProc from "./gameProc.js";
import * as database from "./database/index.js";
import { EOL } from "os";

const storage = gameStore();
const upload = multer({ storage });

const app = express();

app.use(cors());
app.use(express.json());


app.get("/api/v1/stats/:user", async(req, res) => {
    //try {
    //    res.status(200).json({
    //        status: "success",
    //    });
    //} catch(err) {
    //    console.log(err);
    //}
});

app.post("/api/v1/game-upload", upload.single("file"), async(req, res) => {
    // Handle Multer error
    
    try {    
        res.status(200).json({
            status: "success",
        });
    } catch(err) {
        console.log(err);
    }
});

const port = process.env.PORT || 5000;
app.listen(port, () => {
    console.log("Server has started and is listening on port " + port.toString() + "...");
});
