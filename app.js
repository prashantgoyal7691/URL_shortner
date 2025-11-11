import { readFile,writeFile } from 'fs/promises';
import { createServer } from 'http';
import {fileURLToPath} from 'url';
import crypto from 'crypto';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

 
const DATA_FILE = path.join(__dirname,"data","links.json");
const PORT = process.env.PORT || 3004;

const serverFile = async(res,filePath,ContentType) => {
    try{
        const data = await readFile(filePath);
        res.writeHead(200,{'Content-type':ContentType});
        res.end(data);
    }catch{
        res.writeHead(404,{'Content-type' : 'text/plain'});
        res.end("404 page not found");
    }
}

const loadLinks = async()=> {
    try{
        const data = await readFile(DATA_FILE,"utf-8");
        return JSON.parse(data);
    }
    catch( error ){
        if(error.code === 'ENOENT'){
            await writeFile(DATA_FILE,JSON.stringify({}));
            return {};
        }
        throw(error);
    }
}

const saveLinks = async(links) => { 
    await writeFile(DATA_FILE,JSON.stringify(links));
}

const server = createServer(async(req,res) => {
    if(req.method == "GET"){ 
        if(req.url == "/"){
            const filePath = path.join(__dirname,'public','index.html');
            return serverFile(res,filePath,'text/html');
        }
    
        else if(req.url == "/style.css"){
            const filePath = path.join(__dirname,'public','style.css');
            return serverFile(res,filePath,'text/css');
        }
        else if (req.url === "/script.js") {
            const filePath = path.join(__dirname, 'public', 'script.js');
            return serverFile(res, filePath, 'text/javascript');
        }
        else if(req.url === "/links"){
            const links = await loadLinks();
            res.writeHead(200,{'Content-type' : 'application/json'});
            return res.end(JSON.stringify(links));
        }
        else if(req.url === "/favicon.ico"){
            res.writeHead(204); // No content
            return res.end();
        }
        else {
            const links = await loadLinks();
            const shortcode = req.url.slice(1);
            console.log("link red. : ",req.url);
            if(links[shortcode]){
                res.writeHead(302,{location:links[shortcode]});
                return res.end();
            }
            res.writeHead(404, { 'Content-Type': 'text/plain' });
            return  res.end("404 page not found");
        }
    }

    if(req.method == 'POST' && req.url == '/shorten'){

        const links = await loadLinks() 

        let body = "";
        req.on('data',(chunk) => {
            body+=chunk;
        })
        req.on('end',async()=>{
            console.log(body);
            const {url,shortCode} = JSON.parse(body);
            if(!url || url.trim() === ""){
                res.writeHead(404,{"Content-type":"text/plain"});
                return res.end("URL is required");
            }
            const finalShortCode = shortCode || crypto.randomBytes(4).toString("hex");

            if(links[finalShortCode]){
                res.writeHead(404,{"Content-type":"text/plain"});
                return res.end("shortCode is already exist ,please use another");
            }

            links[finalShortCode] = url;
            await saveLinks(links); 

            res.writeHead(200,{'Content-Type': 'application/json'});
            res.end(JSON.stringify({success : true,shortCode : finalShortCode}));
        })
    }
});

server.listen(PORT, '0.0.0.0',()=>{
    console.log(`server is listening at http://localhost:${PORT}`);
})
