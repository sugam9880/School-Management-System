// connecting the db here by calling the function here.
import dotenv from "dotenv";
dotenv.config({
  path: "./.env",
});

import connectDBFunction from './DB/index.js'
import { server } from "./server.js";


connectDBFunction().then( ()=>{
    server.on("Error", (error)=>{
        console.log("Error", error)
    });

    server.listen(process.env.PORT || 5000, ()=>{
        console.log(`server is running at ${process.env.PORT}`);
    })

}).catch( (error)=> console.log("DataBase Connection Failed", error));
