# Wordly Dictionary SPA

## Description

Wordly is a **Single Page Application (SPA)** dictionary tool built with vanilla HTML, CSS, and JavaScript. It allows users to search for any English word and instantly view its pronunciation, definitions, parts of speech, example usage, and synonyms — all without the page ever reloading.

Wordly communicates with a public dictionary API in real time, dynamically updating the DOM to display results as the user searches. Users can also save words to a personal **Favorites** list, which persists across browser sessions using `localStorage`.

This project was built as a summative lab demonstrating proficiency in DOM manipulation, event handling, asynchronous JavaScript (`fetch`/`async`/`await`), defensive data handling, and client-side storage.

---

## Features

- **Word Search** — search any English word through a simple form interface.
- **Definitions & Parts of Speech** — displays every meaning returned by the API, grouped by part of speech (noun, verb, adjective, etc.).
- **Pronunciation Text** — shows the phonetic spelling of the word when available.
- **Audio Pronunciation** — plays an audio clip of the word being spoken, when the API provides one.
- **Example Sentences** — shows real usage examples for definitions that include them.
- **Synonyms** — combines and deduplicates synonyms from all available sources in the API response.
- **Favorites (localStorage)** — save words for later, remove them, and see them highlighted when already saved. Favorites persist even after refreshing or closing the browser.
- **Error Handling** — clear, friendly messages for empty searches, misspelled/nonexistent words, and network failures.
- **Responsive Design** — adapts cleanly from desktop to mobile screen widths.

---

## Technologies Used

- **HTML5** — semantic page structure
- **CSS3** — styling, layout, and responsive design
- **JavaScript (ES6+)** — DOM manipulation, event handling, async data fetching
- **[Free Dictionary API](https://dictionaryapi.dev/)** — public API providing word definitions, phonetics, and audio
- **Web Storage API (`localStorage`)** — persists the user's favorite words in the browser

---

## Project Structure

```
wordly/
├── index.html          # Main HTML structure
├── css/
│   └── style.css       # All styling and responsive rules
├── js/
│   └── index.js        # Application logic: search, fetch, display, favorites
├── assets/
│   └── screenshot.png  # Screenshot(s) of the app for this README
└── README.md
```

---

## How It Works

1. **User submits a search.** The form's `submit` event is intercepted with `event.preventDefault()` so the page never reloads — this is what makes the app a true SPA.
2. **Input is validated.** The word is trimmed of extra whitespace; empty input shows an inline error instead of hitting the API.
3. **A request is sent to the Free Dictionary API** using the built-in `fetch()` function, with the word safely encoded via `encodeURIComponent()` to handle spaces or special characters.
4. **The response is checked and parsed.** If the API returns a "not found" response, the user sees a friendly message rather than a raw error. Network failures are caught separately with `try/catch/finally`.
5. **Results are rendered dynamically.** JavaScript uses `document.createElement()` and `textContent` to safely build the result — the word, phonetic spelling, an audio button (if available), every meaning with its definitions and examples, a deduplicated synonym list, and a link back to the original source.
6. **Favorites are managed with `localStorage`.** Clicking "Save word" stores the word (and its phonetic text) as a JSON array in the browser's local storage. Removing a favorite updates that array immediately. On page load, saved favorites are read back out and rendered automatically, so they survive a refresh.

---

## How to Run the Project

1. Clone or download this repository:
   ```
   git clone <YOUR-REPO-URL-HERE>
   ```
2. Open the project folder.
3. Open `index.html` directly in a browser, **or** use the [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) extension in VS Code for auto-reloading during development.
4. Type a word into the search field and click **Search**.

No build tools, package installs, or servers are required — this is a fully static front-end project.

---

## API Information

- **API used:** [Free Dictionary API](https://dictionaryapi.dev/)
- **Endpoint format:**
  ```
  https://api.dictionaryapi.dev/api/v2/entries/en/{word}
  ```
- The app retrieves the word's meanings, phonetic pronunciation, audio (when available), example sentences, synonyms, and source references directly from the API's JSON response. Not every field is guaranteed to exist for every word, so the app checks each one before attempting to display it.

---

## Usage

1. Enter a word in the search field.
2. Click **Search** (or press Enter).
3. View the word's definitions, part of speech, and pronunciation.
4. Click the audio button to hear the word spoken aloud, if available.
5. Click **Save word** to add it to your Favorites list — click again to remove it.
6. Revisit any saved word later by clicking it in the Favorites list, which searches it again instantly.

---

## Screenshots

![Wordly app screenshot](./assets/screenshot.png)

_(Add your own screenshot to the `assets/` folder and confirm the filename matches above.)_

---

## Live Demo

🔗 [View the live application](https://frost-asnyc.github.io/Single-page-application--wordly-assingment-/)

## Repository

🔗 [GitHub Repository](https://github.com/Frost-Asnyc/Single-page-application--wordly-assingment-)

---

## Known Limitations

- Some words return no audio, example sentences, or synonyms — this is a limitation of the underlying API's data, not the application.
- The current version supports **English words only**.
- Very obscure or invalid words may return a "not found" response even if they exist in other dictionaries.

---

## Author

**Lerionka Olentiki**
Student, Software Development — Moringa School

---

## License

This project was built for educational purposes as part of a Moringa School coursework assignment. Free to view and reference for learning purposes.
