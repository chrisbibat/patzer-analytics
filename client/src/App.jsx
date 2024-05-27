import React from "react";
import {BrowserRouter as Router, Routes, Route} from "react-router-dom";

import Elo from "./routes/Elo";


const App = () => {
    return(
        <div>
            <Router>
                <Routes>
                    <Route path="/" element={<Elo/>}/>
                </Routes>
            </Router>
        </div>
    );
};

export default App;