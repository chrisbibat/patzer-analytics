# PGN file resources:
# https://en.wikipedia.org/wiki/Portable_Game_Notation
# http://www.saremba.de/chessgml/standards/pgn/pgn-complete.htm

import re


tagPairRegex = r"\[([A-Za-z_]+) \"(.+)\"\]"

movetextRegex = r"(\d+)\.{1,3}" + r" " \
    r"(O-O(?:-O)?|[NBRQK]?[a-h]?[1-8]?x?[a-h]?[1-8]?(?:\+|#)?)" + r" " \
    r"\{ \[%eval (-?\d+\.\d+)\] \}"

pgnDateRegex = r"\d{4}\.\d{2}\.\d{2}"

moveDictKeys = \
    ["move_numbers", "white_move", "eval_after_white", "black_move", "eval_after_black"]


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
    for x in range(len(pairs)):
        if strIsInt(pairs[x][VAL]):
            pairs[x][VAL] = int(pairs[x][VAL])
        elif strIsFloat(pairs[x][VAL]):
            pairs[x][VAL] = float(pairs[x][VAL])
        elif strIsPgnDate(pairs[x][VAL]):
            pairs[x][VAL] = pgn2isoDate(pairs[x][VAL])

    return dict(pairs)

def parseMovetext(movetext: str):
    moves = list(map(list, re.findall(movetextRegex, movetext)))

    MOVE_NUM = 0
    MOVE = 1
    EVAL = 2

    for x in range(len(moves)):
        moves[x][MOVE_NUM] = int(moves[x][MOVE_NUM])
        moves[x][EVAL] = float(moves[x][EVAL])

    for x in reversed(range(len(moves))):
        if x % 2 == 0:
            pass
        else:    
            moves[x - 1].append(moves[x][MOVE])
            moves[x - 1].append(moves[x][EVAL])
            del moves[x]

    for x in range(len(moves)):
        moves[x] = dict(zip(moveDictKeys, moves[x]))

    return moves

def parseGame(tagPairs: str, movetext: str):
    tagPairs = parseTagPairs(tagPairs)
    movetext = parseMovetext(movetext)

    game = {"tag_pairs": tagPairs, "moves": movetext}
    return game
