document.addEventListener("DOMContentLoaded", function () {
    const menuToggle = document.querySelector(".menu-toggle");
    const siteNav = document.querySelector(".site-nav");

    if (!menuToggle || !siteNav) return;

    function closeMenu() {
        menuToggle.classList.remove("is-open");
        siteNav.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Ouvrir le menu");
    }

    menuToggle.addEventListener("click", function () {
        const isOpen = menuToggle.classList.toggle("is-open");
        siteNav.classList.toggle("is-open", isOpen);
        menuToggle.setAttribute("aria-expanded", String(isOpen));
        menuToggle.setAttribute("aria-label", isOpen ? "Fermer le menu" : "Ouvrir le menu");
    });

    siteNav.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", closeMenu);
    });

    window.addEventListener("resize", function () {
        if (window.innerWidth > 900) {
            closeMenu();
        }
    });
});

document.addEventListener("DOMContentLoaded", function () {
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const halo = document.createElement("div");
    halo.className = "cursor-halo";
    halo.setAttribute("aria-hidden", "true");
    document.body.appendChild(halo);

    const position = {
        currentX: window.innerWidth / 2,
        currentY: window.innerHeight / 2,
        targetX: window.innerWidth / 2,
        targetY: window.innerHeight / 2
    };

    let rafId = null;

    function render() {
        position.currentX += (position.targetX - position.currentX) * 0.18;
        position.currentY += (position.targetY - position.currentY) * 0.18;

        halo.style.left = position.currentX + "px";
        halo.style.top = position.currentY + "px";

        rafId = requestAnimationFrame(render);
    }

    function stopRender() {
        if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
    }

    function showHalo(event) {
        position.targetX = event.clientX;
        position.targetY = event.clientY;
        halo.classList.add("is-visible");

        if (!rafId) {
            rafId = requestAnimationFrame(render);
        }
    }

    document.addEventListener("mousemove", showHalo);

    document.addEventListener("mouseout", function (event) {
        if (event.relatedTarget) return;
        halo.classList.remove("is-visible");
        stopRender();
    });

    window.addEventListener("blur", function () {
        halo.classList.remove("is-visible");
        stopRender();
    });
});

document.addEventListener("DOMContentLoaded", function () {
    const galleryItems = Array.from(document.querySelectorAll(".gallery .gallery-item"));
    const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
    const toggleProjectsBtn = document.getElementById("toggleProjectsBtn");
    const defaultVisibleCount = 6;
    const hideDuration = 560;
    const showStagger = 120;

    if (!galleryItems.length || !filterButtons.length || !toggleProjectsBtn) return;

    let activeFilter = "all";
    let expanded = false;
    let animationToken = 0;
    let hasInitializedProjects = false;

    function matchesFilter(item) {
        return activeFilter === "all" || item.dataset.category === activeFilter;
    }

    function getVisibleItemsForState() {
        return galleryItems.filter(matchesFilter).filter(function (item, index) {
            return expanded || index < defaultVisibleCount;
        });
    }

    function updateToggleButton() {
        const matchingItems = galleryItems.filter(matchesFilter);
        const hiddenCount = Math.max(0, matchingItems.length - defaultVisibleCount);
        const shouldShowButton = hiddenCount > 0;

        toggleProjectsBtn.style.display = shouldShowButton ? "inline-block" : "none";
        toggleProjectsBtn.textContent = expanded ? "Afficher moins" : "Afficher plus";
    }

    function updateProjects() {
        animationToken += 1;
        const currentToken = animationToken;
        const nextVisibleItems = getVisibleItemsForState();

        updateToggleButton();

        if (!hasInitializedProjects) {
            galleryItems.forEach(function (item) {
                item.classList.add("is-hidden-by-filter");
                item.classList.remove("is-hiding", "is-entering", "is-visible-card", "hidden-project");
            });

            nextVisibleItems.forEach(function (item) {
                item.classList.remove("is-hidden-by-filter");
                item.classList.add("is-visible-card");
            });

            hasInitializedProjects = true;
            return;
        }

        galleryItems.forEach(function (item) {
            item.classList.remove("hidden-project", "is-entering", "is-visible-card");
            if (!item.classList.contains("is-hidden-by-filter")) {
                item.classList.add("is-hiding");
            }
        });

        window.setTimeout(function () {
            if (currentToken !== animationToken) return;

            galleryItems.forEach(function (item) {
                item.classList.remove("is-hiding", "is-entering", "is-visible-card", "hidden-project");
                item.classList.add("is-hidden-by-filter");
            });

            nextVisibleItems.forEach(function (item, index) {
                item.classList.remove("is-hidden-by-filter");
                item.classList.add("is-entering");

                window.setTimeout(function () {
                    if (currentToken !== animationToken) return;
                    item.classList.add("is-visible-card");
                    item.classList.remove("is-entering");
                }, index * showStagger + 30);
            });
        }, hideDuration);
    }

    filterButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            activeFilter = button.dataset.filter;
            expanded = false;

            filterButtons.forEach(function (item) {
                item.classList.remove("is-active");
            });

            button.classList.add("is-active");
            updateProjects();
        });
    });

    toggleProjectsBtn.addEventListener("click", function () {
        expanded = !expanded;
        updateProjects();
    });

    updateProjects();
});

document.addEventListener("DOMContentLoaded", function () {
    const hero = document.querySelector(".hero");
    const container = document.querySelector(".hero-skills");
    const heroContent = document.querySelector(".hero-content");
    if (!hero || !container) return;

    const skills = [
        "Réalisation de contenus pour les réseaux sociaux",
        "Création de vidéos / Prise de photos sur le terrain",
        "Stratégie de developpement commercial",
        "Création de calendriers éditoriaux",
        "Étude concurrentielle",
        "Plan de communication 360°",
        "Rédaction d'article pour optimiser le SEO"
    ];

    const randomBetween = (min, max) => Math.random() * (max - min) + min;
    const bubbles = skills.map(function (skill) {
        const bubble = document.createElement("div");
        bubble.className = "hero-skill-bubble";
        bubble.textContent = skill;
        container.appendChild(bubble);
        return bubble;
    });

    function applyRandomState(bubble, occupiedZones = []) {
        const heroWidth = hero.clientWidth;
        const heroHeight = hero.clientHeight;
        const bubbleWidth = bubble.offsetWidth || 260;
        const bubbleHeight = bubble.offsetHeight || 80;
        const marginX = Math.max(40, heroWidth * 0.08);
        const marginY = Math.max(36, heroHeight * 0.12);
        const maxX = Math.max(marginX, heroWidth - bubbleWidth - marginX);
        const maxY = Math.max(marginY, heroHeight - bubbleHeight - marginY);
        const contentRect = heroContent ? heroContent.getBoundingClientRect() : null;
        const heroRect = hero.getBoundingClientRect();
        const safeZone = contentRect ? {
            left: Math.max(0, contentRect.left - heroRect.left - 50),
            top: Math.max(0, contentRect.top - heroRect.top - 40),
            right: Math.min(heroWidth, contentRect.right - heroRect.left + 50),
            bottom: Math.min(heroHeight, contentRect.bottom - heroRect.top + 40)
        } : null;

        let x = marginX;
        let y = marginY;
        let attempts = 0;

        do {
            x = randomBetween(marginX, maxX);
            y = randomBetween(marginY, maxY);
            attempts += 1;
        } while (
            attempts < 40 &&
            (
                (
                    safeZone &&
                    x < safeZone.right &&
                    x + bubbleWidth > safeZone.left &&
                    y < safeZone.bottom &&
                    y + bubbleHeight > safeZone.top
                ) ||
                occupiedZones.some(function (zone) {
                    return (
                        x < zone.right &&
                        x + bubbleWidth > zone.left &&
                        y < zone.bottom &&
                        y + bubbleHeight > zone.top
                    );
                })
            )
        );

        const driftX = randomBetween(-18, 18);
        const driftY = randomBetween(-22, 22);
        const duration = Math.round(randomBetween(5200, 6200));

        bubble.style.left = `${x}px`;
        bubble.style.top = `${y}px`;
        bubble.style.setProperty("--bubble-x", `${driftX}px`);
        bubble.style.setProperty("--bubble-y", `${driftY}px`);
        bubble.style.setProperty("--bubble-duration", `${duration}ms`);

        return {
            left: x - 36,
            top: y - 28,
            right: x + bubbleWidth + 36,
            bottom: y + bubbleHeight + 28
        };
    }

    let currentIndex = 0;
    const visibleCount = Math.min(3, bubbles.length);
    const staggerDelay = 850;
    const visibleDuration = 5000;
    const cycleDuration = visibleDuration + staggerDelay * (visibleCount - 1) + 1800;

    function runSequence() {
        const activeBubbles = [];
        const occupiedZones = [];

        for (let i = 0; i < visibleCount; i += 1) {
            const bubble = bubbles[(currentIndex + i) % bubbles.length];
            const zone = applyRandomState(bubble, occupiedZones);
            occupiedZones.push(zone);
            activeBubbles.push(bubble);

            window.setTimeout(function () {
                bubble.classList.add("is-visible");
            }, 120 + i * staggerDelay);

            window.setTimeout(function () {
                bubble.classList.remove("is-visible");
            }, 120 + i * staggerDelay + visibleDuration);
        }

        window.setTimeout(function () {
            currentIndex = (currentIndex + visibleCount) % bubbles.length;
            runSequence();
        }, cycleDuration);
    }

    runSequence();

    window.addEventListener("resize", function () {
        if (bubbles[currentIndex]) {
            applyRandomState(bubbles[currentIndex]);
        }
    });
});

document.addEventListener("DOMContentLoaded", function () {
    const projectImages = Array.from(document.querySelectorAll(".project-image img"));
    if (!projectImages.length) return;
    let currentImageIndex = 0;

    const lightbox = document.createElement("div");
    lightbox.className = "project-lightbox";
    lightbox.setAttribute("aria-hidden", "true");

    const closeButton = document.createElement("button");
    closeButton.className = "project-lightbox-close";
    closeButton.type = "button";
    closeButton.setAttribute("aria-label", "Fermer");
    closeButton.innerHTML = "&times;";

    const lightboxImage = document.createElement("img");
    lightboxImage.className = "project-lightbox-image";
    lightboxImage.alt = "";

    const prevButton = document.createElement("button");
    prevButton.className = "project-lightbox-nav project-lightbox-prev";
    prevButton.type = "button";
    prevButton.setAttribute("aria-label", "Image précédente");
    prevButton.innerHTML = "&#10094;";

    const nextButton = document.createElement("button");
    nextButton.className = "project-lightbox-nav project-lightbox-next";
    nextButton.type = "button";
    nextButton.setAttribute("aria-label", "Image suivante");
    nextButton.innerHTML = "&#10095;";

    lightbox.appendChild(closeButton);
    lightbox.appendChild(prevButton);
    lightbox.appendChild(lightboxImage);
    lightbox.appendChild(nextButton);
    document.body.appendChild(lightbox);

    function closeLightbox() {
        lightbox.classList.remove("is-open");
        lightbox.setAttribute("aria-hidden", "true");
        lightboxImage.removeAttribute("src");
        document.body.classList.remove("lightbox-open");
    }

    function showLightboxImage(index) {
        const normalizedIndex = (index + projectImages.length) % projectImages.length;
        const image = projectImages[normalizedIndex];
        currentImageIndex = normalizedIndex;
        lightboxImage.src = image.currentSrc || image.src;
        lightboxImage.alt = image.alt || "";
    }

    function openLightbox(index) {
        showLightboxImage(index);
        lightbox.classList.add("is-open");
        lightbox.setAttribute("aria-hidden", "false");
        document.body.classList.add("lightbox-open");
    }

    projectImages.forEach(function (image) {
        image.addEventListener("click", function (event) {
            const link = image.closest("a");
            if (link) {
                event.preventDefault();
            }
            openLightbox(projectImages.indexOf(image));
        });
    });

    closeButton.addEventListener("click", closeLightbox);
    prevButton.addEventListener("click", function (event) {
        event.stopPropagation();
        showLightboxImage(currentImageIndex - 1);
    });
    nextButton.addEventListener("click", function (event) {
        event.stopPropagation();
        showLightboxImage(currentImageIndex + 1);
    });

    lightbox.addEventListener("click", function (event) {
        if (event.target === lightbox) {
            closeLightbox();
        }
    });

    document.addEventListener("keydown", function (event) {
        if (!lightbox.classList.contains("is-open")) return;

        if (event.key === "Escape") {
            closeLightbox();
        } else if (event.key === "ArrowLeft") {
            showLightboxImage(currentImageIndex - 1);
        } else if (event.key === "ArrowRight") {
            showLightboxImage(currentImageIndex + 1);
        }
    });
});

document.addEventListener("DOMContentLoaded", function () {
    const relatedCarousels = Array.from(document.querySelectorAll("[data-related-carousel]"));
    if (!relatedCarousels.length) return;

    relatedCarousels.forEach(function (carousel) {
        const track = carousel.querySelector(".related-projects-track");
        const prevButton = carousel.querySelector(".related-projects-prev");
        const nextButton = carousel.querySelector(".related-projects-next");
        const cards = Array.from(carousel.querySelectorAll(".related-project-card"));

        if (!track || !prevButton || !nextButton || !cards.length) return;

        const hideDuration = 520;
        const showStagger = 120;
        let startIndex = 0;
        let animationToken = 0;

        function getVisibleCount() {
            if (window.innerWidth <= 480) return 1;
            if (window.innerWidth <= 768) return 2;
            return 3;
        }

        function getVisibleCards() {
            const visibleCount = Math.min(getVisibleCount(), cards.length);
            const visibleCards = [];

            for (let index = 0; index < visibleCount; index += 1) {
                visibleCards.push(cards[(startIndex + index) % cards.length]);
            }

            return visibleCards;
        }

        function renderVisibleCards() {
            const currentToken = ++animationToken;
            const nextVisibleCards = getVisibleCards();

            cards.forEach(function (card) {
                card.classList.remove(
                    "is-hiding-related",
                    "is-entering-related",
                    "is-visible-related",
                    "is-hidden-related"
                );

                if (!card.classList.contains("is-hidden-related")) {
                    card.classList.add("is-hiding-related");
                }
            });

            window.setTimeout(function () {
                if (currentToken !== animationToken) return;

                cards.forEach(function (card) {
                    card.classList.remove(
                        "is-hiding-related",
                        "is-entering-related",
                        "is-visible-related"
                    );
                    card.classList.add("is-hidden-related");
                });

                nextVisibleCards.forEach(function (card, index) {
                    card.classList.remove("is-hidden-related");
                    card.classList.add("is-entering-related");

                    window.setTimeout(function () {
                        if (currentToken !== animationToken) return;
                        card.classList.add("is-visible-related");
                        card.classList.remove("is-entering-related");
                    }, index * showStagger + 30);
                });
            }, hideDuration);
        }

        function renderInitialCards() {
            const visibleCards = getVisibleCards();

            cards.forEach(function (card) {
                card.classList.remove(
                    "is-hiding-related",
                    "is-entering-related",
                    "is-visible-related"
                );
                card.classList.add("is-hidden-related");
            });

            visibleCards.forEach(function (card) {
                card.classList.remove("is-hidden-related");
                card.classList.add("is-visible-related");
            });
        }

        prevButton.addEventListener("click", function () {
            startIndex = (startIndex - 1 + cards.length) % cards.length;
            renderVisibleCards();
        });

        nextButton.addEventListener("click", function () {
            startIndex = (startIndex + 1) % cards.length;
            renderVisibleCards();
        });

        window.addEventListener("resize", renderInitialCards);
        renderInitialCards();
    });
});
