import React, { useContext, useState } from "react";
import gameUploadApi from "../api/GameUploadApi";
import { gameUploadContext } from "../context/GameUploadContext";

function GameUpload(props) {
    const { file, setFile } = useContext(gameUploadContext);
    const [ uploadComplete, setUploadComplete ] = useState(false);

    function handleFile(event) {
        setFile(event.target.files[0]);
    }

    function handleSubmit(event) {
        if(!file) {
            return;
        }

        event.preventDefault();

        const fileForm = new FormData();
        fileForm.append("file", file, file.name);

        try {
            gameUploadApi.post("/", fileForm);
        } catch(err) {
            console.log(err);
        }

        setUploadComplete(true);
    }

    return(
        <div>
            <h1>Upload Games</h1>
            <p>You may upload a PGN file of your games below.</p>
            <form encType = "multipart/form-data" onSubmit = { handleSubmit }>
                <input onChange = { handleFile } type = "file" name = "file"/>
                <br></br>
                <br></br>
                <button type = "submit">Upload</button>                
            </form>
            { uploadComplete && <p>Upload Complete</p> }
        </div>
    );
};

export default GameUpload;
