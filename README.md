# Fretlist

Save songs on Spotify while you listen. Fretlist turns them into a set you can play on guitar.

It is a plain static site: no build step, no server and no secrets.

## Set up Spotify

1. Create an app at https://developer.spotify.com/dashboard and choose **Web API**. The app owner needs Spotify Premium.
2. Add these Redirect URIs, exactly as written, including the final slash:
   - `https://kleinpt1.github.io/fretlist/`
   - `http://127.0.0.1:8080/` (for running it on your computer)
3. Copy the **Client ID** into `js/config.js`. It is public, so it is fine to commit. Fretlist doesn't use the Client Secret, so never add it.
4. To let friends sign in, add them under **User Management**. The Personal tier allows up to five other people.

People who are not on that list can still use **Try a sample set** on the welcome screen.

With no Client ID, the app runs in demo mode.

## Publish

In the GitHub repo, go to **Settings > Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`. Every push to `main` updates the live site.

## Run it on your computer

    python3 -m http.server 8080 --bind 127.0.0.1

Then open http://127.0.0.1:8080/

## What's where

- `js/config.js`: Spotify Client ID
- `js/songs.js`: chords. Ones marked `draft` still need checking by ear.
- `js/chordsheet.js`: turns a pasted chord sheet into chords
- `js/suggest.js`: AI song suggestions. Hidden unless Fretlist runs inside Claude or `suggestUrl` is set in `js/config.js`
- `js/spotify.js`: sign-in and playlist reading
- `js/app.js`: screens, sets and sync
- `css/style.css`: the look

## Good to know

- Sync is one way. Fretlist only reads playlists and never changes your Spotify.
- Each time you open Fretlist, it syncs your sets and shows the three playlists you added songs to most recently.
- Sets are saved in the browser, so they don't move between devices.
- Chords come from `js/songs.js` or from sheets you paste in the app. Pasted text stays in your browser.
