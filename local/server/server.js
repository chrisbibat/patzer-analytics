require("dotenv").config();

const express = require("express");
const cors = require("cors");
const db = require("./db");

const App = express();

App.use(cors());
App.use(express.json());


App.get("/api/v1/games", async(req, res) => {
    try {
        const ret = await db.query("SELECT * FROM games");

        res.status(200).json({
            status: "success",
            numRows: ret.rows.length,
            data: {
                games: ret.rows
            }
        });
    } catch(err) {
        console.log(err);
    }
});

const port = process.env.LOCAL_PORT || 3003;
App.listen(port, () => {
    console.log(`Server has started and is listening on port ${port}...`);
});
