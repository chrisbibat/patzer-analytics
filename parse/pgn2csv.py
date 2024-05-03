from pgnParse import *
from pgnCalc import *

import sys
import os

import csv
from typing import TextIO


gameIdRegex = r"https://lichess.org/([\w-]{8})"

gameCols = [
    "gameId", "event", "site", "date",
    "white", "black", "result",
    "utcDate", "utcTime",
    "whiteElo", "blackElo", "whiteRatingDiff", "blackRatingDiff",
    "variant", "timeControl", "eco", "opening", "termination",
    "whiteGameAcc", "blackGameAcc", "whiteGameElo", "blackGameElo"
]

moveCols = [
    "gameId", "moveNum",
    "whiteMove", "whiteMoveEval", "whiteCntpwns", "whiteWinPcnt", "whiteMoveAcc",
    "blackMove", "blackMoveEval", "blackCntpwns", "blackWinPcnt", "blackMoveAcc"
]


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
        gamesOutFile = open(outPathHead + "/" + outFileName + "_games" + ".csv", "w", newline="")
        movesOutFile = open(outPathHead + "/" + outFileName + "_moves" + ".csv", "w", newline="")
    except IOError as err:
        print(str(err) + " Exiting...")
        sys.exit(1)

    gameRows = []
    moveRows = []

    gameRows.append(gameCols)
    moveRows.append(moveCols)

    while peekLine(inFile) != "":
        tagPairText = nextSection(inFile)
        tagPairs = parseTagPairs(tagPairText)

        movetext = nextSection(inFile)
        moves = parseMovetext(movetext)

        evals2cntpwns(moves)
        calcWinPcnts(moves)
        calcMoveAccs(moves)
        calcGamePhases(moves)

        whiteGameAcc, blackGameAcc = calcGameAccs(moves)
        whiteGameELO, blackGameELO = calcGameELOs(tagPairs, whiteGameAcc, blackGameAcc)

        gameId = re.search(gameIdRegex, tagPairText).group(1)

        tagPairVals = [pair[1] for pair in tagPairs]

        # adding empty values to halfmoves for csv to be accepted into postgres
        if len(moves) > 1:
            moveLen = len(moves[0])

            if len(moves[len(moves) - 1]) < moveLen:
                moves[len(moves) - 1] += [None] * (moveLen // 2)

        elif len(moves) == 1:
            if len(moves[len(moves) - 1]) < moveLen:
                moves[0] += [None] * (moveLen // 2)   

        gameRows.append(
            [gameId] +
            tagPairVals +
            [whiteGameAcc, blackGameAcc, whiteGameELO, blackGameELO]
        )

        for move in moves:
            moveRows.append([gameId] + move)


    gamesCsvWriter = csv.writer(gamesOutFile)
    movesCsvWriter = csv.writer(movesOutFile)

    for gameRow in gameRows:
        gamesCsvWriter.writerow(gameRow)
    
    for moveRow in moveRows:
        movesCsvWriter.writerow(moveRow)

    movesOutFile.close()
    gamesOutFile.close()
    inFile.close()


if __name__ == "__main__":
    main()


#def gameList2dict(game: list):
#    TAG_PAIRS = 0
#    MOVES = 1
#    
#    pairsDict = dict(game[TAG_PAIRS])
#    moveDicts = [dict(zip(moveKeys, move)) for move in game[MOVES]]
#    
#    game[TAG_PAIRS] = pairsDict
#    game[MOVES] = moveDicts
#    
#    return dict(zip(gameKeys, game))
