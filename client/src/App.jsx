import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import PgnUpload from "./routes/PgnUpload";
import { PgnUploadContextProvider } from "./context/PgnUploadContext";

import Stats from "./routes/Stats";
import { StatsContextProvider } from "./context/StatsContext";


function App() {
    return(    
        <PgnUploadContextProvider>
        <StatsContextProvider>
            <div>
                <Router>
                    <Routes>                    
                        <Route exact path = "/pgn-upload" element = { <PgnUpload/> }/>                   
                        <Route exact path = "/stats/:user" element = { <Stats/> }/>             
                    </Routes>
                </Router>
            </div>
        </StatsContextProvider>
        </PgnUploadContextProvider>
    );
};

export default App;
