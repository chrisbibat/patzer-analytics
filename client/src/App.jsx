import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import GameUpload from "./routes/GameUpload";
import { GameUploadContextProvider } from "./context/GameUploadContext";

import Stats from "./routes/Stats";
//import { StatsContextProvider } from "./context/StatsContext";


function App() {
    return(    
        <GameUploadContextProvider>
        {/* <StatsContextProvider> */}
            <div>
                <Router>
                    <Routes>                    
                        <Route exact path = "/game-upload" element = { <GameUpload/> }/>                   
                        <Route exact path = "/stats/:user" element = { <Stats/> }/>             
                    </Routes>
                </Router>
            </div>
        {/* </StatsContextProvider> */}
        </GameUploadContextProvider>
    );
};

export default App;
