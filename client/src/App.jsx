import React from "react";
import {BrowserRouter as Router, Routes, Route} from "react-router-dom";

import Elo from "./routes/Elo";
import { EloContextProvider } from "./context/EloContext";


const App = () => {
    return(
        <EloContextProvider>
            <div>
                <Router>
                    <Routes>
                        <Route path="/" element={<Elo/>}/>
                    </Routes>
                </Router>
            </div>
        </EloContextProvider>
    );
};

export default App;