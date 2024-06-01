require("dotenv").config();

const express = require("express");
const cors = require("cors");
const db = require("./db");
const multer = require("multer");

const pgnProcess = require("./pgnProcess");

const storage = multer.diskStorage({
    destination: function(req, file, cb) {
        cb(null, "temp/")
    },
    filename: function(req, file, cb) {
        cb(null, file.originalname)
    }
});
const upload = multer({storage});

const app = express();

app.use(cors());
app.use(express.json());


app.post("/api/v1/pgn-upload", upload.single("file"), async(req, res) => {
    await pgnProcess.pgnSplit(req.file.destination, req.file.filename);
    
    try {
        const ret = await db.query("");

        res.status(200).json({
            status: "success",
            numGames: ret.rows.length,
            games: ret.rows
        });
    } catch(err) {
        console.log(err);
    }
});

const port = process.env.LOCAL_PORT || 3000;
app.listen(port, () => {
    console.log(`Server has started and is listening on port ${port}...`);
});
