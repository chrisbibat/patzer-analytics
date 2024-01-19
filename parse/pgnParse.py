import sys
import os

from enum import Enum


class tagPairToken(Enum):
    LBRACK = 0
    RBRACK = 1

    SYMBOL = 2
    STRING = 3

class movetextToken(Enum):
    LBRACE = 0
    RBRACE = 1
    LBRACK = 2
    RBRACK = 3

    MOVE_NUM = 4
    MOVE = 5

    COMMAND = 6
    STRING = 7


def tokenizeTagPairs(tagPairs: str):
    tokens = []

    index = 0
    while index < len(tagPairs):
        if tagPairs[index].isalnum() or tagPairs[index] == "_":
            buf = ""

            while tagPairs[index].isalnum() or tagPairs[index] == "_":
                buf += tagPairs[index]
                index += 1
            
            tokens.append((tagPairToken.SYMBOL, buf))
            index += 1
            continue

        match tagPairs[index]:
            case "[":
                tokens.append((tagPairToken.LBRACK, "["))
                index += 1
            case "]":
                tokens.append((tagPairToken.RBRACK, "]"))
                index += 1
            case "\"":
                buf = ""
                index += 1

                while tagPairs[index] != "\"":
                    buf += tagPairs[index]
                    index += 1

                tokens.append((tagPairToken.STRING, buf))
                index += 1
            case other:
                index += 1

    return tokens

def extractTagPairs(pgnFile: __file__):
    tagPairs = ""

    while (line := pgnFile.readline()) != "\n":
        tagPairs += line

    return tagPairs


def main():
    # parses at most 1 file (script name is sys.argv[0])
    filePath = sys.argv[1]
    filePathTail = os.path.basename(filePath).split(".", 2)

    fileName = filePathTail[0]
    fileExt = filePathTail[1]

    # warn if file extension is not "pgn"
    if fileExt != "pgn":
        sys.stderr.write(fileName + " does not have the PGN file extension. Proceeding...\n")
    
    try:
        inFile = open(filePath, "r")
    except FileNotFoundError:
        sys.stderr.write("File not found. Exiting...\n")
        sys.exit(1)

    tagPairs = extractTagPairs(inFile)
    tagPairTokens = tokenizeTagPairs(tagPairs)

    inFile.close()


if __name__ == "__main__":
    main()