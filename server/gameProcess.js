import { raw } from "express";
import * as uci from "./uci.js";

// calculate centipawn/mate scores and add to game object DONE
// calculate centipawn scores from mate scores and add to game object DONE
// calculate win percentages and add to game object DONE
// calculate accuracies and add to game object DONE
// calculate game phases and add to game object

const clamp = (x, minX, maxX) => {
    return Math.max(Math.min(x, maxX), minX);
};

export const evalGame = async(gameObj) => {
    uci.setPos("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1");
    for(var n = 0; n < gameObj.moves.length; n++) {
        uci.setPos(gameObj.moves[n].fen);
        const evalu = await uci.evalPos();
        if(evalu.type == "mate") {
            gameObj.moves[n].mate = evalu.value * -1;
            if(evalu.value > 0) {
                gameObj.moves[n].cps = 16384 - evalu.value * -1;
            } else if(evalu.value < 0) {
                gameObj.moves[n].cps = -16384 - evalu.value * -1;
            }
        } else {
            gameObj.moves[n].mate = null;
            gameObj.moves[n].cps = evalu.value * -1;
        }
    }
};

export const calcWinPcts = (gameObj) => {
    for(var n = 0; n < gameObj.moves.length; n++) {
        gameObj.moves[n].win_pct = Math.round((50 + 50 * (2 / (1 + Math.E ** (-0.00368208 * gameObj.moves[n].cps)) - 1)) * 100) / 100;
    }
};

export const calcAccs = (gameObj) => {
    var prevWinPct = 50.00;
    for(var n = 0; n < gameObj.moves.length; n++) {
        const rawAcc = Math.round((103.1668 * Math.E ** (-0.04354 * ((100 - prevWinPct) - gameObj.moves[n].win_pct)) - 3.1669) * 100) / 100;
        gameObj.moves[n].acc = clamp(rawAcc, 0, 100);

        prevWinPct = gameObj.moves[n].win_pct;
    }
};
