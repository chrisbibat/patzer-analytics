require("dotenv").config();

const express = require("express");
const cors = require("cors");
const db = require("./db");

const App = express();

App.use(cors());
App.use(express.json());


App.get("/api/v1/elo", async(req, res) => {
    try {
        const ret = await db.query(" \
            SELECT t.player, ROUND(AVG(t.colorelo), 2) as colorelo \
            FROM( \
                SELECT \
                    white as player, \
                    whitegameelo as colorelo \
                FROM games \
                WHERE white = 'seabass927' \
                UNION \
                SELECT \
                    black as player, \
                    blackgameelo as colorelo \
                FROM games \
                WHERE black = 'seabass927' \
            ) as t \
            GROUP BY t.player; \
        ");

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
