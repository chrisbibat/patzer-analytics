from pgnParse import *
from pgnCalc import *

import sys
import os

import json as js
from typing import TextIO


def peekLine(file: TextIO):
    pos = file.tell()
    line = file.readline()

    file.seek(pos)
    return line

def nextSection(pgnFile: TextIO):
    section = ""

    while peekLine(pgnFile) == "\n":
        pgnFile.readline()

    while (line := pgnFile.readline()) != "\n" and line != "":
        section += line

    return section


def gameList2dict(game: list):
    TAG_PAIRS = 0
    MOVES = 1
    
    pairsDict = dict(game[TAG_PAIRS])
    moveDicts = [dict(zip(moveKeys, move)) for move in game[MOVES]]
    
    game[TAG_PAIRS] = pairsDict
    game[MOVES] = moveDicts
    
    return dict(zip(gameDictKeys, game))


def main():
    IN_PATH = 1
    OUT_PATH = 2

    inPath = sys.argv[IN_PATH]
    inPathHead, inPathTail = os.path.split(inPath)
    inFileName, inFileExt = os.path.splitext(inPathTail)

    if inPath == "":
        print("No input file entered. Exiting...")
        sys.exit(1)
    elif inPathHead == "":
        inPathHead = "."
    
    try:
        inFile = open(inPathHead + "/" + inFileName + inFileExt, "r")
    except FileNotFoundError:
        print("File not found. Exiting...")
        sys.exit(1)

    if len(sys.argv) == 2:
        outPathHead = inPathHead
        outFileName = inFileName
    else:
        outPath = sys.argv[OUT_PATH]
        outPathHead, outPathTail = os.path.split(outPath)
        outFileName, outFileExt = os.path.splitext(outPathTail)

        if outFileExt != "":
            print("pgn2csv outputs a CSV file. " + \
                "File extension \"" + outFileExt + "\" will be ignored...")
            
        if outFileName == "":
            outFileName = inFileName
        elif outPathHead == "":
            outPathHead = "."        

    try:
        outFile = open(outPathHead + "/" + outFileName + ".json", "w")
    except IOError as err:
        print(str(err) + " Exiting...")
        sys.exit(1)

    games = []
    while peekLine(inFile) != "":
        tagPairText = nextSection(inFile)
        tagPairs = parseTagPairs(tagPairText)

        movetext = nextSection(inFile)
        moves = parseMovetext(movetext)

        evals2centipawns(moves)
        calcWinPercents(moves)
        calcAccPercents(moves)

        whiteGameAccPercent, blackGameAccPercent = calcGameAccPercents(moves)
        whiteGameELO, blackGameELO = calcGameELOs(tagPairs, whiteGameAccPercent, blackGameAccPercent)

        game = [tagPairs, moves,
            whiteGameAccPercent, whiteGameELO, blackGameAccPercent, blackGameELO]

        game = gameList2dict(game)        
        games.append(game)

    JSONgames = js.dumps(games)
    outFile.write(JSONgames)

    outFile.close()
    inFile.close()


if __name__ == "__main__":
    main()
