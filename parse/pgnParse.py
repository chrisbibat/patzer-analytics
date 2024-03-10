# PGN file resources:
# https://en.wikipedia.org/wiki/Portable_Game_Notation
# http://www.saremba.de/chessgml/standards/pgn/pgn-complete.htm


import re


tagPairRegex = r"\[([A-Za-z_]+) \"(.+)\"\]"

movetextRegex = r"(\d+)\.{1,3}" + r" " \
    r"(O-O(?:-O)?|[NBRQK]?[a-h]?[1-8]?x?[a-h]?[1-8]?(?:\+|#)?)" + r" " \
    r"\{ \[%eval (-?\d+\.\d+)\] \}"

pgnDateRegex = r"\d{4}\.\d{2}\.\d{2}"

moveKeys = ["move_number",
    "white_move", "eval_after_white", "white_centipawns", "white_win_percent", "white_accuracy_percent",
    "black_move", "eval_after_black", "black_centipawns", "black_win_percent", "black_accuracy_percent"
]

gameDictKeys = ["tag_pairs", "moves",
    "white_game_accuracy_percent", "white_game_elo",
    "black_game_accuracy_percent", "black_game_elo"
]


def strIsInt(intStr: str):
    try:
        int(intStr)
    except ValueError:
        return False
    
    return True

def strIsFloat(floatStr: str):
    try:
        float(floatStr)
    except ValueError:
        return False
    
    return True

def strIsPgnDate(dateStr: str):
    if re.fullmatch(pgnDateRegex, dateStr) == None:
        return False
    
    return True

def pgn2isoDate(dateStr: str):
    return dateStr.replace(".", '-')


def parseTagPairs(tagPairs: str):
    pairs = list(map(list, re.findall(tagPairRegex, tagPairs)))

    VAL = 1
    for pair in pairs:
        if strIsInt(pair[VAL]):
            pair[VAL] = int(pair[VAL])
        elif strIsFloat(pair[VAL]):
            pair[VAL] = float(pair[VAL])
        elif strIsPgnDate(pair[VAL]):
            pair[VAL] = pgn2isoDate(pair[VAL])

    return pairs

def parseMovetext(movetext: str):
    moves = list(map(list, re.findall(movetextRegex, movetext)))

    MOVE_NUM = 0
    MOVE = 1
    EVAL = 2

    moves = [
        [int(move[MOVE_NUM]), move[MOVE], float(move[EVAL])] 
        for move in moves
    ]

    for x in reversed(range(len(moves))):
        if x % 2 == 0:
            pass
        else:    
            moves[x - 1].append(moves[x][MOVE])
            moves[x - 1].append(moves[x][EVAL])
            del moves[x]

    return moves
