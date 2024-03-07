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

    if inFileExt != ".pgn":
        print("Warning: " + inFileName + inFileExt + \
            " is not labeled as a PGN file. Proceeding...")

    outPath = sys.argv[OUT_PATH]
    outPathHead, outPathTail = os.path.split(outPath)
    outFileName, outFileExt = os.path.splitext(outPathTail)

    if outFileExt != "":
        print("pgn2json outputs a JSON file. " + \
            "File extension \"" + outFileExt + "\" will be ignored...")
        
    if outFileName == "":
        outFileName = inFileName
    elif outPathHead == "":
        outPathHead = "."
    elif outPath == "":
        outPathHead = inPathHead
        outFileName = inFileName        

    try:
        outFile = open(outPathHead + "/" + outFileName + ".json", "w")
    except IOError as err:
        print(err + "\n" + "Exiting...")
        sys.exit(1)

    games = []
    num_games = 0
    while peekLine(inFile) != "":
        tagPairs = nextSection(inFile)
        movetext = nextSection(inFile)

        game = parseGame(tagPairs, movetext)

        games.append(game)
        num_games += 1

    games = {"game_count": num_games, "games": games}

    JSONgames = js.dumps(games)
    outFile.write(JSONgames)

    outFile.close()
    inFile.close()


if __name__ == "__main__":
    main()
