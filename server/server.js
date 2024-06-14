import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";

import multer from "multer";
import pgnStorage from "./pgnStorage.js";

import * as db from "./db/index.js";

const storage = pgnStorage({
    destination: function(req, file, cb) {
        cb(null, "temp/")
    }
    //filename: function(req, file, cb) {
    //    cb(null, file.originalname)
    //}
});

const upload = multer({storage});

const app = express();

app.use(cors());
app.use(express.json());


app.post("/api/v1/pgn-upload", upload.single("file"), async(req, res) => {
    console.log(req.file.filename);
    try {
        const ret = await db.query("");

        res.status(200).json({
            status: "test"
        });
    } catch(err) {
        console.log(err);
    }
});

const port = process.env.PORT || 5000;
app.listen(port, () => {
    console.log(`Server has started and is listening on port ${port}...`);
});
