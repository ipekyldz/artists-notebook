# Artist's Notebook

A free 12-week creativity journal where your morning writing slowly paints a picture. No sign-up, no server, nothing leaves your browser.

**Try it: [artists-notebook.web.app](https://artists-notebook.web.app)** (English and Turkish)

[![Artist's Notebook](public/og.jpg)](https://artists-notebook.web.app)

## The journey painting

You pick a color for each day you write. Those colors, plus a few keywords from your writing (the sea becomes a wave, love becomes a heart), build up a painting you can download as a JPG.

These three were generated from made-up sample data: someone who wrote almost every day, someone with ups and downs, and someone who wrote rarely.

| Almost every day | Ups and downs | Little, but steady |
| :---: | :---: | :---: |
| [![Warm orange and yellow painting full of suns, hearts and spirals](docs/painting-1.jpg)](ornek-resimler/1-deniz-duzenli.jpg) | [![Blue and purple painting with green flowers and ladybugs](docs/painting-2.jpg)](ornek-resimler/2-ece-inisli-cikisli.jpg) | [![Calm green and blue painting with stars and spirals](docs/painting-3.jpg)](ornek-resimler/3-mert-az-ama-derin.jpg) |

## What's inside

- **Journey:** a map of the 12 weeks. Each week has a theme, a few notes, writing prompts, optional tasks and an affirmation. Your painting lives here too.
- **Morning Writing:** a lined-paper editor with a 750-word daily goal, a color for the day, full-screen focus mode, autosave, a writing calendar, and a searchable archive.
- **No going back:** an optional switch that turns off backspace, cut and undo, so you can only write forward.
- **Affirmation notebook:** write an affirmation, catch the inner objection it stirs up, and turn that into a new affirmation.
- **Inspiration Date:** plan a weekly outing with yourself. Stuck? Draw from a pool of 40 ideas.
- **Weekly check-in:** a few gentle questions to close the week.
- **Morning reminder:** downloads a calendar file (`.ics`) with a different prompt for each morning.
- **Backup and export:** JSON for restoring, Markdown or plain text for reading.
- **Dark mode**, and a TR/EN switch in the header.

## Privacy

There is no account, no analytics and no backend. Everything you write is kept in your browser's LocalStorage on your own device. The live site also sends a Content Security Policy that blocks the page from connecting to other servers.

The flip side: clearing your browser's site data deletes your notebook, and it doesn't sync between devices. Download a JSON backup now and then.

## Run it locally

You need [Node.js](https://nodejs.org).

```bash
npm install
npm run dev      # http://localhost:5173
```

`npm run build` creates the production build in `dist/`, and `npm run preview` serves it.

## How it's built

React 19, Vite, Tailwind CSS v4 and Lucide icons. The painting is drawn on a plain `<canvas>` with a seeded random generator, so the same notebook always gives the same picture.

```
src/
  data/          The 12 weeks, guide, privacy note and date ideas (*.en.js = English)
  i18n/          Translation layer and English dictionary
  lib/painting   The journey painting
  lib/themes     Finds the day's theme from keywords (runs in the browser)
  lib/calendar   Morning reminder (.ics)
  lib/export     JSON, Markdown and text export
  lib/storage    Reading, checking and saving LocalStorage data
  context/       App state and autosave
  components/    Screens and interface pieces
```

The interface was written in Turkish first, so the Turkish text in the code doubles as the translation key. `npm run i18n:check` lists any text that is missing an English translation.

All texts and exercises were written for this app.
