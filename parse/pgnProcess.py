import re
import math


# Date in PGN export format
pgnDateRegex = re.compile(r"\d{4}\.\d{2}\.\d{2}")


def strIsInt(intStr: str):
    try:
        int(intStr)
    except ValueError:
        return False
    
    return True

def strIsPgnDate(dateStr: str):
    if pgnDateRegex.search(dateStr) == None:
        return False
    
    return True


def pgn2isoDate(dateStr: str):
    return dateStr.replace(".", '-')

def moveNum2int(moveNumStr: str):
    return moveNumStr.replace(".", "")


def formatTagPairs(tagPairs: list):
    KEY = 0
    VALUE = 1

    for x in range(len(tagPairs)):
        if strIsInt(tagPairs[x][VALUE]):
            tagPairs[x][VALUE] = int(tagPairs[x][VALUE])
        elif strIsPgnDate(tagPairs[x][VALUE]):
            tagPairs[x][VALUE] = pgn2isoDate(tagPairs[x][VALUE])
    
def formatMovetext(movetext: list):
    MOVE_NUM = 0
    MOVE = 1
    EVAL = 2

    for x in range(len(movetext)):
        movetext[x][MOVE_NUM] = moveNum2int(movetext[x][MOVE_NUM])
        movetext[x][EVAL] = float(movetext[x][EVAL])

    for x in range(len(movetext)):
        if x % 2 == 0:
            pass
        else:
            movetext[x - 1].append(movetext[x][MOVE])
            movetext[x - 1].append(movetext[x][EVAL])

    for x in reversed(range(len(movetext))):
        if x % 2 == 0:
            pass
        else:
            del movetext[x]
            
