# FindIt — Campus Lost and Found Portal

FindIt is a campus lost and found portal for reporting belongings and browsing reports. It pairs a React interface with an Express API and stores item records in MongoDB through Mongoose.

## Project objectives

- Give students one place to report lost or found belongings.
- Make current reports easier to browse and search.
- Let users update an item's status or remove a report.

## Features

- Submit reports for lost or found items with a title, description, category, location, and date.
- Browse reported items and see dashboard counts.
- Search reports by title and location. **Description search is not currently implemented in the frontend.**
- Filter reports by lost/found type and open/claimed/recovered status.
- Mark an open lost item as recovered or an open found item as claimed.
- Delete a report after confirming in the browser.
- Show loading, backend error, and in-page operation feedback in the frontend.

## Technology

- React 19 and Vite 8
- Node.js with Express 5
- MongoDB Atlas through Mongoose 9
- `cors` for cross-origin browser requests and `dotenv` for local environment configuration

## Project structure

```text
FindIt/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── itemController.js
│   ├── models/
│   │   └── Item.js
│   ├── routes/
│   │   └── itemRoutes.js
│   ├── package.json
│   └── server.js
└── README.md
```

## Requirements

- Node.js and npm installed.
- A MongoDB Atlas cluster and database connection string.

## Setup

1. Clone the repository and open a terminal in the project root.
2. Install frontend dependencies:

   ```bash
   cd client
   npm install
   ```

3. In a second terminal, install backend dependencies:

   ```bash
   cd server
   npm install
   ```

4. Create `server/.env` by copying `server/.env.example`. Replace the placeholder `MONGODB_URI` with your own MongoDB Atlas connection string. Do not commit `.env` or share its contents.

## Environment variables

The backend loads environment variables from `server/.env` using `dotenv`.

| Variable | Required | Description |
|---|---|---|
| `MONGODB_URI` | Yes | MongoDB connection string for the database. Keep real credentials private. |
| `PORT` | No | Backend port; defaults to `5000`. |

The included `.env.example` contains placeholders only, not working credentials.

## Run locally

Start the backend from the `server` directory:

```bash
node server.js
```

The server connects to MongoDB before listening. It uses port `5000` unless `PORT` is set.

Start the frontend in another terminal from the `client` directory:

```bash
npm run dev
```

Vite prints the local frontend URL in the terminal (normally `http://localhost:5173`). The frontend currently sends API requests to `http://localhost:5000/api/items`.

Other available frontend scripts, run from `client`, are:

```bash
npm run build
npm run preview
npm run lint
```

The backend `package.json` does not currently define a working start or test script; use `node server.js` to start it. Its `test` script is only a placeholder that exits with an error.

## API

Base URL: `http://localhost:5000/api/items`

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/items` | List reports. Optional query parameters: `search`, `type`, `category`, and `status`. |
| `POST` | `/api/items` | Create a report. |
| `GET` | `/api/items/:id` | Retrieve one report by its MongoDB ID. |
| `PUT` | `/api/items/:id` | Update a report, including its status. |
| `DELETE` | `/api/items/:id` | Delete a report. |

The API also has `GET /` and `GET /api/test` informational routes.

The item model requires `title`, `description`, `type`, `category`, `location`, and `date`. `type` accepts `lost` or `found`; `status` accepts `open`, `claimed`, or `recovered` and defaults to `open`. `imageUrl` is optional.

## Validation, errors, and CORS

Mongoose checks required fields, item type/status enums, and date values. The `title` field is trimmed by the model; the other required text fields are not currently trimmed. Search looks for text in title, description, and location on the API, but the frontend currently searches title and location only. Search input is currently used as a regular expression without a length limit or escaping, and query filters are not validated against their allowed values.

The API returns JSON responses for its normal controller results. Create and update validation errors return HTTP `400`; missing records return HTTP `404`; list failures return HTTP `500`. Invalid IDs in single-item GET and DELETE currently return HTTP `400`. Some error messages include underlying error details.

The server currently uses `cors()` with its default permissive origin behavior. CORS controls which browser origins can read responses; it does not authenticate callers or secure the API from direct requests. These validation and CORS behaviors describe the current code, not recommended hardening.

## Limitations

- There is no authentication or authorization, and no item ownership protection. Anyone who can reach the API can create, update, or delete reports.
- The frontend API address is fixed to localhost, so deployment requires configuration changes.
- Frontend search does not include descriptions, despite the API's search query supporting that field.
- Backend automated tests are not configured.
- The backend currently has permissive CORS and limited input validation; do not treat it as production-secure.

## Possible future enhancements

- Add authentication, authorization, and item ownership checks.
- Add automated API tests for validation, search, errors, and item operations.
- Align frontend search with API search and add category search/filtering.
- Configure the API URL and allowed CORS origins through environment settings for deployment.
- Improve validation consistency and return safe, structured error messages.
- Add image upload support and pagination for larger report lists.
