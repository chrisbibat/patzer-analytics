import pgnParse as paParse
import pgnProcess as paProc

import sys
import os

import csv


def main():
    SCRIPT_NAME = 0
    IN_FILE_PATH = 1

    inFilePath = sys.argv[IN_FILE_PATH]
    inFileHead, inFileTail = os.path.split(inFilePath)
    inFileName, inFileExt = os.path.splitext(inFileTail)
    
    try:
        inFile = open(inFilePath, "r")
    except FileNotFoundError:
        sys.stderr.write("File not found. Exiting...\n")
        sys.exit(1)

    if inFileExt != ".pgn":
        sys.stderr.write("Warning: " + inFileName + inFileExt + " is not labeled as a PGN file.\n")

    try:
        outFile = open(inFileName + ".csv", "w", newline="")
    except IOError as err:
        sys.stderr.write(err + "\n" + "Exiting...\n")
        sys.exit(1)


    games = []
    while (paParse.peekLine(inFile) != ""):
        section = paParse.nextSection(inFile)
        tagPairs = paParse.parseSection(section, paParse.tagPairRegex)

        section = paParse.nextSection(inFile)
        movetext = paParse.parseSection(section, paParse.evalMoveRegex)

        games.append([tagPairs, movetext])

    TAG_PAIRS = 0
    MOVETEXT = 1

    for x in range(len(games)):
        paProc.formatTagPairs(games[x][TAG_PAIRS])
        paProc.formatMovetext(games[x][MOVETEXT])


    for x in range(len(games)):
        games[x][TAG_PAIRS] = tuple(map(tuple, games[x][TAG_PAIRS]))
        games[x][MOVETEXT] = tuple(map(tuple, games[x][MOVETEXT]))
    
    games = tuple(map(tuple, games))


    csvWriter = csv.writer(outFile)

    for game in games:
        for tagPair in game[TAG_PAIRS]:
            csvWriter.writerow(tagPair)

        csvWriter.writerow([])  

        for move in game[MOVETEXT]:
            csvWriter.writerow(move)

        csvWriter.writerow([])
        csvWriter.writerow([])


    outFile.close()
    inFile.close()


if __name__ == "__main__":
    main()