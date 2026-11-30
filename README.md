# PingUp

**A small social network: profiles, a feed, 24-hour stories, followers and connections, and live direct messages.**

PingUp lets people sign up (through Clerk), build a profile with a photo, cover and bio, post text and up to four images, follow people, send connection requests, share stories that disappear after a day, and chat one to one with live delivery. Background jobs sync users from Clerk, delete stories after 24 hours and send reminder emails.

It is a portfolio project: it runs, it is deployed, and it has no automated tests. One chat endpoint is open to anyone (see "Honest limits"), so treat it as a demo, not a place for private conversation.

Live app: https://pingup-frontend-five.vercel.app/

## Status at a glance

Every number below comes from a real run on 2026-11-30, in this repository.

| What | Result |
|---|---|
| Client build | `npm run build` in `client` succeeds: JS 385.6 kB (122.7 kB gzipped), CSS 37.1 kB (6.9 kB gzipped) |
| Client lint | `npm run lint` in `client`: 23 problems (16 errors, 7 warnings) |
| Tests | none |
| Code | about 3,200 lines of JavaScript and JSX, 11 commits from 2025-08-11 |
| Server | Express 5, 4 route groups (user, post, story, message), 5 models, 6 Inngest functions |
| Client | React 19, Vite 7, Tailwind 4, Redux Toolkit; 9 pages |
| Deployed | the client at the link above; both folders have a `vercel.json` |

## Who it is for

People who want a lightweight place to post and message friends. It is the intended user only: no group beyond the author has used it.

## What you can do

- **Sign in and out** with Clerk. The server verifies the Clerk session on every protected route.
- **Post.** Text, up to four images, or both (`text`, `image`, `text_with_image`). Images upload through Multer to ImageKit.
- **Read a feed** of your own posts and posts from your connections and the people you follow, newest first, and **like** posts.
- **Share stories.** Text, image or video stories; an Inngest job deletes each story after 24 hours.
- **Discover people** by name, username, email or location; **follow** and **unfollow**; **send, accept** connection requests and see your connections, followers and following.
- **Edit your profile:** name, username, bio, location, profile picture, cover photo.
- **Message** a person with text or an image. Messages arrive live through a server-sent events stream, and a toast shows a new message when you are elsewhere in the app. A recent-messages list shows your latest chats.
- **Get reminder emails** (Nodemailer): a connection request that is still pending after 24 hours, and unseen messages.

## Architecture

```
React 19 + Vite + Redux Toolkit + Clerk  ->  Express 5  ->  MongoDB (Mongoose 8)
  axios, Tailwind 4, react-hot-toast          |- ImageKit (media)
                                              |- Inngest (Clerk user sync, story expiry, reminder emails)
                                              |- Nodemailer (SMTP)
```

| Path | What it holds |
|---|---|
| `client/src/pages` | Layout, Login, Feed, Discover, Connections, Messages, ChatBox, CreatePost, Profile |
| `client/src/features` | Redux slices: user, connections, messages |
| `server/models` | `User` (string id from Clerk, followers, following, connections), `Post`, `Story`, `Message`, `Connection` |
| `server/routes` | `/api/user`, `/api/post`, `/api/story`, `/api/message`, `/api/inngest` |
| `server/inngest/index.js` | `sync-user-from-clerk`, `update-user-from-clerk`, `delete-user-with-clerk`, connection-request reminder, `story-delete`, unseen-message notification |

## Run it locally

Requires Node 18 or newer, MongoDB, and accounts for Clerk, ImageKit and Inngest plus an SMTP provider.

```bash
cd server
npm install
# create server/.env
npm run server          # nodemon; or: npm start   (default port 4000)

cd client
npm install
# create client/.env
npm run dev
```

`server/.env`:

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

`client/.env`:

```
VITE_BASEURL=http://localhost:4000
VITE_CLERK_PUBLISHABLE_KEY=
```

Connect an Inngest endpoint to `/api/inngest` on the server so the Clerk user events and the jobs run.

## Verify it yourself

| Command | What it does |
|---|---|
| `cd client && npm run build` | Production build (succeeds) |
| `cd client && npm run lint` | ESLint (reports 16 errors today) |

No automated test covers the API, the feed, the stories or the chat, and no check here touches Clerk, ImageKit, Inngest or SMTP.

## Honest limits

- **The live message stream is not authenticated.** `GET /api/message/:userId` (the server-sent events endpoint) has no `protect` middleware. Anyone who knows or guesses a user id can open it and receive that person's incoming messages as they arrive, and a second connection for the same id replaces the first. Add `protect` and use the id from the session instead of the URL.
- **Discover exposes emails.** `POST /api/user/discover` searches username, email, name and location with a regular expression built from user input and returns whole user records, so any signed-in user can list other users' email addresses, and a crafted pattern can be slow.
- **No tests** and a red lint run (16 errors).
- **Open CORS.** The server calls `cors()` with no allowlist.
- **Comments, mentions and dark mode are not implemented,** although earlier versions of this README described them. A like is the only reaction.
- **One chat connection per user.** The stream map keeps a single response per user id, so a second tab or device takes over.
- **Media is trusted by file type only,** with no size limit shown in the code beyond Multer's defaults.
- **The route file is misspelt** (`userRotes.js`), which is harmless but easy to trip over.
- **The client README is the unedited Vite template.**

## What is left to do

1. Protect the message stream and verify the user id against the session, and return only public fields from Discover (escape the search text).
2. Restrict CORS to the client origin.
3. Add API tests (feed, follow and connect, story expiry) and fix the lint errors.
4. Add comments, post deletion, and notifications for likes if wanted.
5. Add upload size limits and type checks.
6. Replace the client README.

## How AI was used

The repository has no AI configuration files. Earlier commit trailers do not mention an assistant, so no claim is made about AI use in the original code.

## License

No license file is in the repository yet. All rights are reserved by default until one is added.
