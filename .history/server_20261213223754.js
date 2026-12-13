const http = require('http');
const fs = require('fs');
const path = require('path');
const PORT = 3000;

const routes = {
    '/': 'index.html',
    '/about': 'about.html',
    '/contact': 'contact.html',
    '/404': '404.html'};

