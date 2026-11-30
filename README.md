# PingUp

Social media app: profiles, posts with images, 24-hour stories, followers and connections, and real-time direct messages.

[![GitHub stars](https://img.shields.io/github/stars/Reallyishan009/PingUp-SocialMediaApp?style=social)](https://github.com/Reallyishan009/PingUp-SocialMediaApp/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/Reallyishan009/PingUp-SocialMediaApp?style=social)](https://github.com/Reallyishan009/PingUp-SocialMediaApp/network/members)

Live app: https://pingup-frontend-five.vercel.app/

## Features

- Sign-in and sign-up with [Clerk](https://clerk.com/); the API verifies the session on protected routes
- Feed of posts from you and the people you follow, with image upload and likes
- Stories that expire automatically
- Discover people, follow and unfollow, send and accept connection requests
- Direct messages with image attachments, delivered live over server-sent events (SSE)
- Edit your profile (photo, cover, bio, location)
- Email reminders for pending connection requests and unseen messages

## Tech stack

| Part | Stack |
|---|---|
| `client` | React 19, Vite 7, Tailwind CSS 4, Redux Toolkit, React Router, Clerk, react-hot-toast, Moment.js |
| `server` | Express 5, MongoDB with Mongoose, Clerk Express, ImageKit (media), Multer (uploads), Inngest (background jobs, Clerk user sync, email), Nodemailer |

Both folders deploy to Vercel (`vercel.json` in each).

## Run locally

Needs Node.js 18+, MongoDB, and accounts for Clerk, ImageKit, Inngest and an SMTP provider.

```bash
# API
cd server
npm install
# create .env, see below
npm run server        # or: npm start

# Web
cd client
npm install
# create .env, see below
npm run dev
```

Server `.env`:

```
PORT=4000
MONGODB_URI=
FRONTEND_URL=
CLERK_SECRET_KEY=
CLERK_PUBLISHABLE_KEY=
IMAGEKIT_PUBLIC_KEY=
IMAGEKIT_PRIVATE_KEY=
IMAGEKIT_URL_ENDPOINT=
SMTP_USER=
SMTP_PASS=
SENDER_EMAIL=
```

Client `.env`:

```
VITE_BASEURL=http://localhost:4000
VITE_CLERK_PUBLISHABLE_KEY=
```

Point an Inngest endpoint at `/api/inngest` on the server so Clerk user events and the email jobs run.

Made by [Reallyishan009](https://github.com/Reallyishan009).
