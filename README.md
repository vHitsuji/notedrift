# Notedrift

Sight-reading practice in the browser: https://vhitsuji.github.io/notedrift/

Notes scroll across the staff; name each one before it reaches the bar, then its name appears. Pause, and the staff
shows every note: tap one to turn it on or off, octave by octave. Treble, bass, alto and tenor clefs; accidentals;
five ways of naming notes; interface in English, French and Japanese.

No server, no account: your choices stay in your browser. It installs as an app and works offline.
On Android and desktop Chrome, use the install button; on iPhone, Share › Add to Home Screen.

## Development

Plain HTML, CSS and JavaScript in `site/`, no build step and no dependencies.

    npm start   # http://localhost:8137
    npm test

Every push to `main` runs the tests, then publishes `site/` to GitHub Pages.

## Licence

Code: MIT. The clef signs are a subset of Noto Music, under the SIL Open Font License (`site/fonts/OFL.txt`).
