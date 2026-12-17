# PRIME WEB

Premium digital agency website and studio admin dashboard, built with React, Vite, Tailwind CSS, Express, MongoDB, and JWT.

## Run locally

1. Install Node.js 20 or later and MongoDB Community Server, or create a MongoDB Atlas database.
2. Copy .env.example to .env.
3. Set MONGODB_URI, a long random JWT_SECRET, and a strong ADMIN_PASSWORD. The default admin username is Abdul Hadi; override it with ADMIN_USERNAME if needed.
4. Install dependencies and start the client and API from the repository root by running npm install followed by npm run dev.
5. Visit http://localhost:5173. Use /admin/login for the dashboard.

MongoDB receives starter services, portfolio projects, testimonials, pricing packages, FAQs, and site content on first connection. The contact form saves each inquiry for the admin dashboard and emails it to INQUIRY_TO_EMAIL. Set SMTP_HOST, SMTP_PORT, SMTP_USER, and SMTP_PASS (and optionally SMTP_FROM) in .env to enable email delivery. The API is available at http://localhost:5000/api.

## Production

Run npm run build, then npm start. Express serves the compiled frontend from frontend/dist and the API from backend. Configure CLIENT_URL to the deployed site origin, along with the MongoDB URI, admin credentials, and JWT secret.

### Deploy to Vercel

Import the repository with the project root set to the repository root. The included `vercel.json` builds the Vite site from `frontend/`, serves its output from `frontend/dist`, rewrites client-side routes to `index.html`, and exposes the Express API through `/api/*`.

Add the production environment variables in Vercel Project Settings → Environment Variables. Copy the required variable names from `.env.example`; use a MongoDB Atlas connection string reachable by Vercel, a strong `JWT_SECRET`, and your production admin credentials. Add the SMTP variables if contact form email notifications should be delivered. The local `.env` file is git-ignored and is not uploaded to Vercel. Redeploy after saving environment variables.

## Admin capabilities

- Overview statistics and recent inquiries
- Create, edit, reorder, publish, and delete services, portfolio projects, testimonials, pricing packages, and FAQs
- Review inquiries and update their status
- Edit public website copy, business contact details, and social links

All admin API routes require a signed JWT. Passwords are read only from environment variables; a bcrypt hash may be used in ADMIN_PASSWORD.


## Portfolio screenshot previews

Portfolio projects support a thumbnail and full-page homepage screenshot. Upload both from the admin editor, or save a project with its public URL and use **Generate screenshot from URL**. Screenshot generation uses Playwright Chromium; install the browser on the server with `npx playwright install chromium`. The generated thumbnail and full-page capture are saved in the existing MongoDB project record. For Vercel deployments, confirm the function can include and launch Chromium; otherwise use manual screenshot uploads or host the API on a server with Chromium installed.
