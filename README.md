Pages
Route  Description 
Home page 
/about - About the team and project 
/contact - Contact page with message form (saves to data/messages.json; 400 if fields are  missing) 
/search?q=text - Shows the query value (400 if q is missing) 
/item/:id - Shows the route parameter id 
any other  HTML 404 page 

 Setup
1. Create the database
Open psql as a superuser and run:
CREATE USER dst_user WITH PASSWORD 'choose_a_password';
CREATE DATABASE dst_db OWNER dst_user;
3.Configure the connection string
DATABASE_URL=postgresql://dst_user:choose_a_password@localhost:5432/dst_db
2. Install and run
1) write to console:
npm install
npm start
2)
After: open http://localhost:3000. The tables are created automatically on start
(CREATE TABLE IF NOT EXISTS, the same SQL is stored in db/schema.sql).

## Database structure

Two related tables, connected by a foreign key (one category has many styles):
-**`contact_messages`** - id (PK), name (unique, required), email, message
- **`style_categories`** – id (PK), name (unique, required), description
- **`text_styles`** – id (PK), title (required), font_family (required),
  font_size (integer 1–200), color (#RRGGBB, default #000000),
  category_id (FK → style_categories.id, required)

ER diagram: [docs/er-diagram.png](docs/er-diagram.png)

## API

All API responses are JSON. Errors have the form { "error": "..." }.
Unknown /api/... routes return a JSON 404.


 Method   Route   Description  Success  

 GET | /api/info | Project name, team, version | 200 
 GET | /api/categories | All categories | 200 
 GET | /api/styles | All styles sorted by id, with category_name (JOIN) | 200 
 GET | /api/styles/:id | One style by id | 200
 POST | /api/styles | Create a style (JSON body) | 201 
 PUT | /api/styles/:id | Update a style (JSON body, all required fields) | 200 
 DELETE | /api/styles/:id | Delete a style | 200 
 GET | /api/external | Current weather from an external public API | 200 
Request body for POST and PUT:
{
  "title": "Main heading",
  "font_family": "Georgia",
  "font_size": 32,
  "color": "#1A2B3C",
  "category_id": 1
}
color is optional. title, font_family, font_size and category_id are required.

Status codes

 Code  Meaning 

200  Successful GET, PUT or DELETE 
201  Successful POST 
400  Invalid id ({"error": "Invalid id"}), missing or invalid fields, invalid JSON body 
404  Record not found, or unknown /api/... route 
500  Database or server error
502  External API unavailable 

External API

GET /api/external returns the current temperature, humidity and wind speed for a location.
It uses [Open-Meteo](https://open-meteo.com) first and falls back to
[MET Norway](https://api.met.no) if Open-Meteo is unavailable. Both are free and need no API key.
By default the location is Paris; optional query parameters latitude and longitude
select another one, for example /api/external?latitude=51.17&longitude=71.45.
If both services fail, the endpoint responds with status 502 and logs the reason in the
server console.

Testing with Postman

1. Start the server (npm start).
2. In Postman, choose **Import** and select postman_collection.json.
3. Run the collection. The baseUrl variable defaults to http://localhost:3000.

The collection covers every endpoint, plus error cases: invalid id, missing fields,
invalid colour, out-of-range font size, non-existent category, malformed JSON, not-found
records and unknown API routes. The external API test needs internet access from the machine running the server.



project-root/
├── controllers/   handler functions (pages, contact, search, styles, categories, info, external)
├── routes/        route definitions (pages, contact, search, item, api)
├── middleware/    logger.js, apiErrors.js (JSON 404 and JSON error handling for /api)
├── db/            index.js (connection pool, table setup), schema.sql
├── docs/          er-diagram.png, er-diagram.dot
├── public/        style.css
├── views/         index.html, about.html, contact.html, 404.html
├── data/          messages.json
├── .env.example
├── postman_collection.json
├── app.js
├── package.json
└── README.md

Team
1. **Ramazanov Madiyar** – views, routes, public, data, database design
2. **Omirkhan Miras** – middleware, app.js, API controllers, postman tests

Use of AI tools

We use AI assistants (Claude, by Anthropic)  to check our code and find mistake and little help with creating ReadME














