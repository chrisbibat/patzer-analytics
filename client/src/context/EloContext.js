import React, {useState, createContext} from "react";

export const EloContext = createContext();

export const EloContextProvider = (props) => {
    const [elo, setElo] = useState("");

    return(
        <EloContext.Provider value ={{elo, setElo}}>
            {props.children}
        </EloContext.Provider>
    );
};