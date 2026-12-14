# Pause & Breathe

A simple, senior-friendly meditation timer designed for GitHub Pages. It uses only HTML, CSS and JavaScript—no database, login, API key or build process is required.

## Features

- 1-, 3- and 5-minute sessions
- Animated breathing guide
- Start, pause, continue and reset controls
- Optional end-of-session chime generated in the browser
- Mobile and tablet friendly
- Reduced-motion accessibility support
- No personal data collection

## Run locally

Open `index.html` in a browser. For the most reliable audio behaviour, run a local web server instead:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Publish with GitHub Pages

1. Create a new GitHub repository, for example `pause-and-breathe`.
2. Upload the four files in this folder to the root of the repository.
3. Open the repository's **Settings**.
4. Select **Pages** under **Code and automation**.
5. Under **Build and deployment**, choose **Deploy from a branch**.
6. Select the `main` branch and `/ (root)`, then save.
7. GitHub will show the public website link after deployment.

## Suggested project description

> A simple guided breathing and meditation timer designed for short, accessible wellness breaks.
