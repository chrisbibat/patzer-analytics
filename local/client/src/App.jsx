import React from "react";
import {BrowserRouter as Router, Routes, Route} from "react-router-dom";

import Overview from "./routes/Overview";


const App = () => {
    return(
        <div>
            <Router>
                <Routes>
                    <Route path="/" element={<Overview/>}/>
                </Routes>
            </Router>
        </div>
    );
};

export default App;