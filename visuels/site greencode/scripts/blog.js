document.addEventListener("DOMContentLoaded", function() {
    const blogContainer = document.getElementById('blog-container');
    const loadMoreButton = document.getElementById('load-more');
    const loadLessButton = document.getElementById('load-less');
    const modal = document.createElement('div');
    modal.classList.add('modal');
    modal.innerHTML = `
        <div class="modal-content">
            <span class="close">&times;</span>
            <h2 id="modal-title"></h2>
            <p id="modal-date"></p>
            <img id="modal-image" src="" alt="" style="max-width: 100%; margin-bottom: 15px;">
            <div id="modal-content"></div>
        </div>
    `;
    document.body.appendChild(modal);

    const modalTitle = document.getElementById('modal-title');
    const modalDate = document.getElementById('modal-date');
    const modalImage = document.getElementById('modal-image');
    const modalContent = document.getElementById('modal-content');
    const modalClose = modal.querySelector('.close');

    const articles = [
        {
            title: "L'Écologie au Cœur du Développement : Construire un Avenir Durable",
            content: [
                "L'écologie et le développement sont deux piliers essentiels de notre société contemporaine, souvent perçus comme des domaines distincts. Cependant, ces deux sphères sont étroitement liées et interdépendantes. Alors que le développement économique cherche à améliorer la qualité de vie des individus, l'écologie s'efforce de préserver les ressources naturelles et l'équilibre fragile de notre planète. Dans cet article, nous explorerons comment ces deux forces convergent pour façonner un avenir durable.",
                "Le développement économique a historiquement été synonyme de progrès, de création de richesse et d'amélioration des conditions de vie. Cependant, cette croissance s'est souvent accompagnée d'une exploitation non durable des ressources naturelles, de la dégradation de l'environnement et du changement climatique. L'urbanisation rapide, l'industrialisation et la consommation excessive de combustibles fossiles ont conduit à une augmentation alarmante des émissions de gaz à effet de serre et à une déforestation massive, menaçant la biodiversité et les écosystèmes vitaux."
            ],
            date: "10 Juin 2024",
            image: "./assets/blog-eco.png"
        },
        {
            title: "Découvrez le langage HTML : La Fondation du Web Moderne",
            content: [
                "Si vous avez déjà navigué sur Internet, vous avez interagi avec HTML, même sans le savoir. L'HyperText Markup Language (HTML) est le pilier du World Wide Web moderne. Conçu pour structurer le contenu des pages web, HTML joue un rôle crucial dans la présentation et l'organisation de l'information en ligne.",
                "Qu'est-ce que HTML ?",
                "HTML est un langage de balisage utilisé pour créer des pages web. Son rôle principal est de définir la structure logique d'un document en utilisant différentes balises et éléments. Chaque élément HTML représente une partie spécifique du contenu, comme des titres, des paragraphes, des images ou des liens."
            ],
            date: "9 Juin 2024",
            image: "./assets/blog-html.jpg"
        },
        {
            title: "Explorez CSS : L'Art de la Mise en Forme sur le Web",
            content: [
                "CSS, ou Cascading Style Sheets, est le langage utilisé pour styliser et mettre en forme les pages web. Alors que HTML fournit la structure du contenu, CSS offre le contrôle sur la présentation visuelle, permettant aux développeurs de créer des sites web esthétiques et dynamiques.",
                "Qu'est-ce que CSS ?",
                "CSS est un langage de feuilles de style utilisé pour définir l'apparence des éléments HTML sur une page web. Plutôt que d'ajouter des styles directement dans le code HTML, les développeurs utilisent CSS pour séparer la structure du contenu de sa présentation visuelle."
            ],
            date: "8 Juin 2024",
            image: "./assets/blog-css.jpeg"
        },
        {
            title: "Plongez dans le Monde de JavaScript : La Langue de l'Interactivité Web",
            content: [
                "JavaScript est un langage de programmation polyvalent largement utilisé pour créer des expériences interactives sur le Web. De l'animation de pages web à la création d'applications web complexes, JavaScript offre une puissance et une flexibilité inégalées dans le domaine du développement web.",
                "Qu'est-ce que JavaScript ?",
                "JavaScript est un langage de programmation de haut niveau, interprété et orienté objet, principalement utilisé dans les navigateurs web pour ajouter de l'interactivité aux pages web. Contrairement à HTML et CSS, qui se concentrent respectivement sur la structure et la présentation, JavaScript permet de créer des fonctionnalités dynamiques et réactives."
            ],
            date: "7 Juin 2024",
            image: "./assets/blog-js.png"
        },
        {
            title: "Explorez PHP : Le Langage Dynamique des Sites Web Interactifs",
            content: [
                "PHP est un langage de script côté serveur largement utilisé pour le développement web. Conçu pour générer du contenu dynamique, interagir avec les bases de données et gérer les sessions utilisateur, PHP est un outil puissant pour la création de sites web interactifs et évolutifs.",
                "Qu'est-ce que PHP ?",
                "PHP, acronyme de \"Hypertext Preprocessor\", est un langage de script open source spécialement conçu pour le développement web. Il est exécuté côté serveur, ce qui signifie que le code PHP est interprété sur le serveur web avant d'être envoyé au navigateur de l'utilisateur. Cela permet à PHP de générer du contenu dynamique en fonction des requêtes utilisateur."
            ],
            date: "6 Juin 2024",
            image: "./assets/blog-php.jpg"
        },
        {
            title: "Découvrez MySQL : La Puissance de la Gestion de Bases de Données Relationnelles",
            content: [
                "MySQL est l'un des systèmes de gestion de bases de données relationnelles les plus populaires au monde. Connu pour sa fiabilité, sa performance et sa facilité d'utilisation, MySQL est largement utilisé dans le développement web pour stocker et gérer efficacement les données.",
                "Qu'est-ce que MySQL ?",
                "MySQL est un système de gestion de bases de données relationnelles (SGBDR) open source, développé initialement par MySQL AB, puis acquis par Oracle Corporation. Il est basé sur le langage de requête structuré SQL (Structured Query Language), ce qui le rend compatible avec un large éventail d'applications et de technologies web."
            ],
            date: "5 Juin 2024",
            image: "./assets/blog-mysql.png"
        }
    ];

    let articlesToShow = 2; // Nombre d'articles à afficher initialement

    function loadArticles() {
        blogContainer.innerHTML = ''; // Clear current articles
        for (let i = 0; i < articlesToShow && i < articles.length; i++) {
            const article = articles[i];
            const articleElement = document.createElement('div');
            articleElement.classList.add('blog-post');
            let contentHTML = '';
            article.content.forEach(paragraph => {
                contentHTML += `<p>${paragraph}</p>`;
            });
            articleElement.innerHTML = `
                <img src="${article.image}" alt="${article.title}">
                <h2>${article.title}</h2>
                <p class="date">${article.date}</p>
                <button class="btn-see-more" data-index="${i}">Voir plus</button>
            `;
            blogContainer.appendChild(articleElement);
        }
    }

    loadMoreButton.addEventListener('click', function() {
        articlesToShow += 2; // Charger 2 articles de plus
        if (articlesToShow >= articles.length) {
            loadMoreButton.style.display = 'none'; // Masquer le bouton si tous les articles sont affichés
        }
        loadLessButton.style.display = 'inline-block'; // Afficher le bouton "Voir moins"
        loadArticles();
    });

    loadLessButton.addEventListener('click', function() {
        articlesToShow -= 2; // Réduire de 2 articles
        if (articlesToShow <= 2) {
            articlesToShow = 2; // Ne pas permettre d'aller en dessous de 2 articles
            loadLessButton.style.display = 'none'; // Masquer le bouton "Voir moins" si seulement 2 articles sont affichés
        }
        loadMoreButton.style.display = 'inline-block'; // Réafficher le bouton "Voir plus"
        loadArticles();
    });

    blogContainer.addEventListener('click', function(event) {
        if (event.target.classList.contains('btn-see-more')) {
            const index = event.target.getAttribute('data-index');
            const article = articles[index];
            modalTitle.innerText = article.title;
            modalDate.innerText = article.date;
            modalImage.src = article.image;
            modalContent.innerHTML = ''; // Clear modal content
            article.content.forEach(paragraph => {
                const p = document.createElement('p');
                p.textContent = paragraph;
                modalContent.appendChild(p);
            });
            modal.style.display = 'block';
        }
    });

    modalClose.addEventListener('click', function() {
        modal.style.display = 'none';
    });

    window.addEventListener('click', function(event) {
        if (event.target == modal) {
            modal.style.display = 'none';
        }
    });

    loadArticles(); // Charger les articles initiaux

    // Masquer le bouton "Voir moins" au chargement initial si moins de 2 articles
    if (articlesToShow <= 2) {
        loadLessButton.style.display = 'none';
    }
});
