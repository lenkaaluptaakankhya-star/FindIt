# FindIt — Campus Lost and Found Portal

FindIt is a full-stack lost and found portal designed for campus communities. It gives students a shared place to report belongings, browse lost and found posts, and update reports as items are claimed or recovered.

The project addresses a common campus problem: lost-item information is often scattered across chats, notice boards, and word of mouth. FindIt organizes those reports in one web application backed by a REST API and a MongoDB database.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-runtime-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-5-000000?logo=express&logoColor=white)
![MongoDB Atlas](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)

## Live Demo and Repository

- **Live application:** [https://find-it-gamma-ten.vercel.app/](https://find-it-gamma-ten.vercel.app/)
- **GitHub repository:** [lenkaaluptaakankhya-star/FindIt](https://github.com/lenkaaluptaakankhya-star/FindIt)
- **Backend deployment:** [https://findit-cczk.onrender.com](https://findit-cczk.onrender.com)

The frontend is deployed on **Vercel** and the backend is deployed on **Render**.

## Features and Functionality

- **Report lost or found items** with a title, description, item type, category, location, and date.
- **Browse reports** and see dashboard totals for all, lost, and found items.
- **Search by title, description, or location.**
- **Filter by item type** (lost or found) and status (open, claimed, or recovered).
- **Update status:** open lost reports can be marked recovered, and open found reports can be marked claimed.
- **Delete reports** after confirming the action in the browser.
- **Loading and error feedback** while fetching items and submitting changes; API responses are parsed without assuming every response is JSON.
- **Responsive layout:** the CSS includes a small-screen breakpoint that stacks navigation, filters, and dashboard statistics for narrower screens.

## Technologies Used

| Area | Technologies |
|---|---|
| Frontend | React, JavaScript, CSS |
| Frontend tooling | Vite |
| Backend | Node.js, Express.js |
| API | REST |
| Database and ODM | MongoDB Atlas, Mongoose |
| Development utilities | npm, dotenv, CORS |
| Version control | Git, GitHub |
| Hosting | Vercel (frontend), Render (backend) |

## Application Architecture

The React application sends HTTP requests to the Express REST API. The backend uses Mongoose to read and write item documents in MongoDB Atlas.

```mermaid
flowchart LR
    U[User] --> F[React Frontend<br/>Vercel]
    F -->|HTTPS REST requests| A[Express REST API<br/>Render]
    A --> M[Mongoose]
    M --> D[(MongoDB Atlas)]
```

## Project Folder Structure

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
│   ├── .env.example
│   └── package.json
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js and npm
- A MongoDB Atlas cluster and database connection string
- Git

### Clone the repository

```bash
git clone https://github.com/lenkaaluptaakankhya-star/FindIt.git
cd FindIt
```

### Install dependencies

Open two terminals from the project root.

In the first terminal, install the frontend dependencies:

```bash
cd client
npm install
```

In the second terminal, install the backend dependencies:

```bash
cd server
npm install
```

### Configure the backend environment

Create `server/.env` using `server/.env.example` as a guide. Add your own MongoDB Atlas URI locally; never commit the real `.env` file or share its credentials.

```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/<database>?retryWrites=true&w=majority
PORT=5000
```

`MONGODB_URI` is read by `server/config/db.js` and is required for the backend to connect. The server uses `PORT` when set and otherwise listens on port `5000`. The URI above is only a placeholder and is not a real credential.

## Running the Application Locally

Run the backend in one terminal from the `server` directory:

```bash
node server.js
```

The backend loads `server/.env`, connects to MongoDB, and then starts the Express server.

Run the frontend in a second terminal from the `client` directory:

```bash
npm run dev
```

Open the local Vite URL printed in the terminal (by default, `http://localhost:5173`).
The frontend currently uses the deployed Render API URL from its source, so a locally opened frontend still sends requests to the deployed backend. Running the local backend starts a separate local API; switching the frontend to call that local API would require changing its configured URL.

Available frontend scripts from `client/`:

```bash
npm run dev
npm run build
npm run preview
npm run lint
```

The current backend `package.json` does not define a start script or a working test suite. Start it with `node server.js`; its `npm test` command is a placeholder that exits with an error.

## API Documentation

The deployed API base URL is `https://findit-cczk.onrender.com/api/items`. Locally, use `http://localhost:5000/api/items`.

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/items` | Get reports. Optional query parameters: `search`, `type`, `category`, and `status`. Search checks title, description, and location. |
| `POST` | `/api/items` | Create a report. |
| `GET` | `/api/items/:id` | Get a report by its MongoDB ID. |
| `PUT` | `/api/items/:id` | Update report fields, including status. |
| `DELETE` | `/api/items/:id` | Delete a report. |
| `GET` | `/` | Backend welcome/health text response. |
| `GET` | `/api/test` | Simple API route test response. |

Item `type` values are `lost` and `found`. Item statuses are `open`, `claimed`, and `recovered`; new items default to `open`. The model requires a title, description, type, category, location, and date. `imageUrl` is optional.

## Validation, Error Handling, and CORS

The API uses Mongoose schema validation for required item fields and allowed type/status values. Its controller validates type and status filters, limits search to 100 characters and escapes regular-expression special characters, rejects blank or disallowed fields in create/update requests, and returns client errors for invalid IDs and validation issues. Unexpected database errors are logged server-side and returned as generic server errors.

The backend CORS allowlist permits the local frontend origin `http://localhost:5173` and the deployed frontend origin `https://find-it-gamma-ten.vercel.app`. CORS controls browser cross-origin access; it does not provide authentication.

## Screenshots and Demonstration

See the [live application](https://find-it-gamma-ten.vercel.app/). Create a root `screenshots/` directory and add the following real screenshots to replace these image placeholders:

> **Screenshot placeholders:** the following referenced image files are not currently present in the repository. Capture them from the running app and add them at the exact paths shown.

### Home page

![FindIt home page](screenshots/home.png)

### Item search

![FindIt item search](screenshots/search.png)

### Report an item

![FindIt report item form](screenshots/report-item.png)

### Browse items

![FindIt browse items](screenshots/items.png)

## AI Development Experience — Code0

I used Code0 as an AI coding assistant during development to review code, identify possible issues, and help implement targeted improvements. I reviewed and integrated the suggestions into the project rather than relying on Code0 to independently build the entire application.

Examples of development tasks where I used Code0:

1. **Frontend code review:** reviewed React components, application logic, search/filter behavior, report submission, item status updates, and deletion flows.
2. **Frontend improvements:** improved search across title, description, and location; added loading and backend error states; made API response parsing more robust; and improved form labels and user feedback.
3. **Backend code review:** reviewed Express routes, controllers, the Mongoose model, MongoDB connection handling, and server configuration.
4. **Backend validation and error handling:** added request validation, escaped and limited search input, constrained filters and update fields, and distinguished validation/client errors from unexpected server errors.
5. **Deployment and API debugging:** identified and corrected the API constant mismatch, configured frontend requests to use the deployed Render API URL, and updated CORS to allow the Vercel frontend and local development origin.

## Limitations and Future Enhancements

### Current limitations

- The application does not currently include user authentication or authorization, and it does not protect reports with item ownership checks.
- The frontend API URL is set to the deployed Render backend in the current source, rather than selected through a frontend environment variable.
- There is no admin dashboard or email notification system.
- The model has an optional `imageUrl` field, but image upload functionality is not implemented.
- Backend automated tests are not configured.

### Possible future enhancements

- Add secure user authentication, authorization, and item ownership protection.
- Create an admin dashboard for moderation and report management.
- Implement image upload and item photo display.
- Send email notifications when a matching item is reported or its status changes.
- Add more advanced categories and category-focused browsing.
- Add automated backend tests and pagination for larger collections.

## Conclusion

FindIt demonstrates a deployed MERN-stack application that addresses a practical campus need with a React and Vite frontend, an Express REST API, and MongoDB Atlas persistence through Mongoose. The project is deployed on Vercel and Render and provides a foundation for future campus-focused features and access controls.

## Author

**FindIt Project Author** — see the [GitHub repository](https://github.com/lenkaaluptaakankhya-star/FindIt).
