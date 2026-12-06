# Fluent — English Practice Studio

A responsive, beginner-friendly personal English practice website.

## Included
- Overview dashboard with local progress tracking
- Reading passage + comprehension quiz
- Writing prompt + optional AI tutor feedback
- Speaking practice using browser speech recognition and text-to-speech
- Real Talk AI: ongoing beginner-friendly conversation by typing or microphone, spoken AI replies, and gentle grammar corrections
- Listening practice using text-to-speech, quiz, and transcript
- Vocabulary cards with saved words
- Beginner grammar lesson and quiz
- Progress saved in the browser with localStorage

## Run locally
1. Install Node.js and the Vercel CLI: `npm install -g vercel`
2. Open this project folder in a terminal.
3. Run `npm install` (there are no extra app dependencies) and `vercel dev`.
4. Open the local URL shown by Vercel.

You can also deploy the folder to Vercel by importing the project in Vercel, or run `vercel` from this folder.

## Enable AI writing feedback
The website works without an API key; the writing page will show basic learning tips if AI is not configured. Real Talk AI also requires the key and will show a setup message until configured.

For personalised AI feedback:
1. Create an API key in your OpenAI developer account.
2. In Vercel, open Project Settings → Environment Variables.
3. Add `OPENAI_API_KEY` with your key. Optionally add `OPENAI_MODEL` (default: `gpt-4o-mini`).
4. Redeploy the project.

Keep the API key only in Vercel server environment variables. Never put it in `app.js`, `index.html`, or any public frontend file. API usage may incur charges; check your account's current pricing and limits.

## Browser notes
- Speaking speech recognition depends on browser support. Microphone access usually requires HTTPS or localhost and permission.
- Listening and sample pronunciation use browser text-to-speech.
- Progress and saved vocabulary are stored in this browser on this device. They do not sync between devices.
- This starter site is designed for one learner and does not include accounts or cloud sync.

## Customisation
- Edit passages and vocabulary in `app.js` / `index.html`.
- Change visual styling in `style.css`.
- AI feedback endpoint is in `api/feedback.js`.
