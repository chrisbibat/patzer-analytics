from paDefs import *

from pgnParse import *
from pgnCalc import *

import sys
import os
import time

import csv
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


def main():
    global stockfish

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


    gamesTable = [gamesTableHeader]
    movesTable = [movesTableHeader]

    currGame = 1
    startTime = time.time()
    while (tagPairText := nextSection(inFile)) != "":
        sys.stdout.write("Processing game " + str(currGame) + "... ")
        gameStartTime = time.time()

        gameId = re.search(gameIdRegex, tagPairText).group(1) # Group 0 is entire match, group 1 is first group
        tagPairs = parseTagPairs(tagPairText)        
        
        movetext = nextSection(inFile)
        moveNums, halfmoves = parseMovetext(movetext)

        cntpwnEvals = calcCntpwnEvals(halfmoves)
        winPcnts = calcWinPcnts(cntpwnEvals)
        halfmoveAccs = calcHalfmoveAccs(winPcnts)

        whiteGameAcc, blackGameAcc = calcGameAccs(halfmoveAccs)

        tagPairKeys = [tagPair[tagPairIdx.KEY.value] for tagPair in tagPairs]
        tagPairVals = [tagPair[tagPairIdx.VAL.value] for tagPair in tagPairs]

        whiteGameELO, blackGameELO = calcGameELOs(
            tagPairVals[tagPairKeys.index("WhiteElo")],
            tagPairVals[tagPairKeys.index("BlackElo")],
            whiteGameAcc, blackGameAcc
        )
        
        gamesTable.append(
            [gameId] + tagPairVals +
            [whiteGameAcc, blackGameAcc,
            whiteGameELO, blackGameELO]
        )

        for x in range(len(moveNums)):
            movesTable.append(
                [gameId] + [moveNums[x],
                halfmoves[x + x],
                cntpwnEvals[x + x],
                winPcnts[x + x],
                halfmoveAccs[x + x]]
            )

            if x + x + 1 < len(halfmoves):
                movesTable[len(movesTable) - 1] += [
                    halfmoves[x + x + 1],
                    cntpwnEvals[x + x + 1],
                    winPcnts[x + x + 1],
                    halfmoveAccs[x + x + 1]
                ]
            else:
                movesTable[len(movesTable) - 1] += [None, None, None, None]


        gameEndTime = time.time()
        print("Done in " + str(round(gameEndTime - gameStartTime, 2)) + " seconds.")

        currGame += 1


    endTime = time.time()
    print("Processed " + str(currGame - 1) + " games in " + str(round(endTime - startTime, 2)) + " seconds.")


    gamesCsvWriter = csv.writer(gamesOutFile)
    movesCsvWriter = csv.writer(movesOutFile)

    for gameRow in gamesTable:
        gamesCsvWriter.writerow(gameRow)
    
    for moveRow in movesTable:
        movesCsvWriter.writerow(moveRow)

    
    stockfishBinConf.close()

    movesOutFile.close()
    gamesOutFile.close()

    inFile.close()


if __name__ == "__main__":
    main()
