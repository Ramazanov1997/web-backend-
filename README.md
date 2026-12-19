List of routes:

  Home page 
 /about | About the team and project 
/contact | Contact page with message form 
 /contact | Saves a message to data/messages.json (400 if fields are missing) 
 /search?q=text | Shows the query value (400 if q is missing) 
 /item/:id | Shows the route parameter id 
 any other | 404 page 
Project Structures :
project-root/
├── public/style.css
├── views/index.html, about.html, contact.html, 404.html
├── routes/          route definitions
├── controllers/     handler functions
├── middleware/logger.js
├── data/messages.json
├── app.js
├── package.json
└── README.md

Run instruction :
Open terminal and write
1)npm install
2) npm start
After open http://localhost:3000

Members :
1) Ramazanov Madiyar (views,routes,public,data)

2) Omirkhan Miras(middleware,app.js,controllers)


statement on the use of AI tools: checking code and find our mistake on code