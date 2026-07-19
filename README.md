# JustStreamIt

JustStreamIt est une application web développée dans le cadre du parcours **Développeur d'application Python** d'OpenClassrooms.

L'application permet de consulter les meilleurs films disponibles à partir d'une API REST et d'afficher leurs informations détaillées dans une fenêtre modale. L'interface est entièrement réalisée en **HTML, CSS et JavaScript vanilla**, sans framework.

---

## Fonctionnalités

* Affichage du film le mieux noté, toutes catégories confondues.
* Affichage des meilleurs films toutes catégories confondues.
* Affichage des meilleurs films de deux catégories prédéfinies.
* Sélection dynamique d'une catégorie supplémentaire via une liste déroulante.
* Affichage des détails d'un film dans une fenêtre modale.
* Interface responsive (mobile, tablette et desktop).
* Navigation clavier et prise en compte des principaux critères d'accessibilité.

---

## Technologies utilisées

* HTML5
* CSS3
* JavaScript (ES2022)
* API OpenClassrooms Movies

---

## Installation

### 1. Cloner le dépôt

```bash
git clone <[URL_DU_DEPOT](https://github.com/Armand310888/OC-Project-6-JustStreamIt.git)>
cd JustStreamIt
```

### 2. Installer et lancer l'API

L'application nécessite l'API OpenClassrooms disponible à l'adresse :

https://github.com/OpenClassrooms-Student-Center/OCMovies-API-EN-FR

Suivre les instructions du dépôt afin de :

* créer un environnement virtuel ;
* installer les dépendances ;
* initialiser la base de données ;
* lancer le serveur.

Par défaut, l'application communique avec l'API à l'adresse :

```
http://127.0.0.1:8000/api/v1/
```

### 3. Lancer l'application

Ouvrir le projet avec Visual Studio Code puis lancer un serveur local (par exemple avec l'extension **Live Server**).

L'application est alors accessible depuis votre navigateur.

---

## Structure du projet

```
JustStreamIt/
│
├── assets/
│   ├── images/
│   └── logos/
│
├── css/
│   └── style.css
│
├── js/
│   └── main.js
│
└── index.html
```

---

## Fonctionnement

Au chargement de la page, l'application :

* récupère les meilleurs films via l'API ;
* affiche le meilleur film ;
* affiche plusieurs sections de films ;
* récupère la liste des catégories disponibles ;
* initialise la fenêtre modale et les interactions utilisateur.

Les appels indépendants sont exécutés en parallèle grâce à `Promise.all()` afin d'améliorer les performances de chargement.

---

## Accessibilité

Le projet met en œuvre plusieurs bonnes pratiques d'accessibilité :

* navigation complète au clavier ;
* fermeture de la modale avec la touche **Échap** ;
* retour du focus vers l'élément déclencheur lors de la fermeture de la modale ;
* indicateurs de focus visibles ;
* utilisation des attributs ARIA (`aria-modal`, `aria-labelledby`, `aria-expanded`, `aria-controls`, `aria-hidden`, etc.) ;
* textes alternatifs pour les images.

---

## Responsive Design

L'interface est adaptée à trois formats :

* Mobile
* Tablette
* Desktop

Les mises en page sont réalisées à l'aide de **Flexbox** et **CSS Grid**.

---

## Auteur

Projet réalisé par **Armand de la Porte** dans le cadre de la formation **Développeur d'application Python** d'OpenClassrooms.
