import connectDb from "./db/db.js"
import express from "express"
import dotenv from "dotenv"
dotenv.config()
const app = express()

const port = process.env.PORT || 8000


app.listen(port , ()=>{
    connectDb()
    console.log("Server running at " + port);
})
