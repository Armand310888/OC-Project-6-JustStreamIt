const API_BASE_URL = "http://127.0.0.1:8000/api/v1";
const MOVIE_SORT_ORDER = "-imdb_score,-votes,-avg_vote";

/* =======================================
   FONCTIONS DE COMMUNICATION AVEC L'API
   ======================================= */

// Fonction pour obtenir les détails d'un film à partir de son URL
async function getMovieDetails(movieUrl) {
    const response = await fetch(movieUrl);
    return await response.json();
}   

// Fonction pour obtenir les meilleurs films, avec ou sans catégorie
async function getBestMovies(category = "", limit = 6) {
    const movies = []

    let url = `${API_BASE_URL}/titles/?sort_by=${MOVIE_SORT_ORDER}`

    if (category !== "") {
        url += `&genre=${category}`
    };

    while (movies.length < limit && url !== null) {
        const response = await fetch(url);
        const data = await response.json();

        movies.push(...data.results);

        url = data.next
    }

    const moviesSummaries = movies.slice(0, limit);
    const detailedMovies = [];

    for (const movieSummary of moviesSummaries) {
        const movie = await getMovieDetails(movieSummary.url);
        detailedMovies.push(movie);
    }

    return detailedMovies;
}

// Fonction pour obtenir les données du meilleur film
async function getBestMovie() {
    const bestMovies = await getBestMovies("", 1);
    return bestMovies[0];
}

/* =======================================
   FONCTIONS DE CREATION DU DOM
   ======================================= */

// Fonction pour créer une carte de films
function createMovieCard(movie) {
    const card = document.createElement("article");
    card.classList.add("movie-card");

    const image = document.createElement("img");
    image.src = movie.image_url;
    image.alt = `Affiche du film ${movie.title}`;

    const overlay = document.createElement("div");
    overlay.classList.add("movie-overlay");

    const title = document.createElement("h3");
    title.textContent = movie.title;

    const button = document.createElement("button");
    button.classList.add("movie-details-button");
    button.textContent = "Détails";

    overlay.appendChild(title);
    overlay.appendChild(button);

    card.appendChild(image);
    card.appendChild(overlay);

    return card;
}

/* =======================================
   FONCTIONS D'AFFICHAGE
   ======================================= */

// Fonction pour afficher le contenu du meilleur film
async function displayBestMovie() {
    const bestMovie = await getBestMovie();

    const titleElement = document.getElementById("best-movie-title");
    const descriptionElement = document.getElementById("best-movie-description");
    const imageElement = document.getElementById("best-movie-image");

    titleElement.textContent = bestMovie.title;
    descriptionElement.textContent = bestMovie.description;
    imageElement.src = bestMovie.image_url;
    imageElement.alt = `Affiche du film ${bestMovie.title}`;
    imageElement.title = `Affiche du film ${bestMovie.title}`;
}

// Affichage des 6 meilleurs films, toutes catégories confondues
async function displayTopRatedMovies() {
    const movies = await getBestMovies();

    const container = document.getElementById("top-rated-movies");

    for (const movie of movies) {
        const card = createMovieCard(movie);
        container.appendChild(card);
    }
}

/* =======================================
   INITIALISATION DE L'APPLICATION
   ======================================= */

   displayBestMovie();
   displayTopRatedMovies();

   