const API_BASE_URL = "http://127.0.0.1:8000/api/v1";
const MOVIE_SORT_ORDER = "-imdb_score,-votes,-avg_vote";
const DEFAULT_MOVIE_IMAGE = "../assets/images/posterdefault.png";
const DEFAULT_EXCLUDED_CATEGORIES = ["Action", "Comedy", "Adult"];

function setMovieImage(imageElement, movie) {
    imageElement.src = movie.image_url;
    imageElement.alt = `Affiche du film ${movie.title}`;
    imageElement.title = `Affiche du film ${movie.title}`;

    imageElement.addEventListener("error", () => {
        imageElement.src = DEFAULT_MOVIE_IMAGE;
        imageElement.alt = `Affiche indisponible pour ${movie.title}`;
        imageElement.title = `Affiche indisponible pour ${movie.title}`;
    });
}

/* =======================================
   FONCTIONS DE COMMUNICATION AVEC L'API
   ======================================= */

// Récupère les détails d'un film à partir de son URL
async function getMovieDetails(movieUrl) {
    const response = await fetch(movieUrl);
    return await response.json();
}   

// Récupère la liste des meilleurs films, avec ou sans catégorie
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

// Récupère les données du meilleur film
async function getBestMovie() {
    const bestMovies = await getBestMovies("", 1);
    return bestMovies[0];
}

// Récupère la liste des genres
async function getCategories() {
    let url = `${API_BASE_URL}/genres/`;
    
    const categories = [];

    while (url !== null) {
        const response = await fetch(url);
        const data = await response.json();

        categories.push(...data.results);  

        url = data.next
    }

    return categories
}

/* =======================================
   FONCTIONS DE CREATION DU DOM
   ======================================= */

// Crée une carte de films
function createMovieCard(movie) {
    const card = document.createElement("article");
    card.classList.add("movie-card");

    const image = document.createElement("img");
    setMovieImage(image, movie);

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

function createCategorySelector(categories) {
    const select = document.getElementById("genre");

    select.innerHTML = "";

    const sortedCategories = [...categories];
    sortedCategories.sort((a, b) => a.name.localeCompare(b.name));

    for (const category of sortedCategories) {
        const option = document.createElement("option");
        option.textContent = category.name;
        option.value = category.name;

        select.appendChild(option);
    }

    const defaultCategory = sortedCategories.find(
        category => !DEFAULT_EXCLUDED_CATEGORIES.includes(category.name)
    );

    if (defaultCategory) {
        select.value = defaultCategory.name;
    }

    displayMovieCards(select.value, "top-rated-movies-other");
}

function initCategorySelector() {
    const select = document.getElementById("genre");

    select.addEventListener("change", (event) => {
        displayMovieCards(event.target.value, "top-rated-movies-other");
    });
}



/* =======================================
   FONCTIONS D'AFFICHAGE
   ======================================= */

// Affiche le contenu du meilleur film
async function displayBestMovie() {
    const bestMovie = await getBestMovie();

    const titleElement = document.getElementById("best-movie-title");
    const descriptionElement = document.getElementById("best-movie-description");
    const imageElement = document.getElementById("best-movie-image");

    titleElement.textContent = bestMovie.title;
    descriptionElement.textContent = bestMovie.description;
    setMovieImage(imageElement, bestMovie)
}

// Affiche les cartes des 6 meilleurs films d'une catégorie ou non
async function displayMovieSection(
    category = "", 
    containerId = "top-rated-movies",
    sectionTitleText = "Films les mieux notés"
) {
    const movies = await getBestMovies(category);
    const container = document.getElementById(containerId);

    container.innerHTML = "";

    const sectionTitle = document.createElement("h2");
    sectionTitle.textContent = sectionTitleText;
    container.appendChild(sectionTitle);

    const div = document.createElement("div");
    div.classList.add("movie-grid");
    container.appendChild(div);

    for (const movie of movies) {
        const card = createMovieCard(movie);
        div.appendChild(card)
    }
}

// Affiche des cartes de films
async function displayMovieCards(category, containerId) {
    const movies = await getBestMovies(category);
    const div = document.getElementById(containerId);

    div.innerHTML = "";
    div.classList.add("movie-grid");

    for (const movie of movies) {
        const card = createMovieCard(movie);
        div.appendChild(card)
    }
}

/* =======================================
   INITIALISATION DE L'APPLICATION
   ======================================= */
async function initApp() {
    // Génère le contenu de la section "MeilleurFilm"
    displayBestMovie();

    // Génère le contenu de la section "Films les mieux notés"
    displayMovieSection();

    // Génère le contenu de la section "Catégorie 1"
    displayMovieSection("action", "top-rated-movies-cat1", "Action");

    // Génère le contenu de la section "Catégorie 2"
    displayMovieSection("comedy", "top-rated-movies-cat2", "Comédie");

    // Génère le sélecteur de catégories de films 
    // et les films d'une catégorie par défaut, dans la section "Autres"
    const categories = await getCategories();
    createCategorySelector(categories);
    initCategorySelector();
};

initApp();

