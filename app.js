const IMAGE_URL = "https://image.tmdb.org/t/p/w500";

const recommendationForm = document.getElementById("recommendation-form");
const recommendationResults = document.getElementById("trending-movies");
const watchlistMovies = document.getElementById("watchlist-movies");
const sectionTitle = document.getElementById("section-title");
const resultsSummary = document.getElementById("results-summary");

let watchlist = [];

try {
    const savedWatchlist = JSON.parse(localStorage.getItem("findnext-watchlist"));
    watchlist = Array.isArray(savedWatchlist) ? savedWatchlist : [];
} catch {
    watchlist = [];
}

async function getRecommendations(preferences) {
    const params = new URLSearchParams({ type: "recommend", ...preferences });
    const response = await fetch(`/api/movies?${params}`);

    let data = {};
    try {
        data = await response.json();
    } catch {
        data = {};
    }

    if (!response.ok) {
        throw new Error(data.message || "Could not load recommendations");
    }

    return data.results || [];
}

function createMovieCard(movie) {
    const card = document.createElement("article");
    card.className = "movie-card";
    card.dataset.movieId = String(movie.id);

    const poster = document.createElement("img");
    poster.className = "movie-poster";
    poster.alt = movie.title || "Movie poster";
    poster.loading = "lazy";
    poster.src = movie.poster_path
        ? IMAGE_URL + movie.poster_path
        : "https://placehold.co/500x750/191c26/ffffff?text=No+Poster";

    const info = document.createElement("div");
    info.className = "movie-info";

    const title = document.createElement("h3");
    title.textContent = movie.title || "Untitled";

    const meta = document.createElement("div");
    meta.className = "movie-meta";

    const year = document.createElement("span");
    year.textContent = movie.release_date ? movie.release_date.slice(0, 4) : "Year unavailable";

    const rating = document.createElement("span");
    rating.className = "movie-rating";
    rating.textContent = `★ ${Number.isFinite(movie.vote_average) ? movie.vote_average.toFixed(1) : "N/A"}`;

    meta.append(year, rating);

    const saveButton = document.createElement("button");
    saveButton.className = "save-button";
    saveButton.type = "button";

    const updateButton = () => {
        const saved = watchlist.some(item => item.id === movie.id);
        saveButton.textContent = saved ? "Saved ✓" : "+ Watchlist";
    };

    updateButton();
    saveButton.addEventListener("click", () => toggleWatchlist(movie));

    info.append(title, meta, saveButton);
    card.append(poster, info);
    return card;
}

function showMovies(movies, container) {
    container.innerHTML = "";

    if (!movies.length) {
        const message = document.createElement("p");
        message.className = "empty-message";
        message.textContent = "No movies matched these preferences. Try a different mood or platform.";
        container.appendChild(message);
        return;
    }

    movies.forEach(movie => container.appendChild(createMovieCard(movie)));
}

function showError(error, container) {
    console.error(error);
    container.innerHTML = "";

    const message = document.createElement("p");
    message.className = "empty-message";
    message.textContent = error.message;
    container.appendChild(message);
}

function toggleWatchlist(movie) {
    const saved = watchlist.some(item => item.id === movie.id);
    watchlist = saved
        ? watchlist.filter(item => item.id !== movie.id)
        : [...watchlist, movie];

    localStorage.setItem("findnext-watchlist", JSON.stringify(watchlist));
    renderWatchlist();

    document.querySelectorAll(".movie-card").forEach(card => {
        if (card.dataset.movieId !== String(movie.id)) return;
        const button = card.querySelector(".save-button");
        if (button) button.textContent = saved ? "+ Watchlist" : "Saved ✓";
    });
}

function renderWatchlist() {
    showMovies(watchlist, watchlistMovies);
}

recommendationForm.addEventListener("submit", async event => {
    event.preventDefault();
    const formData = new FormData(recommendationForm);
    const preferences = {
        mood: formData.get("mood"),
        language: formData.get("language"),
        platform: formData.get("platform"),
    };

    sectionTitle.textContent = "Finding your next movie...";
    resultsSummary.textContent = "Checking movies that match your preferences.";
    recommendationResults.innerHTML = '<p class="empty-message">Finding the perfect match...</p>';

    try {
        const movies = await getRecommendations(preferences);
        sectionTitle.textContent = "Movies picked for you";
        resultsSummary.textContent = `${movies.length} recommendation${movies.length === 1 ? "" : "s"} found`;
        showMovies(movies, recommendationResults);
        document.querySelector(".movie-section").scrollIntoView({ behavior: "smooth" });
    } catch (error) {
        sectionTitle.textContent = "We could not load recommendations";
        resultsSummary.textContent = "Please try again.";
        showError(error, recommendationResults);
    }
});

renderWatchlist();
