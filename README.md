# DocuMind

[![CI](https://github.com/rebeizantoine/documind/actions/workflows/ci.yml/badge.svg)](https://github.com/rebeizantoine/documind/actions/workflows/ci.yml)

Upload a PDF or text file, ask questions about it, and see the passages behind
each answer.

![The Ask page, showing a question, its answer and the passage it was based on](docs/screenshot.png)

This is the web app. The API, and how retrieval works, are in
[documind-backend](https://github.com/rebeizantoine/documind-backend).

**Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS, Vitest, GitHub Actions

## Features

- Accounts, with each user's documents kept separate
- Upload, list and delete PDF and TXT files
- Answers with their source passages, token count and estimated cost
- Clear messages for wrong passwords, unreadable files, rate limits and expired sessions

## Run it locally

Start the [backend](https://github.com/rebeizantoine/documind-backend) first,
then:

```bash
cp .env.example .env.local
npm install
npm run dev
```

The app runs at http://localhost:3000. The backend's `CORS_ORIGINS` must include
that address.

## Checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

`npm run build` writes a static site to `out/`, which any static host can serve.
`NEXT_PUBLIC_API_URL` is built into it, so set the variable before building.

## Project structure

```
app/          Pages and components
lib/          Session state
services/     The API client, the only code that makes requests
test/         Unit and component tests
```

## Design decisions

**The API enforces access, not the pages.** `RequireAuth` only decides what to
show. The backend checks the token and the owner on every request.

**The token is kept in `sessionStorage`.** It survives a refresh and is gone when
the tab closes. Scripts on the page could read it, so a cross-site scripting bug
would expose it. An `HttpOnly` cookie would be safer, but needs the site and API
to share a domain. The token lasts an hour by default, which limits the damage.

**One API client handles errors.** It turns every failure into a message that can
be shown as it is, and ends the session when the server refuses the token.

## Good to know

Text from uploaded files is sent to OpenAI to be searched and answered, so don't
upload anything you aren't allowed to share with it.
