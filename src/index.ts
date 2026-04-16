
import * as http from "http";
import { open } from 'node:fs/promises';

// Constants used in the program
const PORT: number = 8080;
const SUCCESS: number = 200;
const ERROR: number = 400;

/**
 * Function that pipes a file into a given response object
 * @param filePath 
 * @param response 
 * @param statusCode 
 */
const serveHTML = async(filePath: string, response: http.ServerResponse, statusCode: number) =>{
    // Creating a readable file stream
    const fd = await open(filePath);
    const fileStream = fd.createReadStream();
    // Piping file stream into response
    response.statusCode = statusCode;
    response.setHeader("Content-Type", "text/html");
    fileStream.pipe(response);
    // Closing file upon full transfer
    fileStream.on("end", async() => {fd?.close()});
}

/**
 * HTTP server that takes requests for HTML pages and serves them accordingly
 */
const server = http.createServer(async (request:http.IncomingMessage, response:http.ServerResponse) => {
    // Unpacking Incoming message and opening needed file
    const {url, method} = request;
    if(!url) return;
    // Mapping url to filepath
    const routes: Record<string, string> = {
        "/": "src/index.html",
        "/about.html": "src/about.html",
        "/contact-me.html": "src/contact-me.html"
    }
    const errorPath = "src/404.html";
    const filePath = routes[url];
    try{
        if(filePath && method === "GET"){ // Routing Request
            await serveHTML(filePath, response, SUCCESS);
        }
        else{
            await serveHTML(errorPath, response, ERROR);
        }

    }
    catch(err: unknown){
        if(err instanceof Error){
            console.error(err.stack);
            response.statusCode = 500;
            response.end("Internal server error");
        }
    }
});

/**
 * 
 */
server.listen(PORT, () => {
    console.log("Listening on port 8080");
});