import React, { useState, createContext } from "react";

export const gameUploadContext = createContext();

export function GameUploadContextProvider(props) {
    const [ file, setFile ] = useState({});

    return(
        <gameUploadContext.Provider value = {{ file, setFile }}>
            { props.children }
        </gameUploadContext.Provider>
    );
};
