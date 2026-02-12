# Resume × Job Matcher

A simple React + Tailwind CSS page where you provide your resume and a job link/description. An LLM (OpenAI) returns a match percentage, match verdict, and improvement areas.

## Run locally

**1. Install frontend and API dependencies**

```bash
npm install
cd server && npm install && cd ..
```

**2. Set your OpenAI API key (if not already done)**

- Copy `server/.env.example` to `server/.env`
- In `server/.env`, set `OPENAI_API_KEY=your-key` (get a key at https://platform.openai.com/api-keys)

**3. Start the API server** (in one terminal)

```bash
cd server
npm run dev
```

**4. Start the frontend** (in another terminal)

```bash
npm run dev
```

Open http://localhost:5173. The app calls the API at http://localhost:5001.

## Features

- **Resume**: Paste text or upload a `.txt` file (for PDF/Word, paste the copied text).
- **Job**: Paste the full job description or enter a job URL (paste the description for best results).
- **Result**: LLM-generated match percentage, "Good match" / "Needs improvement", summary, and improvement areas.

## Security

- Your API key is only used in the **server** (in `server/.env`). The frontend never sees it. Do not commit `server/.env`; it is in `.gitignore`.
