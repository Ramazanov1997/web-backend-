const http = require('http');
const fs = require('fs');
const path = require('path');
const PORT = 3000;
let status = 200;
const routes = {
    '/': 'index.html',
    '/about': 'about.html',
    '/contact': 'contact.html',
    '/404': '404.html',
    '/style.css': 'public/style.css'
};

const server = http.createServer((req, res) => {
    let filepath = routes[req.url];
    let type ='text/html';
    if (!filepath){
        filepath = 'views/404.html';
        status = 400;
    }
    if (filepath.endsWith('.css')){
        type = 'text/css';
    }
    fs.readFile(path.join(__dirname, filepath), function (err, data){
        if(err){
            res.writeHead(500,{'Content-Type': 'text/plain'});
            res.end('500')
            return;
        }
        res.writeHead(status, {'Content-Type': type});
        res.end(data)
    }
    console.log(req.method + '' + req.url);
    if (req.url === '/'){}
    else if (req.url === '/about'){}
    else if (req.url === '/contact'){}
    else {
    }
});
server.listen(PORT, ()=> 
    console.log(`Server is running on http://localhost:${PORT}`));
