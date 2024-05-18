import React, {useContext, useEffect} from "react";
import DataFetcher from "../api/DataFetcher";
import { DataContext } from "../context/DataContext";


const Overview = (props) => {
    const {data, setData} = useContext(DataContext)
    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await DataFetcher.get("/games");
                setData(res.data.data.games);
            } catch(err) {}
        };
        
        fetchData();
    }, []);

    return(
        <div>
            <h1>Overview</h1>
        </div>
    );
};

export default Overview;