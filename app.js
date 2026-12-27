const IMAGE_URL = "https://image.tmdb.org/t/p/w500";
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("movie-search");
const trendingMovies = document.getElementById("trending-movies");
const watchlistMovies = document.getElementById("watchlist-movies");
const sectionTitle = document.getElementById("section-title");
const moodButtons = document.querySelector(".mood-button");


let watchlist = [];

try {
    watchlist = JSON.parse(
        localStorage.getItem("findnext-watchlist")
    ) || [];

} catch {
    watchlist = [];

}

let currentMovies = [];

async function getMovies(type, value = "") {
    const params = new URLSearchParams({ type });

    if (type === "search") {
        params.set("quary", value);

    }
    if ( type === "mood") {
        params.set("mood", value);

    }

    const response = await fetch('/api/movies?${params}');

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Could not load movies");

    }

    const data = await response.json();
    return data.results || [];
}

function createMovieCard(movie) {
    const card = document.createElement("article");
    card.className = "movie-card";

    const poster = document.createElement("img");
    poster.className = "movie-poster";
    poster.alt = movie.title;
    poster.loading = "lazy";

    poster.src = movie.poster_path
        ? IMAGE_URL + movie.poster_path
        : "https://placehold.co/500x750/191c26/ffffff?text=No+Poster";

    const info = document.createElement("div");
    info.className = "movie-info";

    const title = document.createElement("h3");
    title.textContent = movie.title;

    const year = createElement("p");
    year.textContent = movie.release_date
    ? movie.release_date.slice(0, 4)
    : "Release date IDK";

      const rating = document.createElement("p");
    rating.className = "movie-rating";
    rating.textContent = `★ ${
        movie.vote_average
            ? movie.vote_average.toFixed(1)
            : "N/A"
    }`;

    const saveButton = document.createElement("button");
    saveButton.className = "save-button";

    function updateButton() {
        const saved = watchlist.some(item => item.id === movie.id);
        saveButton.textContent = saved ? "Saved ✓" : "+ Watchlist";
    }

    updateButton();

    saveButton.addEventListener("click", () => {
        toggleWatchlist(movie);
    });

    info.append(title, year, rating, saveButton);
    card.append(poster, info);

    return card;
}

function showMovies(movies, container) {
    container.innerHTML = "";

    if(!movies.length) {
        const message = document.createElement("p");
        message.className = "empty-message";
        message.textContent = "No movie";
        container.appendChild(message);
        return;

    }

    movies.forEach(movie => {
        container.appendChild(createMovieCard(movie));

    });

}

async function searchMovie(query) {
    if (!query.trim()) return;

    sectionTitle.textContent = ' Results for "${query}"';
    trendingMovies.innerHTML = '<p class="empty-message">Searching....</p>';
    
    try {
        currentMovies = await getMovies("search", query);
        showMovies(currentMovies, trendingMovies);

    } 
    catch (error) {
        showError(error, trendingMovies);
    }
}

async function findByMood(mood)  {
    sectionTitle.textContent = mood;
    trendingMovies.innerHTML = 
    '<p class="empty-message">Finding Movies...</p>';

    try {
        currentMovies = await getMovies("mood", mood);
        showMovies(currentMovies, trendingMovies);

    } catch (error) {
        showError(error, trendingMovies);

    }
}

function toggleWatchlist(movie) {
    const saved = watchlist.some(item => item.id === movie.id);

    if (saved) {
        watchlist = watchlist.filter(item => item.id)
    }
}