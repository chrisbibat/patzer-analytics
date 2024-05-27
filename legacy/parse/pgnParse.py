# PGN file resources:
# https://en.wikipedia.org/wiki/Portable_Game_Notation
# http://www.saremba.de/chessgml/standards/pgn/pgn-complete.htm


from paDefs import *
import re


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
    tagPairs = list(map(list, re.findall(tagPairRegex, tagPairs)))

    for tagPair in tagPairs:
        if strIsInt(tagPair[tagPairIdx.VAL.value]):
            tagPair[tagPairIdx.VAL.value] = int(tagPair[tagPairIdx.VAL.value])
        elif strIsFloat(tagPair[tagPairIdx.VAL.value]):
            tagPair[tagPairIdx.VAL.value] = float(tagPair[tagPairIdx.VAL.value])
        elif strIsPgnDate(tagPair[tagPairIdx.VAL.value]):
            tagPair[tagPairIdx.VAL.value] = pgn2isoDate(tagPair[tagPairIdx.VAL.value])

    return tagPairs

def parseMovetext(movetext: str):
    moveNums = list(re.findall(moveNumRegex, movetext))
    moveNums = [int(moveNum) for moveNum in moveNums]

    halfMoves = list(re.findall(moveRegex, movetext))    

    return moveNums, halfMoves
