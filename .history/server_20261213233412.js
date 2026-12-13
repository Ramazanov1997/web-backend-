const http = require('http');
const fs = require('fs');
const path = require('path');
const { url } = require('inspector');
const PORT = 3000;
const routes = {
    '/': 'views/index.html',
    '/about': 'views/about.html',
    '/contact': 'views/contact.html',
    '/404': 'views/404.html',
    '/style.css': 'public/style.css'
};

const server = http.createServer((req, res) => {
    const urlPath = req.url.split('?')[0];
    let filepath = routes[urlPath]
    let status = 200;
    let type ='text/html';
    if (!filepath){
        filepath = 'views/404.html';
        status = 404;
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
    });
});
server.listen(PORT, ()=> {
    console.log(`Server is running on http://localhost:${PORT}`);
});
