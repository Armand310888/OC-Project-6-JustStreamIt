const API_BASE_URL = "http://127.0.0.1:8000/api/v1";

/* =======================================
   FONCTIONS DE COMMUNICATION AVEC L'API
   ======================================= */

// Fonction pour obtenir les données du meilleur film
async function getBestMovie() {
    const response = await fetch(
        `${API_BASE_URL}/titles/?sort_by=-imdb_score,-votes,-avg_vote`
    );

    const data = await response.json();
    const bestMovieSummary = data.results[0];

    const bestMovieSummaryResponse = await fetch(bestMovieSummary.url);
    const bestMovie = await bestMovieSummaryResponse.json();

    return bestMovie;
}

// Fonction pour obtenir la liste des 6 meilleurs film d'une catégorie
async function getBestMovies(category) {
    const movies = [];
    let url = `${API_BASE_URL}/titles/?genre=${category}&sort_by=-imdb_score,-votes,-avg_vote`;

    while (movies.length < 6 && url !== null) {
        const response = await fetch(url);
        const data = await response.json();

        movies.push(...data.results);

        url = data.next;
    }

    const sixBestMoviesSummaries = movies.slice(0, 6);
    
    const sixBestMovies = []

    for (let i = 0; i < sixBestMoviesSummaries.length; i++) {
        const movieSummary = sixBestMoviesSummaries[i];

        const movieResponse = await fetch (movieSummary.url);
        const movie = await movieResponse.json();
        sixBestMovies.push(movie);
    }

    return sixBestMovies
}

/* =======================================
   FONCTIONS D'AFFICHAGE
   ======================================= */

// Fonction pour afficher le contenu du meilleur film dans le HTML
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

/* =======================================
   INITIALISATION DE L'APPLICATION
   ======================================= */

   displayBestMovie();