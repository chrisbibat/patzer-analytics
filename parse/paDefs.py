from enum import Enum
import sys

import chess
from stockfish import Stockfish


try:
    stockfishBinConf = open("stockfishBin.conf", "r")
except FileNotFoundError:
    print("Stockfish not found.\n" + \
        "Ensure the configuration file only contains the path to the Stockfish binary.\n"
        "Using default Stockfish parameters...")
    sys.exit(1)

stockfishParams = {
    "Debug Log File": "",
    "Contempt": 0,
    "Min Split Depth": 0,
    "Threads": 6, # More threads will make the engine stronger, but should be kept at less than the number of logical processors on your computer.
    "Ponder": "false",
    "Hash": 16, # Default size is 16 MB. It's recommended that you increase this value, but keep it as some power of 2. E.g., if you're fine using 2 GB of RAM, set Hash to 2048 (11th power of 2).
    "MultiPV": 1,
    "Skill Level": 20,
    "Move Overhead": 10,
    "Minimum Thinking Time": 20,
    "Slow Mover": 100,
    "UCI_Chess960": "false",
    "UCI_LimitStrength": "false",
    "UCI_Elo": 1350
}

stockfish = Stockfish(stockfishBinConf.readline(), depth=15, parameters=stockfishParams)


class tagPairIdx(Enum):
    KEY = 0
    VAL = 1

class moveIdx(Enum):
    NUM = 0
    MOVE = 1
    

gamesTableHeader = [
    "id",
    "event", "site", "date",
    "white", "black", "result",
    "utcDate", "utcTime",
    "whiteElo", "blackElo",
    "whiteRatingDiff", "blackRatingDiff",
    "variant", "timeControl",
    "eco", "opening",
    "termination",
    "whiteGameAcc", "blackGameAcc",
    "whiteGameElo", "blackGameElo"
]

movesTableHeader = [
    "gameId", "moveNum",
    "whiteMove", "blackMove",
    "whiteCntpwns", "blackCntpwns",
    "whiteWinPcnt", "blackWinPcnt",
    "whiteMoveAcc", "blackMoveAcc"
]


gameIdRegex = r"https://lichess.org/([\w-]{8})"

tagPairRegex = r"\[([A-Za-z_]+) \"(.+)\"\]"

moveNumRegex = r"(\d+)\."
moveRegex = \
    r"(O-O(?:-O)?|(?:[NBRQK](?:[a-h]|[1-8])?[a-h]?|[a-h])[1-8]?(?:=[NBRQ])?(?:x[a-h][1-8](?:=[NBRQ])?)?(?:\+|#)?)"

pgnDateRegex = r"\d{4}\.\d{2}\.\d{2}"
