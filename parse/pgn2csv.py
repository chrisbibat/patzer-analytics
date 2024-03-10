from pgnParse import *
from pgnCalc import *

import sys
import os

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
        outFile = open(outPathHead + "/" + outFileName + ".csv", "w", newline="")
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

        games.append(game)


    csvWriter = csv.writer(outFile)

    blackMoveIndex = moveKeys.index("black_move")
    moveKeys.insert(blackMoveIndex, "")

    TAG_PAIRS = 0
    MOVES = 1
    WHITE_GAME_ACC_PERCENT = 2
    WHITE_GAME_ELO = 3
    BLACK_GAME_ACC_PERCENT = 4
    BLACK_GAME_ELO = 5
    for game in games:
        for tagPair in game[TAG_PAIRS]:
            csvWriter.writerow(tagPair)

        csvWriter.writerow([])
        
        csvWriter.writerow(moveKeys)

        for move in game[MOVES]:
            move.insert(blackMoveIndex, "")
            csvWriter.writerow(move)

        csvWriter.writerow([])

        csvWriter.writerow(["white_game_accuracy_percent", game[WHITE_GAME_ACC_PERCENT]])
        csvWriter.writerow(["white_game_elo", game[WHITE_GAME_ELO]])
        csvWriter.writerow(["black_game_accuracy_percent", game[BLACK_GAME_ACC_PERCENT]])
        csvWriter.writerow(["black_game_elo", game[BLACK_GAME_ELO]])

        csvWriter.writerow([])
        csvWriter.writerow([])

    outFile.close()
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
