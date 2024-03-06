from pgnParse import *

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
        outFile = open(inFileName + ".json", "w", newline="")
    except IOError as err:
        sys.stderr.write(err + "\n" + "Exiting...\n")
        sys.exit(1)


    games = []
    num_games = 0
    while peekLine(inFile) != "":
        tagPairs = nextSection(inFile)
        tagPairs = parseTagPairs(tagPairs)

        movetext = nextSection(inFile)
        movetext = parseMovetext(movetext)

        game = {
            "tag_pairs": tagPairs,
            "moves": movetext
        }

        games.append(game)
        num_games += 1


    JSONgames = js.dumps(games)
    outFile.write(JSONgames)

    outFile.close()
    inFile.close()


if __name__ == "__main__":
    main()