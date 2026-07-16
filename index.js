// 1. Selecting elements

const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search");
const searchButton = searchForm.querySelector("button");

const loadingMessage = document.getElementById("loading-message");
const errorMessage = document.getElementById("error-message");

const resultsSection = document.getElementById("results");

const favoritesList = document.getElementById("favorites-list");
const favoritesEmpty = document.getElementById("favorites-empty");

// 2. Initializing app

// Runs once when the page loads: show any saved favorites immediately.
document.addEventListener("DOMContentLoaded", () => {
  displayFavorites();
});

// 3. Handling search results

searchForm.addEventListener("submit", (event) => {
  event.preventDefault(); // stops the page from reloading — core to being an SPA

  const rawValue = searchInput.value;
  const word = rawValue.trim(); // removes leading/trailing spaces

  clearErrors();
  clearResults();

  if (word === "") {
    displayError("Please enter a word.");
    return; // code stops here, and doesn't fetch anything
  }

  handleSearch(word);
});

// (so favorites list can reuse this same logic when a
// saved word is clicked)
function handleSearch(word) {
  clearErrors();
  clearResults();
  setLoading(true);
  fetchWord(word);
}

// 4. Fetch word from the api

async function fetchWord(word) {
  const url = `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      //(The API returns 404 when a word isn't found)
      throw new Error("not-found");
    }

    const data = await response.json();
    displayWord(data);
  } catch (error) {
    if (error.message === "not-found") {
      displayError(
        "We could not find that word. Check the spelling and try again.",
      );
    } else {
      // (covers network failures, CORS issues, etc.)
      displayError(
        "Something went wrong while loading the definition. Please try again.",
      );
    }
  } finally {
    setLoading(false); // always runs, whether success or failure
  }
}

// 5. display word result
function displayWord(data) {
  // Defensive check: make sure we got a usable array with at least one entry
  if (!Array.isArray(data) || data.length === 0) {
    displayError(
      "Something went wrong while loading the definition. Please try again.",
    );
    return;
  }

  const entry = data[0];
  clearResults();

  //  Word heading
  const wordHeading = document.createElement("h2");
  wordHeading.textContent = entry.word;
  resultsSection.appendChild(wordHeading);

  //   Phonetic text
  let phoneticText = entry.phonetic;
  if (!phoneticText && Array.isArray(entry.phonetics)) {
    const withText = entry.phonetics.find((p) => p.text);
    if (withText) phoneticText = withText.text;
  }
  if (phoneticText) {
    const phoneticEl = document.createElement("p");
    phoneticEl.textContent = phoneticText;
    resultsSection.appendChild(phoneticEl);
  }

  //     Audio button

  const audioUrl = getAudioUrl(entry);
  if (audioUrl) {
    const audioButton = document.createElement("button");
    audioButton.type = "button"; // NOT "submit" — it's inside no form here, but good practice
    audioButton.textContent = "🔊 Play pronunciation";
    audioButton.addEventListener("click", () => playAudio(audioUrl));
    resultsSection.appendChild(audioButton);
  }

  //    Meanings section: (part of speech, definitions, examples)
  if (Array.isArray(entry.meanings)) {
    entry.meanings.forEach((meaning) => {
      const posHeading = document.createElement("h3");
      posHeading.textContent = meaning.partOfSpeech;
      resultsSection.appendChild(posHeading);

      if (Array.isArray(meaning.definitions)) {
        const defList = document.createElement("ul");

        meaning.definitions.forEach((def) => {
          const defItem = document.createElement("li");
          defItem.textContent = def.definition;

          if (def.example) {
            const exampleEl = document.createElement("p");
            exampleEl.textContent = `Example: ${def.example}`;
            defItem.appendChild(exampleEl);
          }

          defList.appendChild(defItem);
        });

        resultsSection.appendChild(defList);
      }
    });
  }

  //     Synonyms: (combine + dedupe from both definition-level and meaning-level)
  const synonyms = getSynonyms(entry);
  if (synonyms.length > 0) {
    const synHeading = document.createElement("h3");
    synHeading.textContent = "Synonyms";
    resultsSection.appendChild(synHeading);

    const synText = document.createElement("p");
    synText.textContent = synonyms.join(", ");
    resultsSection.appendChild(synText);
  }

  //     Source link
  if (Array.isArray(entry.sourceUrls) && entry.sourceUrls.length > 0) {
    const sourceLink = document.createElement("a");
    sourceLink.href = entry.sourceUrls[0];
    sourceLink.textContent = "Source";
    sourceLink.target = "_blank";
    resultsSection.appendChild(sourceLink);
  }

  //   Favorite button
  const favoriteButton = document.createElement("button");
  favoriteButton.type = "button";
  updateFavoriteButton(favoriteButton, entry.word);

  favoriteButton.addEventListener("click", () => {
    if (isFavorite(entry.word)) {
      removeFavorite(entry.word);
    } else {
      saveFavorite(entry.word, phoneticText || "");
    }
    updateFavoriteButton(favoriteButton, entry.word);
  });

  resultsSection.appendChild(favoriteButton);
}

// 6. Audio url lookup

function getAudioUrl(entry) {
  if (!Array.isArray(entry.phonetics)) return null;
  const withAudio = entry.phonetics.find((p) => p.audio);
  return withAudio ? withAudio.audio : null;
}

// 7. synonym lookup
function getSynonyms(entry) {
  const all = [];

  if (Array.isArray(entry.meanings)) {
    entry.meanings.forEach((meaning) => {
      if (Array.isArray(meaning.synonyms)) {
        all.push(...meaning.synonyms);
      }
      if (Array.isArray(meaning.definitions)) {
        meaning.definitions.forEach((def) => {
          if (Array.isArray(def.synonyms)) {
            all.push(...def.synonyms);
          }
        });
      }
    });
  }

  // Set removes duplicates automatically
  return [...new Set(all)];
}

// 8. Error / loading helpers
function displayError(message) {
  errorMessage.textContent = message;
  errorMessage.classList.remove("hidden");
}

function clearErrors() {
  errorMessage.textContent = "";
  errorMessage.classList.add("hidden");
}

function clearResults() {
  resultsSection.innerHTML = "";
}

function setLoading(isLoading) {
  if (isLoading) {
    loadingMessage.classList.remove("hidden");
    searchButton.disabled = true;
  } else {
    loadingMessage.classList.add("hidden");
    searchButton.disabled = false;
  }
}

// 9. Audio palyback

function playAudio(url) {
  const audio = new Audio(url);
  audio.play().catch(() => {
    displayError("Audio could not be played.");
  });
}

// 10. Favorites (localStorage)
function getFavorites() {
  try {
    const stored = localStorage.getItem("favorites");
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return []; // storage missing or corrupted JSON
  }
}

function isFavorite(word) {
  const favorites = getFavorites();
  return favorites.some((fav) => fav.word.toLowerCase() === word.toLowerCase());
}

function saveFavorite(word, phonetic) {
  const favorites = getFavorites();

  if (!isFavorite(word)) {
    favorites.push({ word, phonetic });
    localStorage.setItem("favorites", JSON.stringify(favorites));
  }

  displayFavorites();
}

function removeFavorite(word) {
  const favorites = getFavorites();
  const updated = favorites.filter(
    (fav) => fav.word.toLowerCase() !== word.toLowerCase(),
  );

  localStorage.setItem("favorites", JSON.stringify(updated));
  displayFavorites();
}

function updateFavoriteButton(button, word) {
  if (isFavorite(word)) {
    button.textContent = "★ Saved";
    button.classList.add("saved");
  } else {
    button.textContent = "☆ Save word";
    button.classList.remove("saved");
  }
}

function displayFavorites() {
  favoritesList.innerHTML = "";
  const favorites = getFavorites();

  if (favorites.length === 0) {
    favoritesEmpty.classList.remove("hidden");
    return;
  }

  favoritesEmpty.classList.add("hidden");

  favorites.forEach((fav) => {
    const item = document.createElement("li");

    const wordButton = document.createElement("button");
    wordButton.type = "button";
    wordButton.textContent = fav.phonetic
      ? `${fav.word} (${fav.phonetic})`
      : fav.word;
    wordButton.addEventListener("click", () => {
      searchInput.value = fav.word;
      handleSearch(fav.word);
    });

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.textContent = "Remove";
    removeButton.addEventListener("click", () => {
      removeFavorite(fav.word);
    });

    item.appendChild(wordButton);
    item.appendChild(removeButton);
    favoritesList.appendChild(item);
  });
}

// last minute addition for theme button

const themeToggle = document.getElementById("theme-toggle");

themeToggle?.addEventListener("click", () => {
  document.body.classList.toggle("dark-theme");
  const isDark = document.body.classList.contains("dark-theme");
  localStorage.setItem("theme", isDark ? "dark" : "light");
});

// on load, restore saved preference
if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark-theme");
}
