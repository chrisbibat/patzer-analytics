const fs = require("fs");
const path = require("path");
const readln = require("readline");

const pgnSplit = async(dirPath, filename) => {
    const fileInStream = readln.createInterface({
        input: fs.createReadStream(dirPath + filename),
        crlfDelay: Infinity
    });

    const dstDirPath = dirPath + path.basename(filename, path.extname(filename));
    await fs.promises.mkdir(dstDirPath);
    
    var buf = "";
    var fileId = 0;
    var sectionsParsed = 0;
    for await(const line of fileInStream) {
        if(buf == "") {
            if(line == "") {
                continue;
            } else {
                buf += line + "\n";
            }           
        } else {
            if(line == "") {
                sectionsParsed += 1;
                buf += "\n"
                if(sectionsParsed == 2) {
                    const fileOutStream = fs.createWriteStream(
                        dirPath + dstDirPath + "/" +
                        dstDirPath + "_" + fileId.toString() + path.extname(filename)
                    );
                    fileOutStream.write(buf);
                    fileOutStream.end();

                    buf = "";
                    fileId += 1;
                    sectionsParsed = 0;
                }
            } else {
                buf += line + "\n";
            }
        }
    }
};

module.exports = {
    pgnSplit
};
