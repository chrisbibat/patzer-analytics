import React, { useState, createContext } from "react";

export const StatsContext = createContext();

export function StatsContextProvider(props) {
    const [ stats, setStats ] = useState({});

    return(
        <StatsContext.Provider value = {{ stats, setStats }}>
            { props.children }
        </StatsContext.Provider>
    );
};
