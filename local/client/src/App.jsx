import React from "react";
import {BrowserRouter as Router, Routes, Route} from "react-router-dom";

import Overview from "./routes/Overview";
import {DataContextProvider} from "./context/DataContext";


const App = () => {
    return(
        <DataContextProvider>
            <div>
                <Router>
                    <Routes>
                        <Route path="/" element={<Overview/>}/>
                    </Routes>
                </Router>
            </div>
        </DataContextProvider>
    );
};

export default App;