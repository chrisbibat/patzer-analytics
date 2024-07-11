import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import PgnUpload from "./routes/PgnUpload";
import { PgnUploadContextProvider } from "./context/PgnUploadContext";


function App() {
    return(
        <PgnUploadContextProvider>
            <div>
                <Router>
                    <Routes>
                        <Route path="/" element = { <PgnUpload/> }/>
                    </Routes>
                </Router>
            </div>
        </PgnUploadContextProvider>
    );
};

export default App;
