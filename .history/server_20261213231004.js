const http = require('http');
const fs = require('fs');
const path = require('path');
const PORT = 3000;

const routes = {
    '/': 'index.html',
    '/about': 'about.html',
    '/contact': 'contact.html',
    '/404': '404.html'};

const server = http.createServer((req, res) => {
    console.log(req.method + '' + req.url);
    if (req.url === '/'){}
    else if (req.url === '/about'){}
    else if (req.url === '/contact'){}
    else {
    }
});
server.listen(PORT, ()=> 
    console.log(`Server is running on http://localhost:${PORT}`));
