# User Registration & Management System

A full-stack web application for registering users and managing their profile information through a responsive dashboard. The frontend is built with React and Vite, while the backend uses Node.js, Express, and MongoDB (Mongoose).

## Features

- Responsive dashboard with navigation and user-management screens.
- New-user registration with field validation.
- User profile picture upload and preview (JPEG, JPG, PNG, WebP; maximum 2 MB).
- User listing with search and status filtering.
- View and edit user details.
- Activate/deactivate users.
- Delete users.
- Password hashing with `bcryptjs`.
- Backend request validation with `express-validator`.
- Uploaded profile images served from the backend `/uploads` path.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite, JavaScript, React Router |
| UI and styling | Tailwind CSS, Lucide React |
| Forms and validation | React Hook Form, Yup, `@hookform/resolvers` |
| HTTP client | Axios |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Backend validation | Express Validator |
| Password hashing | bcryptjs |
| File upload | Multer |

## Project Structure

```text
User_management_system/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── userController.js
│   ├── middleware/
│   │   ├── errorMiddleware.js
│   │   └── validateUser.js
│   ├── models/
│   │   └── User.js
│   ├── routes/
│   │   └── userRoutes.js
│   ├── utils/
│   │   └── upload.js
│   ├── uploads/                 # Uploaded profile images
│   ├── server.js
│   └── package.json
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   ├── layouts/
│   ├── pages/
│   ├── services/
│   │   └── api.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.cjs
└── README.md
```

## Prerequisites

Install the following before running the project:

- Node.js and npm
- A MongoDB Atlas cluster and connection string
- Git

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/chaitu0-12/User_management_system.git
cd User_management_system
```

### 2. Configure the backend

```bash
cd backend
npm install
```

Create `backend/.env` from `backend/.env.example` and set your Atlas connection string:

```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/user_management?retryWrites=true&w=majority
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Replace the placeholders with the connection details from Atlas. Ensure the Atlas database user has access to `user_management`, and allow your development IP address under **Network Access**. Never commit `.env` or expose database credentials.

Start the backend:

```bash
npm run dev
```

The API server runs at:

```text
http://localhost:5000
```

The backend connects to MongoDB before it starts accepting requests.

### Deploy to Render

1. In MongoDB Atlas, create a dedicated database user with access only to the application database, configure **Network Access** for Render, and copy the cluster connection string. If your Render plan has no fixed outbound IPs, allowing `0.0.0.0/0` may be necessary; it allows connections from any IP, so use a strong password and least-privilege database user. Do not commit the URI.
2. In Render, create a **Web Service** for this repository with **Root Directory** `backend`, **Build Command** `npm install`, and **Start Command** `npm start`.
3. Add these backend environment variables in Render:

   | Key | Value |
   |---|---|
   | `MONGODB_URI` | Your Atlas connection string, with a database name such as `user_management` |
   | `NODE_ENV` | `production` |
   | `CLIENT_URL` | `https://usermanagementsystemn.netlify.app` |

   Render provides `PORT`; do not set it unless required.
4. If deploying the frontend as a Render **Static Site**, use the repository root, build command `npm install && npm run build`, and publish directory `dist`. Set `VITE_API_URL` to the backend service URL (for example, `https://your-api.onrender.com`). Add a rewrite from `/*` to `/index.html` with status `200` for client-side routes.
5. If the frontend is hosted on Netlify, the production build sends API and upload requests through the `/api/*` and `/uploads/*` proxies in `netlify.toml` / `public/_redirects`, avoiding browser CORS. Point those proxies at the live Render backend (`https://user-management-system-os8w.onrender.com`), then redeploy the site after changing it.

The backend uses `MONGODB_URI` in both local and Render deployments. Keep the Atlas URI in Render's environment settings, not in source code or a committed environment file.

### 3. Configure the frontend

Open a second terminal at the repository root:

```bash
cd User_management_system
npm install
```

Create a `.env` file in the repository root:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`).

### 4. Production build

From the repository root:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## API Documentation

**Base URL:** `http://localhost:5000`

All user routes are mounted under `/api/users`. The current demo routes are public and do not require authentication.

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/users` | Register a user |
| `GET` | `/api/users` | Retrieve users; supports search and status filters |
| `GET` | `/api/users/:id` | Retrieve one user |
| `PUT` | `/api/users/:id` | Update user details |
| `PATCH` | `/api/users/:id/status` | Toggle Active/Inactive status |
| `DELETE` | `/api/users/:id` | Delete a user |

### 1. Register a user

`POST /api/users`

Send the request as `multipart/form-data` because the endpoint accepts an optional profile picture.

| Field | Required | Description |
|---|---|---|
| `fullName` | Yes | User's full name |
| `email` | Yes | Valid email; must be unique |
| `password` | Yes | Minimum 8 characters, with uppercase, lowercase, number, and special character |
| `mobile` | Yes | 7–15 digits, optionally beginning with `+` |
| `age` | Yes | Integer from 13 to 120 |
| `dob` | Yes | Date in ISO 8601 format, e.g. `2005-02-13` |
| `gender` | Yes | `Male`, `Female`, or `Other` |
| `country` | Yes | Country |
| `state` | Yes | State or province |
| `hobbies` | Yes | At least one hobby; send a string or array |
| `termsAccepted` | Yes | Must be `true` |
| `address` | No | Address |
| `profilePicture` | No | Image file; JPEG, JPG, PNG, or WebP; maximum 2 MB |

**Important:** At least one hobby is required by the backend, even if the form visually groups hobbies under an optional-looking section. The terms checkbox must also be accepted. The date must be sent in ISO 8601 format, not a display-formatted value such as `13-02-2005`.

Example request using cURL:

```bash
curl -X POST http://localhost:5000/api/users \
  -F "fullName=Chaitanya" \
  -F "email=chaitanya@example.com" \
  -F "password=Example@123" \
  -F "mobile=+919000000000" \
  -F "age=21" \
  -F "dob=2005-02-13" \
  -F "gender=Male" \
  -F "country=India" \
  -F "state=Andhra Pradesh" \
  -F "hobbies=Reading" \
  -F "termsAccepted=true" \
  -F "address=Vijayawada" \
  -F "profilePicture=@./profile.jpg"
```

The profile picture line is optional. Use a real local image path if testing the upload.

Successful registration returns **201 Created** and the created user object without the password.

### 2. Get all users

`GET /api/users`

Optional query parameters:

| Parameter | Description |
|---|---|
| `search` | Searches full name and email |
| `status` | Filter by `Active` or `Inactive`; `All` returns both |

Examples:

```http
GET /api/users
GET /api/users?search=chaitanya
GET /api/users?status=Active
GET /api/users?search=chaitanya&status=Active
```

### 3. Get a user by ID

`GET /api/users/:id`

Returns the matching user without the password. Returns `404` if the user does not exist.

### 4. Update a user

`PUT /api/users/:id`

Send `multipart/form-data`. The update route accepts profile fields and an optional replacement `profilePicture`. The controller allows updates to `fullName`, `mobile`, `age`, `dob`, `gender`, `country`, `state`, `hobbies`, `address`, and `termsAccepted`. Email and password are not updated by this endpoint.

### 5. Toggle user status

`PATCH /api/users/:id/status`

Toggles the user's status between `Active` and `Inactive`. No request body is required.

### 6. Delete a user

`DELETE /api/users/:id`

Deletes the user record and attempts to remove the associated uploaded profile image.

### Common response codes

| Status | Meaning |
|---|---|
| `200` | Request successful |
| `201` | User created |
| `400` | Validation error, duplicate email, or invalid ID |
| `404` | User not found or route not found |
| `413` | Uploaded file exceeds the configured size limit |
| `500` | Unexpected server error |

Validation failures return a JSON response with a `message` and, where available, an `errors` array. A duplicate email returns a `400` response.

## Complete Application Workflow Demonstration

Use the following sequence to demonstrate the application from beginning to end. Capture screenshots or a short screen recording at each major stage for your project submission.

1. **Start the application:** Start MongoDB, run the backend on port `5000`, and run the Vite frontend.
2. **Open the dashboard:** Navigate to the frontend URL and show the dashboard and navigation.
3. **Register a user:** Open the registration page and enter the required personal, contact, identity, and hobby details.
4. **Show validation:** Try submitting with a required field missing or an invalid value. Show the validation message, then correct the input.
5. **Upload a profile picture:** Select a supported image under 2 MB and show its preview.
6. **Submit registration:** Accept the Terms & Conditions and Privacy Policy, submit the form, and show the successful result.
7. **View registered users:** Open the user-management page and show the newly registered record.
8. **Search and filter:** Search by name or email and filter users by Active or Inactive status.
9. **View user details:** Open a user's record and show the stored profile information.
10. **Edit user details:** Update editable information, optionally replace the profile picture, and save the changes.
11. **Change account status:** Toggle the user between Active and Inactive and show the updated status.
12. **Delete a user:** Delete a test record and show that it no longer appears in the list.

**Suggested demonstration recording:** Show the dashboard first, then registration (including validation and image preview), the created user in the management table, search/filter, edit, status toggle, and delete. Use test data rather than personal information.

## Validation and Implementation Notes

- The backend requires at least one hobby and `termsAccepted=true`.
- Passwords are hashed with bcrypt before being saved. API responses omit the password.
- Email addresses are normalized to lowercase and checked for duplicates.
- Profile image uploads are limited to JPEG, JPG, PNG, and WebP, with a 2 MB maximum.
- User routes currently have no authentication or authorization middleware. Do not expose this demo API publicly with real user data until access control and production security protections are implemented.
- Keep environment variables and database credentials out of Git.

## Troubleshooting

### Backend returns `400 Validation error`

Check the JSON response body in browser Developer Tools → Network → `POST /api/users` → Response. Confirm that all required fields are present, at least one hobby is selected, terms are accepted, the password meets the complexity rules, and `dob` is sent as an ISO 8601 date.

### Frontend cannot connect to the API

- Confirm the backend is running on port `5000`.
- Confirm the root `.env` contains `VITE_API_URL=http://localhost:5000`.
- Restart the Vite server after changing `.env`.
- Confirm `CLIENT_URL` in `backend/.env` matches the frontend origin.

### MongoDB connection fails

- Confirm `MONGODB_URI` is set correctly in `backend/.env` locally or in the Render backend service environment.
- Confirm the Atlas database user and password are correct, and Atlas **Network Access** permits the connecting host.
- Check the backend terminal for the connection error.

### Port already in use

Stop the existing process using the port or configure a different available port. If changing the backend port, update `VITE_API_URL` accordingly.

## Author

**Chaitanya Vadapalli**

GitHub: [chaitu0-12](https://github.com/chaitu0-12)
Repository: [User_management_system](https://github.com/chaitu0-12/User_management_system)
