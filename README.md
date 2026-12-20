# Mini Social

Mini Social is a full-stack social posting application built with React, Node.js,
Express, and MongoDB. It supports account creation, login, public posts,
text/image publishing, emoji reactions, likes, comments, and pagination.

This project was developed as part of a Full Stack Development Internship assignment at 3W Business Private Limited.

## Live project links

- Live frontend and API: https://mini-social-sage-ten.vercel.app
- Public GitHub repository: https://github.com/NandaniSonale/mini-social
- MongoDB Atlas dashboard: https://cloud.mongodb.com

The frontend and backend are deployed together on Vercel. The frontend uses
the same-origin `/api` path, so the browser does not need a separate backend URL.

The MongoDB Atlas link opens the Atlas login page. It does not give public
access to database records. Atlas account credentials and the database-user
password are required.

## Deployment architecture

```text
Browser
  -> https://mini-social-sage-ten.vercel.app
  -> React frontend from frontend/dist
  -> /api requests
  -> Vercel serverless function from api/index.mjs
  -> backend/server.js and Express routes
  -> MongoDB Atlas
```

The repository root contains `vercel.json`, which tells Vercel to:

- Install backend and frontend dependencies
- Build the React application
- Publish `frontend/dist`
- Send `/api/*` requests to `api/index.mjs`
- Send React Router paths to `index.html`

The Vercel API entry point imports the existing Express application from
`backend/server.js`. This preserves the existing routes, authentication,
models, validation, and database behavior.

## Features

### Authentication

- Signup with username, email, and password
- Login with email and password
- Password hashing with bcrypt
- JWT authentication for protected actions
- Automatic invalid-session cleanup
- Logout
- Login/signup routes with React Router

### Social feed

- Public feed available without login
- Latest posts displayed first
- Text-only posts
- Image-only posts
- Text-and-image posts
- Emoji picker for post text and comments
- Username and profile initials
- Post date and time
- Pagination with Load More
- Loading and empty-feed states

### Posts, likes, and comments

- Create posts from the logged-in interface
- Image upload preview and remove-image option
- JPG, PNG, WebP, and GIF support
- 1 MB image limit
- Like/unlike posts
- Correct singular/plural like and comment labels
- View usernames of users who liked a post
- Add comments
- Display commenter usernames
- Immediate UI updates after create, like, and comment actions

### User interface

- Simple blue-and-white design
- Responsive mobile and desktop layout
- Reusable React components
- Basic input validation and error messages
- No TailwindCSS or unnecessary third-party UI framework

## Technology

### Frontend

- React 19
- React Router
- Vite
- JavaScript
- Fetch API
- HTML and CSS

### Backend

- Node.js
- Express 5
- Mongoose
- JWT
- bcryptjs
- express-rate-limit
- CORS

### Database

- MongoDB Atlas
- Exactly two application collections:
  - `users`
  - `posts`

## Application screenshots

### Login

![Mini Social login page](docs/screenshots/login.png)

### Signup

![Mini Social signup page](docs/screenshots/signup.png)

### Social feed

![Mini Social public feed](docs/screenshots/social-feed.png)

## Project structure

```text
mini-social-app/
├── backend/
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── User.js
│   │   └── Post.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── postRoutes.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── CreatePost.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── PostCard.jsx
│   │   ├── pages/
│   │   │   ├── Feed.jsx
│   │   │   ├── Login.jsx
│   │   │   └── Signup.jsx
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── api.js
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js
├── api/
│   └── index.mjs
├── .gitignore
├── render.yaml
├── vercel.json
└── README.md
```

## How the application works

### Signup

1. User enters username, email, and password.
2. Backend validates the input.
3. Password is hashed with bcrypt.
4. User is saved in the `users` collection.
5. Backend creates a JWT.
6. Frontend stores the token and user information.
7. User is redirected to the social feed.

### Login

1. User enters email and password.
2. Backend finds the account.
3. bcrypt compares the password with the stored hash.
4. A JWT is generated.
5. Frontend stores the token and redirects to the feed.

### Create post

1. Logged-in user enters text and/or chooses an image.
2. Frontend sends the post to `POST /api/posts`.
3. Backend verifies the JWT.
4. Backend validates text and image data.
5. Post is saved in the `posts` collection.
6. The new post appears immediately in the feed.

### Like/unlike

1. Logged-in user clicks the like button.
2. Backend checks whether the user already liked the post.
3. The backend removes the existing like or adds a new like.
4. The updated post is returned to the frontend.
5. The count and highlight update instantly.

### Comment

1. Logged-in user enters a comment.
2. Backend verifies the JWT and comment text.
3. Comment with username and user ID is added to the post.
4. The updated post is returned.
5. Comment and count appear immediately.

## MongoDB data model

### `users`

```json
{
  "username": "nandani",
  "email": "user@example.com",
  "password": "<bcrypt hash>",
  "createdAt": "2026-12-20T00:00:00.000Z",
  "updatedAt": "2026-12-20T00:00:00.000Z"
}
```

The password is never stored as plain text.

### `posts`

```json
{
  "userId": "<User ObjectId>",
  "username": "nandani",
  "text": "Hello",
  "image": "",
  "likes": [
    {
      "userId": "<User ObjectId>",
      "username": "nandani"
    }
  ],
  "comments": [
    {
      "userId": "<User ObjectId>",
      "username": "nandani",
      "text": "Great post"
    }
  ],
  "createdAt": "2026-12-20T00:00:00.000Z",
  "updatedAt": "2026-12-20T00:00:00.000Z"
}
```

The `likes` and `comments` arrays are embedded inside each post document.
Liked-by usernames and commenter usernames are stored in MongoDB.

## API endpoints

### Authentication

| Method | Endpoint | Authentication | Purpose |
| --- | --- | --- | --- |
| POST | `/api/auth/signup` | No | Create account |
| POST | `/api/auth/login` | No | Login |
| GET | `/api/auth/me` | JWT | Validate current session |

### Posts

| Method | Endpoint | Authentication | Purpose |
| --- | --- | --- | --- |
| GET | `/api/posts?page=1&limit=5` | No | Public feed |
| POST | `/api/posts` | JWT | Create post |
| POST | `/api/posts/:id/like` | JWT | Toggle like/unlike |
| POST | `/api/posts/:id/comment` | JWT | Add comment |
| GET | `/api/health` | No | Backend health check |

## Local setup

### Requirements

- Node.js 20.19 or newer
- npm
- MongoDB Atlas account or local MongoDB

### 1. Install backend dependencies

```powershell
cd backend
npm install
```

### 2. Configure the backend

Copy:

```text
backend/.env.example
```

to:

```text
backend/.env
```

Set:

```env
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-host>/mini_social?retryWrites=true&w=majority
JWT_SECRET=replace-with-a-long-random-secret
PORT=5000
FRONTEND_URL=http://localhost:5173
```

### 3. Start the backend

```powershell
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

Health check:

```text
http://localhost:5000/api/health
```

### 4. Install frontend dependencies

Open a second terminal:

```powershell
cd frontend
npm install
```

### 5. Start the frontend

```powershell
npm run dev
```

Open:

```text
http://localhost:5173
```

For local development, `VITE_API_URL` can remain unset because Vite proxies
`/api` requests to `http://localhost:5000`.

## MongoDB Atlas setup

1. Create a MongoDB Atlas account.
2. Create a project.
3. Create a free M0 cluster.
4. Create a database user.
5. Add your current IP address to Network Access for local development.
   For Render, use the service's outbound IP allowlist when available.
   Use `0.0.0.0/0` only when broad access is required because it permits
   connections from any IP address, subject to database authentication.
6. Open **Database → Connect → Drivers → Node.js**.
7. Copy the `mongodb+srv://` URI.
8. Replace `<password>` with the database-user password.
9. Add `/mini_social` before the query string.
10. Put the URI in `backend/.env`.

Do not commit `.env` or database credentials.

## Environment variables

### Backend

| Variable | Purpose |
| --- | --- |
| `MONGO_URI` | MongoDB Atlas or local MongoDB connection URI |
| `JWT_SECRET` | Long random JWT signing secret |
| `PORT` | Backend port, usually `5000` |
| `FRONTEND_URL` | Allowed frontend URL for CORS |

### Frontend

`VITE_API_URL` is optional. Local development uses Vite proxying, and the
Vercel production deployment uses the same-origin `/api` path. A separate
frontend API URL is only needed when the frontend and backend are hosted on
different domains.

## Render backend deployment

The repository includes `render.yaml`.

Manual setup:

1. Create a Render Web Service.
2. Connect the GitHub repository.
3. Set the root directory to `backend`.
4. Build command:

   ```text
   npm install
   ```

5. Start command:

   ```text
   npm start
   ```

6. Add environment variables:
   - `MONGO_URI`
   - `JWT_SECRET`
   - `FRONTEND_URL`
   - `PORT=5000`

The `NODE_VERSION` value in `render.yaml` is `20.19.0`.

## Vercel deployment

The live deployment uses the repository root, not the `frontend` directory.
The root `vercel.json` configures both the frontend and serverless API.

### 1. Import the repository

1. Open Vercel and choose **Add New → Project**.
2. Import `NandaniSonale/mini-social`.
3. Keep the root directory as the repository root.
4. Do not set a custom root directory to `frontend`.

### 2. Add production environment variables

In Vercel, open **Project → Settings → Environment Variables** and add:

| Variable | Value |
| --- | --- |
| `MONGO_URI` | The complete MongoDB Atlas connection URI |
| `JWT_SECRET` | A long random secret |

Set both variables for **Production**. The values should be stored as secrets.

The MongoDB URI should contain the database name:

```text
mongodb+srv://DATABASE_USER:PASSWORD@CLUSTER_HOST/mini_social?retryWrites=true&w=majority
```

Do not add `<db_password>` or placeholders. URL-encode special characters in
the database password.

### 3. Deploy

Use Vercel's **Deploy** button or run from the repository root:

```powershell
npx vercel --prod
```

The root `vercel.json` performs the build and deployment.

### 4. Verify

Open:

```text
https://mini-social-sage-ten.vercel.app
```

Check the API health endpoint:

```text
https://mini-social-sage-ten.vercel.app/api/health
```

Expected response:

```json
{"status":"ok"}
```

The frontend should load, signup should create a user, and login should return
a JWT and redirect to the feed.

## MongoDB Atlas configuration

The project uses MongoDB Atlas with exactly two application collections:

- `users`
- `posts`

For the Vercel serverless API to connect:

1. Open the Atlas project.
2. Go to **Network Access**.
3. Add `0.0.0.0/0`.
4. Wait until its status becomes **Active**.
5. Confirm the database user has access to the `mini_social` database.

`0.0.0.0/0` allows connections from all IPv4 addresses. It is used because
Vercel serverless functions may use changing outbound IP addresses. The
database username and password are still required.

Do not share:

- The real `MONGO_URI`
- The database password
- Atlas account credentials
- Vercel secret values

The public GitHub repository does not contain the real `.env` file.

## Deployment troubleshooting

### Frontend opens but login shows Server error

This usually means the serverless API cannot connect to MongoDB.

Check:

- `MONGO_URI` exists in Vercel Production
- The URI contains the real database password
- The database name is `/mini_social`
- Atlas Network Access contains `0.0.0.0/0` with status Active
- The database user password is correct

### Health endpoint times out

The API is waiting for MongoDB. Confirm Atlas Network Access and verify the
production `MONGO_URI`.

### Incorrect email or password

This response is expected when the API has connected to MongoDB but the
credentials do not match a registered account. Create an account through
Signup or use valid registered credentials.

### Vercel deployment does not include the latest GitHub changes

Push the changes to `main`, then create a new Vercel production deployment.
The project can also be connected to GitHub so each push triggers deployment.

## Interview explanation

### What I built

I built a complete MERN social application with React, Express, MongoDB,
authentication, image posts, likes, comments, emoji input, and pagination.

### How frontend and backend communicate

The React frontend uses the Fetch API. In local development, Vite proxies
`/api` requests to the Express server. In production, Vercel routes `/api/*`
to the serverless Express entry point.

### How authentication works

The backend hashes passwords with bcrypt. Login creates a signed JWT. The
frontend stores the token and sends it in the Authorization header for
protected actions. The backend verifies the token before creating posts,
liking posts, or adding comments.

### How MongoDB is structured

The application uses exactly two collections:

- `users` stores usernames, emails, and bcrypt password hashes
- `posts` stores text, images, likes, comments, and timestamps

Likes and comments are embedded arrays inside post documents, so the existing
post API can return the complete updated post immediately.

### How deployment works

Vercel builds the React frontend and hosts the Express API as a serverless
function. MongoDB Atlas stores the persistent data. Environment variables
keep database credentials and JWT secrets outside the public GitHub repository.

### What I verified

- Frontend production build
- Vercel frontend HTTP 200 response
- `/api/health` response
- MongoDB connection from the deployed API
- Signup and login behavior
- Protected API routes
- Post creation, likes, comments, and pagination
- Mobile and desktop layout

## Production build

Frontend:

```powershell
cd frontend
npm run build
```

The production files are generated in:

```text
frontend/dist
```

Backend syntax check:

```powershell
cd backend
node --check server.js
node --check routes/authRoutes.js
node --check routes/postRoutes.js
node --check middleware/auth.js
```

## Validation and testing

The application has been checked for:

- Signup and duplicate-email handling
- Login and invalid credentials
- Logout
- Public feed
- Text-only posts
- Image-only posts
- Combined text-and-image posts
- Like/unlike
- Likes count
- Like usernames
- Comments
- Commenter usernames
- Immediate frontend updates
- Pagination API
- Mobile layout
- Invalid input handling
- JWT authentication
- MongoDB Atlas persistence
- Production frontend build
- Backend syntax
