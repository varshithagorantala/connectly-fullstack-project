# Connectly — Mini Social Post Application

A full-stack social posting application built for the 3W Full Stack Internship Assignment.

## Features
- Email/password signup and login (JWT + bcrypt password hashing)
- Public, paginated social feed
- Create text posts, image posts, or both
- Like/unlike posts
- Add comments and display commenter usernames
- Display usernames of users who liked each post
- Responsive React UI
- MongoDB uses exactly **two collections**: `users` and `posts`
- Image uploads through Cloudinary (recommended for deployment)

## Tech stack
- Frontend: React + Vite + React Router + Axios
- Backend: Node.js + Express + Mongoose
- Database: MongoDB Atlas
- Auth: JSON Web Tokens + bcryptjs
- Images: Cloudinary

## Requirements
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)
- Cloudinary account for image uploads (free tier is sufficient)

## 1. Configure the backend
```bash
cd backend
npm install
```
Copy `.env.example` to `.env` and fill in:
- `MONGODB_URI`: MongoDB Atlas connection string
- `JWT_SECRET`: long random secret
- Cloudinary credentials from your Cloudinary dashboard

Start the backend:
```bash
npm run dev
```
Backend runs at `http://localhost:5000`.

## 2. Configure the frontend
Open a second terminal:
```bash
cd frontend
npm install
```
Copy `.env.example` to `.env`:
```env
VITE_API_URL=http://localhost:5000/api
```
Start:
```bash
npm run dev
```
Open the Vite URL shown in the terminal (usually `http://localhost:5173`).

## 3. MongoDB Atlas
1. Create a free cluster at https://www.mongodb.com/atlas.
2. Create a database user and password.
3. In Network Access, allow your development IP. For Render deployment, configure access appropriately.
4. Copy the Node.js connection string and replace username/password.
5. Put it in `backend/.env` as `MONGODB_URI`.
The database and collections are created automatically on first use.

## 4. Cloudinary
1. Create a free account at https://cloudinary.com/.
2. Open Dashboard and copy Cloud Name, API Key and API Secret.
3. Add them to `backend/.env`.
Without Cloudinary credentials, text-only posts still work; image uploads return a helpful configuration error.

## 5. Deploy backend to Render
1. Push the project to a public GitHub repository.
2. In Render, create a **Web Service** and select the repository.
3. Set **Root Directory** to `backend`.
4. Build command: `npm install`
5. Start command: `npm start`
6. Add environment variables from `backend/.env.example` (use production values).
7. After deployment, copy the Render service URL.

## 6. Deploy frontend to Vercel
1. Import the same GitHub repository into Vercel.
2. Set **Root Directory** to `frontend`.
3. Framework preset: Vite.
4. Add environment variable:
   `VITE_API_URL=https://YOUR-RENDER-SERVICE.onrender.com/api`
5. Deploy.

## 7. Before submission
- Test signup and login with a new account.
- Test text-only, image-only, and combined posts.
- Test likes, unlike, comments, and pagination using two accounts.
- Confirm the deployed frontend points to the deployed backend.
- Do not commit `.env` files or real secrets.
- Add your own name/details to the submission form.

## API overview
| Method | Endpoint | Auth | Purpose |
|---|---|---:|---|
| POST | `/api/auth/signup` | No | Create account |
| POST | `/api/auth/login` | No | Login |
| GET | `/api/auth/me` | Yes | Current user |
| GET | `/api/posts?page=1&limit=10` | No | Public feed |
| POST | `/api/posts` | Yes | Create post (multipart: `text`, `image`) |
| POST | `/api/posts/:id/like` | Yes | Toggle like |
| POST | `/api/posts/:id/comments` | Yes | Add comment |
| GET | `/api/health` | No | Health check |

## Data model / collection constraint
Only two Mongoose models are defined:
- `User` → `users`
- `Post` → `posts`

Likes and comments are embedded arrays in each Post document, so no additional collections are needed.

## Notes
- This is an internship assignment starter implementation. Review, test and understand the code before submitting.
- Configure your own database and Cloudinary credentials; never share them publicly.
- The backend validates input and protects post mutations with JWT authentication.
