/* =======================================
   CONSTANTES
   ======================================= */

const API_BASE_URL = "http://127.0.0.1:8000/api/v1";
const MOVIE_SORT_ORDER = "-imdb_score,-votes,-avg_vote";
const DEFAULT_MOVIE_IMAGE = "assets/images/posterdefault.png";

const MOVIE_SECTIONS = [
    {
        category: "action",
        title: "Action",
        containerId: "top-rated-movies-cat1",
        titleId: "category-1-title",
    },
    {
        category: "comedy",
        title: "Comédie",
        containerId: "top-rated-movies-cat2",
        titleId: "category-2-title",
    },
];

const DEFAULT_EXCLUDED_CATEGORIES = [ 
    "adult",
    ...MOVIE_SECTIONS.map(section => section.category),
];

let lastFocusedElement = null;

/* =======================================
   UTILITAIRES
   ======================================= */

/**
 * Configure l’image d’un film et prévoit une affiche de remplacement
 * si l’image distante ne peut pas être chargée.
 */
function setMovieImage(imageElement, movie) {
    imageElement.src = movie.image_url;
    imageElement.alt = `Affiche du film ${movie.title}`;
    imageElement.title = `Affiche du film ${movie.title}`;

    imageElement.addEventListener(
        "error", 
        () => {
        imageElement.src = DEFAULT_MOVIE_IMAGE;
        imageElement.alt = `Affiche indisponible pour ${movie.title}`;
        imageElement.title = `Affiche indisponible pour ${movie.title}`;
        },
        { once: true }
    );
}

/**
 * Retourne le symbole associé à un code de devise.
 */
function getCurrencySymbol(budgetCurrency) {
    const symbols = {
        USD: "$",
        EUR: "€",
        GBP: "£",
        JPY: "¥",
        INR: "₹",
        KRW: "₩",
        CNY: "¥",
    };

    if (!budgetCurrency) {
        return "";
    }

    return symbols[budgetCurrency];
}

/**
 * Formate un montant de recettes en milliers, millions, ou milliards.
 */
function formatGrossIncome(amount) {
    if (amount == null) {
        return "N/A";
    }

    if (amount >= 1_000_000_000) {
    return `${(amount / 1_000_000_000).toFixed(1)}b`;
    }

    if (amount >= 1_000_000) {
        return `${(amount / 1_000_000).toFixed(1)}m`;
    }

    if (amount >= 1_000) {
        return `${(amount / 1_000).toFixed(1)}k`;
    }
}


/* =======================================
   FONCTIONS DE COMMUNICATION AVEC L'API
   ======================================= */

/**
 * Récupère les détails complets d’un film à partir de son URL.
 */
async function getMovieDetails(movieUrl) {
    const response = await fetch(movieUrl);

    if (!response.ok) {
        throw new Error(
            `Impossible de récupérer les détails du film : ${response.status}`
        );
    }

    return response.json();
}   

/**
 * Récupère les meilleurs films, avec ou sans filtre par catégorie.
 */
async function getBestMovies(category = "", limit = 6) {
    const movies = [];

    let url = `${API_BASE_URL}/titles/?sort_by=${MOVIE_SORT_ORDER}`

    if (category !== "") {
        url += `&genre=${category}`
    };

    while (movies.length < limit && url !== null) {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(
                `Impossible de récupérer les films: ${response.status}`
            );
        }

        const data = await response.json();

        movies.push(...data.results);
        url = data.next;
    }

    const selectedMovies = movies.slice(0, limit);

    // retourne un tableau avec les détails de chaque film
    return Promise.all(
        selectedMovies.map(movie => getMovieDetails(movie.url))
    );
}

/**
 * Récupère le film le mieux noté.
 */
async function getBestMovie() {
    const bestMovies = await getBestMovies("", 1);

    return bestMovies[0];
}

/**
 * Récupère tous les genres disponibles dans l’API.
 */
async function getCategories() {
    const categories = [];
    
    let url = `${API_BASE_URL}/genres/`;
    
    while (url !== null) {
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(
                `Impossible de récupérer les genres :${response.status}`
            );
        };

        const data = await response.json();

        categories.push(...data.results);  
        url = data.next;
    }

    return categories;
}

/* =======================================
   CREATION DES ELEMENTS DU DOM
   ======================================= */

/**
 * Crée une carte représentant un film.
 */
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
    button.type = "button";
    button.classList.add("movie-details-button");
    button.textContent = "Détails";
    button.setAttribute(
        "aria-label", 
        `Afficher les détails du film ${movie.title}`
    )

    button.addEventListener("click", (event) => {
        displayMovieDetails(movie, event.currentTarget);
    });

    overlay.appendChild(title);
    overlay.appendChild(button);

    card.appendChild(image);
    card.appendChild(overlay);

    return card;
}

/**
 * Crée une option de sélection pour une catégorie.
 */
function createCategoryOption(category) {
    const option = document.createElement("option");

    option.value = category.name.toLowerCase();
    option.textContent = category.name;

    return option;
}

/* =======================================
   RENDU DANS LE DOM
   ======================================= */

/**
 * Insère les cartes des films dans un conteneur existant.
 */
function renderMovieCards(movies, container) {
    const cards = movies.map(createMovieCard);

    container.classList.add("movie-grid");
    container.replaceChildren(...cards);
}

/**
 * Affiche le contenu du meilleur film dans le squelette HTML existant.
 */
async function displayBestMovie() {
    const bestMovie = await getBestMovie();

    const titleElement = document.getElementById("best-movie-title");
    const descriptionElement = document.getElementById("best-movie-description");
    const imageElement = document.getElementById("best-movie-image");
    const detailsButton = document.getElementById("best-movie-details-button");

    titleElement.textContent = bestMovie.title;
    descriptionElement.textContent = bestMovie.description;
    setMovieImage(imageElement, bestMovie);

    detailsButton.addEventListener("click", (event) => {
        displayMovieDetails(bestMovie, event.currentTarget);
    });
}


/**
 * Affiche uniquement les cartes d’une catégorie dans un conteneur.
 */
async function displayMovieCards(category, containerId) {
    const movies = await getBestMovies(category);
    const container = document.getElementById(containerId);

    renderMovieCards(movies, container);
}


/**
 * Affiche une section complète comprenant un titre et une grille.
 */
async function displayMovieSection({
    category,
    title,
    containerId,
    titleId,
}) {
    const titleElement = document.getElementById(titleId);

    titleElement.textContent = title;

    await displayMovieCards(category, containerId)
}

/**
 * Remplit le sélecteur avec les catégories reçues.
 *
 * La fonction renvoie le nom de la catégorie sélectionnée par défaut.
 */
function populateCategorySelector(categories) {
    const select = document.getElementById("category-select");

    const sortedCategories = [...categories].sort(
        (categoryA, categoryB) =>
            categoryA.name.localeCompare(categoryB.name)
    );

    const options = sortedCategories.map(createCategoryOption);

    select.replaceChildren(...options);

    const defaultCategory = sortedCategories.find(
        category =>
            !DEFAULT_EXCLUDED_CATEGORIES.includes(category.name.toLowerCase())
    );

    if (defaultCategory) {
        select.value = defaultCategory.name.toLowerCase();
    }

    return select.value;
}

/**
 * Affiche les détails d’un film dans la fenêtre modale.
 */
function displayMovieDetails (movie, triggerElement) {
    const title = document.getElementById("modal-movie-title");
    const yearAndGenres = document.getElementById("modal-movie-year-genres");
    const durationAndCountries = document.getElementById("modal-movie-duration-countries");
    const score = document.getElementById("modal-movie-score");
    const incomes = document.getElementById("modal-movie-incomes");
    const directors = document.getElementById("modal-movie-directors");
    const image = document.getElementById("modal-movie-image");
    const description = document.getElementById("modal-movie-description");
    const actors = document.getElementById("modal-movie-actors");

    title.textContent = movie.title;

    yearAndGenres.textContent = 
        `${movie.year} - ${movie.genres.join(", ")}`;

    durationAndCountries.textContent = 
        `${movie.duration} minutes (${movie.countries.join(" / ")})`;

    score.textContent = 
        `IMDB score: ${movie.imdb_score}/10`;
    
    incomes.textContent = 
        `Recettes au box-office: ${getCurrencySymbol(movie.budget_currency)}${formatGrossIncome(movie.worldwide_gross_income)}`;

    directors.textContent = movie.directors.join(", ");

    setMovieImage(image, movie);

    description.textContent = movie.long_description;

    actors.textContent = movie.actors.join(", ");

    openModal(triggerElement)
}
/*
 * Ferme la fenêtre modale lorsque l'utilisateur appuie sur Échap.
 */
function handleModalKeydown(event) {
    if (event.key === "Escape") {
        closeModal();
    }
}

/**
 * Ouvre la fenêtre modale et déplace le focus dans celle-ci.
 */
function openModal(triggerElement) {
    lastFocusedElement = triggerElement;

    const modal = document.getElementById("modal-window");
    const modalTitle = document.getElementById("modal-movie-title");

    modal.classList.remove("hidden");
    modal.setAttribute("aria-hidden", "false");

    document.addEventListener("keydown", handleModalKeydown);

    modalTitle.focus();
}

/**
 * Ferme la fenêtre modale et rend le focus à l’élément déclencheur.
 */
function closeModal() {
    const modal = document.getElementById("modal-window");

    modal.classList.add("hidden");
    modal.setAttribute("aria-hidden", "true");

    document.removeEventListener("keydown", handleModalKeydown);

    lastFocusedElement?.focus();
}

/* =======================================
   GESTION DES EVENEMENTS
   ======================================= */

/**
 * Initialise le changement de catégorie de la section « Autres ».
 */
function initCategorySelector() {
    const select = document.getElementById("category-select");

    select.addEventListener("change", event => {
        const selectedCategory = event.target.value;

        displayMovieCards(
            selectedCategory,
            "top-rated-movies-other"
        );
    });
}

/**
 * Affiche ou masque les films supplémentaires d’une section
 * et met à jour le texte du bouton.
 */
function handleToggleButtonClick (event) {
    const toggleButton = event.currentTarget;
    const movieSection = toggleButton.closest("section");
    const movieGrid = movieSection.querySelector(".movie-grid");
    const isExpanded = movieGrid.classList.toggle("expanded");

    toggleButton.setAttribute("aria-expanded", isExpanded);

    if (isExpanded) {
        toggleButton.textContent = "Voir moins";
    } else {
        toggleButton.textContent = "Voir plus";
    };
}

/**
 * Initialise les boutons permettant d’afficher ou de masquer
 * les films supplémentaires.
 */
function initToggleButtons () {
    const toggleButtons = document.querySelectorAll(".toggle-movies-button");

    for (const toggleButton of toggleButtons) {
        toggleButton.addEventListener("click", handleToggleButtonClick);            
    }
}

/**
 * Initialise la fermeture de la fenêtre modale.
 */
function initModal() {
    const modal = document.getElementById("modal-window");
    const closeButton = document.getElementById("modal-close-button");

    closeButton.addEventListener("click", closeModal);

    modal.addEventListener("click", event => {
        if (event.target === modal) {
            closeModal();
        }
    });
}

/* =======================================
   INITIALISATION DE L'APPLICATION
   ======================================= */

/**
 * Initialise l’application et charge les contenus nécessaires.
 */
async function initApp() {
    try {
        // Lance tous les appels en même temps, et non séquentiellement.
        await Promise.all([
            // Chargement de la section "Meilleur film".
            displayBestMovie(),
            
            // Chargement de la section "Meilleurs films".
            displayMovieCards(
                "",
                "top-rated-movies-all"
            ),

            // Chargement des sections "Action" et "Comédie".
            ...MOVIE_SECTIONS.map(section => displayMovieSection(section)),
        ]);

        const categories = await getCategories();

        // Remplit le sélecteur et désigne la catégorie par défaut.
        const defaultCategory = populateCategorySelector(categories);

        // Rend le sélecteur interactif.
        initCategorySelector();

        initModal();

        // Charge les films de la catégorie par défaut, si elle existe.
        if (defaultCategory) {
            await displayMovieCards(
                defaultCategory,
                "top-rated-movies-other"
            );
        }

        initToggleButtons();

    } catch (error) {
        console.error(
            "Erreur lors de l'initialisation de l'application :",
            error
        );
    }
}

initApp();

