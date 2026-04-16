
import * as http from "http";
import { open } from 'node:fs/promises';

const PORT: number = 8080;
const serveHTML = async(filePath: string, response: http.ServerResponse, statusCode: number) =>{
    const fd = await open(filePath);
    const fileStream = fd.createReadStream();
    // Prepare response
    response.statusCode = statusCode;
    response.setHeader("Content-Type", "text/html");
    fileStream.pipe(response);
    // Close file once response complete and sent
    fileStream.on("finish", async() => {fd?.close()});
}
const server = http.createServer(async (request:http.IncomingMessage, response:http.ServerResponse) => {

    // Unpacking Incoming message and opening needed file
    const {url, method} = request;
    if(!url) return;
    const routes: Record<string, string> = {
        "/": "src/index.html",
        "/about.html": "src/about.html",
        "/contact-me.html": "src/contact-me.html"
    }
    const errorPath = "src/404.html";
    try{
        const filePath = routes[url];
        console.log(url, filePath);
        if(filePath && method === "GET"){
            await serveHTML(filePath, response, 200);
        }
        else{
            await serveHTML(errorPath, response, 404);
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


server.listen(PORT, () => {
    console.log("Listening on port 8080");
});