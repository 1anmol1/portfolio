# Anmol Patil Portfolio & Admin CMS

Modern light-first portfolio built with React, Framer Motion, Node/Express, and MongoDB. Features a built-in password-protected Admin CMS (`/admin`) where every number, text field, email, phone, link, project, achievement, education entry, experience entry, photo slideshow, custom section, and navbar item can be edited, reordered, hidden, or deleted.

## Quick Start (Local)

1. Install dependencies:
   ```bash
   npm install --prefix backend && npm install --prefix frontend
   ```
2. Configure `backend/.env` (see `backend/.env.example`):
   ```env
   PORT=5005
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/portfolio?retryWrites=true&w=majority
   ADMIN_USERNAME=anmol
   ADMIN_PASSWORD=your-strong-admin-password
   ADMIN_TOKEN_SECRET=your-long-random-secret
   # Optional: Cloudinary for persistent cloud image uploads
   # CLOUDINARY_CLOUD_NAME=
   # CLOUDINARY_API_KEY=
   # CLOUDINARY_API_SECRET=
   ```
3. Optional: Seed MongoDB with the latest default data:
   ```bash
   node backend/seed.js
   ```
4. Run backend and frontend together:
   ```bash
   npm run dev
   ```
   - Portfolio: `http://localhost:3000`
   - Admin Panel: `http://localhost:3000/admin`
   - Backend API: `http://localhost:5005/api/portfolio`

## Database & Image Storage Notes

- **MongoDB**: When `MONGO_URI` is connected, clicking **Save & Publish** inside `/admin` saves directly to MongoDB and immediately updates the live portfolio.
- **No-DB Preview Mode**: If `MONGO_URI` is not yet configured, edits are saved locally in browser storage so you can preview and arrange everything immediately, then export JSON or save to MongoDB once connected.
- **Image Uploads**: Supports multi-photo uploads with client-side compression and automatic slideshows across Projects, Achievements, Education, Experience, and Custom Sections.
  - With `CLOUDINARY_*` env vars configured: uploads go directly to Cloudinary CDN.
  - Local server without Cloudinary: uploads save to `backend/uploads/`.
  - Serverless (Vercel) without Cloudinary: compressed image data URLs are saved directly inside MongoDB documents.

## Security Note

Always set `MONGO_URI`, `ADMIN_PASSWORD`, and `ADMIN_TOKEN_SECRET` as environment variables in production (Vercel / Render). Do not commit secrets to git.
