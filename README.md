# DST (Design Style Text)

A website where you can edit text to suit your own taste and style. Text styles
(font family, size, colour) are stored in a PostgreSQL database and managed through a
JSON REST API.

## Pages

| Route | Description |
|-------|-------------|
| `/` | Home page |
| `/about` | About the team and project |
| `/contact` | Contact page with message form (saves to `data/messages.json`; 400 if fields are missing) |
| `/search?q=text` | Shows the query value (400 if `q` is missing) |
| `/item/:id` | Shows the route parameter `id` |
| any other | HTML 404 page |

## Setup

### 1. Requirements
- Node.js 18 or newer (tested with Node 22)
- PostgreSQL 13 or newer

### 2. Create the database
Open `psql` as a superuser and run:

```sql
CREATE USER dst_user WITH PASSWORD 'choose_a_password';
CREATE DATABASE dst_db OWNER dst_user;
```

### 3. Configure the connection string
Copy `.env.example` to `.env` and replace the placeholder values:

```
DATABASE_URL=postgresql://dst_user:choose_a_password@localhost:5432/dst_db
```

`.env` is listed in `.gitignore` and must not be committed.

### 4. Install and run
```
npm install
npm start
```

Open http://localhost:3000. The tables are created automatically on start
(`CREATE TABLE IF NOT EXISTS`, the same SQL is stored in `db/schema.sql`).

## Database structure

Two related tables, connected by a foreign key (one category has many styles), plus a contact table:

- **`style_categories`** – `id` (PK), `name` (unique, required), `description`
- **`text_styles`** – `id` (PK), `title` (required), `font_family` (required),
  `font_size` (integer 1–200), `color` (`#RRGGBB`, default `#000000`),
  `category_id` (FK → `style_categories.id`, required)

- **`contact_messages`** – `id` (PK), `name` (required, max 100), `email` (required, max 255),
  `message` (required), `created_at` (timestamp). Stores messages from the contact form. It is
  independent of the two tables above.

Contact form messages are saved to both `contact_messages` (database) and `data/messages.json`.
The database insert happens first: if it fails, nothing is saved and the user sees an error.

ER diagram: [`docs/er-diagram.png`](docs/er-diagram.png) (source: `docs/er-diagram.dot`).

## API

All API responses are JSON. Errors have the form `{ "error": "..." }`.
Unknown `/api/...` routes return a JSON 404.

| Method | Route | Description | Success |
|--------|-------|-------------|---------|
| GET | `/api/info` | Project name, team, version | 200 |
| GET | `/api/categories` | All categories | 200 |
| GET | `/api/styles` | All styles sorted by id, with `category_name` (JOIN) | 200 |
| GET | `/api/styles/:id` | One style by id | 200 |
| POST | `/api/styles` | Create a style (JSON body) | 201 |
| PUT | `/api/styles/:id` | Update a style (JSON body, all required fields) | 200 |
| DELETE | `/api/styles/:id` | Delete a style | 200 |
| GET | `/api/external` | Current weather from an external public API | 200 |

Request body for POST and PUT:

```json
{
  "title": "Main heading",
  "font_family": "Georgia",
  "font_size": 32,
  "color": "#1A2B3C",
  "category_id": 1
}
```

`color` is optional. `title`, `font_family`, `font_size` and `category_id` are required.

### Status codes

| Code | Meaning |
|------|---------|
| 200 | Successful GET, PUT or DELETE |
| 201 | Successful POST |
| 400 | Invalid id (`{"error": "Invalid id"}`), missing or invalid fields, invalid JSON body |
| 404 | Record not found, or unknown `/api/...` route |
| 500 | Database or server error |
| 502 | External API unavailable |

### External API

`GET /api/external` returns the current temperature, humidity and wind speed for a location.
It uses [Open-Meteo](https://open-meteo.com) first and falls back to
[MET Norway](https://api.met.no) if Open-Meteo is unavailable. Both are free and need no API key.
By default the location is Paris; optional query parameters `latitude` and `longitude`
select another one, for example `/api/external?latitude=51.17&longitude=71.45`.
If both services fail, the endpoint responds with status 502 and logs the reason in the
server console.

## Testing with Postman

1. Start the server (`npm start`).
2. In Postman, choose **Import** and select `postman_collection.json`.
3. Run the collection. The `baseUrl` variable defaults to `http://localhost:3000`.

The collection covers every endpoint, plus error cases: invalid id, missing fields,
invalid colour, out-of-range font size, non-existent category, malformed JSON, not-found
records and unknown API routes. The external API test needs internet access from the machine running the server.

## Project structure

```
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
```

## Team

1. **Ramazanov Madiyar** – views, routes, public, data
2. **Omirkhan Miras** – middleware, app.js, controllers

Assignment 3 contributions: TODO – the team should fill in who did the database design,
the API controllers, the external API integration, the Postman tests and the defense
preparation.

## Use of AI tools

AI assistants (Claude, by Anthropic) were used to help write the database layer
(`db/`), the API controllers, the error-handling middleware, the Postman collection and
this README. In the earlier assignment, AI was used to review the code and find mistakes.
All code was run and tested locally against PostgreSQL and Postman, and every team member
should be able to explain the code they submit.
