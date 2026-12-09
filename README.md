# QuickFix – Service Request Management System

A small web application for submitting and tracking IT service requests. Built with Node.js, Express, SQLite, HTML, CSS and JavaScript.

## Features

- Submit a service request with name, email, category and description.
- View all submitted requests.
- Track request counts by status.
- Update a request to Pending, In Progress or Completed.
- Delete a request.
- SQLite database stored locally in `data/quickfix.db`.
- Health endpoint: `/health`.
- Automated API tests.

## Requirements

- Node.js 20 or newer
- npm

## Run locally

1. Extract the ZIP file.
2. Open the project folder in VS Code.
3. Open the terminal in that folder.
4. Install dependencies:

   ```bash
   npm install
   ```

5. Start the application:

   ```bash
   npm start
   ```

6. Open this address in your browser:

   http://localhost:3000

The database and its table are created automatically the first time the server starts.

## Run tests

```bash
npm test
```

Tests use a temporary in-memory SQLite database, so they do not change your real project database.

## Main project structure

```text
quickfix-service-management/
├── public/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── tests/
│   └── app.test.js
├── data/                 # Created automatically; SQLite database lives here
├── .gitignore
├── Dockerfile
├── package.json
├── package-lock.json     # Created after npm install
├── README.md
├── server.js
└── src-app.js
```

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/requests` | List all requests |
| POST | `/api/requests` | Create a request |
| PATCH | `/api/requests/:id/status` | Update request status |
| DELETE | `/api/requests/:id` | Delete a request |
| GET | `/health` | Check application health |

### Example request body

```json
{
  "fullName": "Alex User",
  "email": "alex@example.com",
  "category": "Computer repair",
  "description": "My computer does not start."
}
```

## Database table

The application creates one table named `requests`:

- `id`: unique request number
- `full_name`: person's name
- `email`: contact email
- `category`: service category
- `description`: problem details
- `status`: Pending, In Progress or Completed
- `created_at`: date and time the request was created

## Important note

This is a compact learning/individual-work project. It does not yet include user login or role-based access control. Add authentication and authorization before using it as a public production admin system.

The Dockerfile is included as a starting point for the later containerization and CI/CD stage.
