import { movies } from './data.js';

/* ───────────────────────────────────────────────
   Helpers
─────────────────────────────────────────────── */
const getUrlParam = (param) => {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(param);
};

const navigateTo = (path) => {
    window.location.assign(path);
};

/* ───────────────────────────────────────────────
   Card & Hero Components
─────────────────────────────────────────────── */
function createCard(movie) {
    const card = document.createElement('div');
    card.className = 'movie-card';
    card.innerHTML = `
        <img src="${movie.poster}" alt="${movie.title}" class="movie-card-poster" loading="lazy">
        <div class="card-overlay">
            <div class="card-title">${movie.title}</div>
            <div class="card-meta">${movie.genre} • ${movie.rating}</div>
        </div>
    `;
    card.onclick = () => navigateTo(`details.html?id=${movie.id}`);
    return card;
}

function createHero(movie) {
    const hero = document.createElement('div');
    hero.className = 'hero fade-in';
    hero.style.height = '80vh';
    hero.style.position = 'relative';
    hero.style.overflow = 'hidden';
    hero.style.display = 'flex';
    hero.style.alignItems = 'flex-end';

    hero.innerHTML = `
        <div style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: -1;">
            <img src="${movie.backdrop}" style="width: 100%; height: 100%; object-fit: cover;" alt="${movie.title}">
            <div style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: linear-gradient(to top, var(--bg-body), transparent 50%), linear-gradient(to right, rgba(0,0,0,0.4), transparent);"></div>
        </div>
        <div class="container" style="padding-bottom: 80px; width: 100%; z-index: 1;">
            <h1 class="slide-up" style="font-size: 4rem; font-weight: 700; margin-bottom: 16px; line-height: 1.1;">${movie.title}</h1>
            <p class="slide-up" style="font-size: 1.2rem; color: var(--text-secondary); max-width: 600px; margin-bottom: 24px; animation-delay: 0.1s;">${movie.description}</p>
            <div class="slide-up" style="display: flex; gap: 16px; animation-delay: 0.2s;">
                <button class="btn btn-primary" onclick="window.location.href='player.html?id=${movie.id}'">Play</button>
                <button class="btn btn-glass" onclick="window.location.href='details.html?id=${movie.id}'">More Info</button>
            </div>
        </div>
    `;
    return hero;
}

/* ───────────────────────────────────────────────
   Home Page Initialization
─────────────────────────────────────────────── */
const initHome = () => {
    const heroContainer = document.getElementById('hero-container');
    const trendingContainer = document.getElementById('trending-row');
    const originalsContainer = document.getElementById('originals-row');

    // ── Hero: pick a random trending movie (or fallback to first one)
    const trendingMovies = movies.filter(m => m.isTrending);
    const featuredMovie = trendingMovies.length > 0
        ? trendingMovies[Math.floor(Math.random() * trendingMovies.length)]
        : movies[0];

    if (heroContainer && featuredMovie) {
        heroContainer.innerHTML = ''; // clear previous content
        heroContainer.appendChild(createHero(featuredMovie));
    }

    // ── Trending Now ── show all trending + fallback to recent ones
    if (trendingContainer) {
        trendingContainer.innerHTML = '';
        const trending = movies.filter(m => m.isTrending);
        if (trending.length === 0) {
            // fallback: show latest 10 if no trending flag
            movies.slice(0, 10).forEach(m => {
                trendingContainer.appendChild(createCard(m));
            });
        } else {
            trending.forEach(movie => {
                trendingContainer.appendChild(createCard(movie));
            });
        }
    }

    // ── Apple Originals ── keep original filter
    if (originalsContainer) {
        originalsContainer.innerHTML = '';
        movies.filter(m => m.isOriginal).forEach(movie => {
            originalsContainer.appendChild(createCard(movie));
        });
    }

    // ── New Section: Telugu / Indian Movies ──
    // Add this to your index.html:
    // <section>
    //     <h2 class="section-title">Telugu Blockbusters</h2>
    //     <div id="telugu-row" class="card-row"></div>
    // </section>

    const teluguContainer = document.getElementById('telugu-row');
    if (teluguContainer) {
        teluguContainer.innerHTML = '';
        movies
            .filter(m => m.id.startsWith('t'))   // all telugu movies have id 't1', 't2', ...
            .forEach(movie => {
                teluguContainer.appendChild(createCard(movie));
            });
    }
};

/* ───────────────────────────────────────────────
   Details Page
─────────────────────────────────────────────── */
const initDetails = () => {
    const movieId = getUrlParam('id');
    const movie = movies.find(m => m.id === movieId);

    if (!movie) {
        document.body.innerHTML = '<div class="container" style="padding-top: 100px;"><h1>Movie not found</h1><a href="index.html">Go Home</a></div>';
        return;
    }

    document.title = `${movie.title} - Apple TV+`;

    const detailsContainer = document.getElementById('movie-details');
    if (detailsContainer) {
        detailsContainer.innerHTML = `
            <div class="hero fade-in" style="height: 60vh; position: relative;">
                <img src="${movie.backdrop}" style="width: 100%; height: 100%; object-fit: cover; mask-image: linear-gradient(to bottom, black 50%, transparent 100%); -webkit-mask-image: linear-gradient(to bottom, black 50%, transparent 100%);" alt="${movie.title}">
                <div style="position: absolute; bottom: 0; left: 0; width: 100%; padding: 40px var(--space-xl);">
                    <div class="container">
                        <h1 style="font-size: 3rem; margin-bottom: 10px;">${movie.title}</h1>
                        <div style="color: var(--text-secondary); margin-bottom: 20px;">
                            ${movie.year} • ${movie.duration} • 
                            <span style="border: 1px solid white; padding: 2px 4px; font-size: 10px; border-radius: 2px;">${movie.rating}</span> • 
                            ${movie.genre}
                        </div>
                        <p style="max-width: 600px; font-size: 1.1rem; line-height: 1.5; margin-bottom: 30px;">${movie.description}</p>
                        <button class="btn btn-primary" onclick="window.location.href='player.html?id=${movie.id}'">
                            Play ${movie.type === 'movie' ? 'Movie' : 'Trailer'}
                        </button>
                    </div>
                </div>
            </div>
            
            <div class="container" style="padding-top: 40px;">
                <h3 class="section-title">Related Content</h3>
                <div class="card-row">
                    ${movies.filter(m => m.id !== movie.id).slice(0, 4).map(m => `
                        <div class="movie-card" onclick="window.location.href='details.html?id=${m.id}'">
                            <img src="${m.poster}" class="movie-card-poster">
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }
};

/* ───────────────────────────────────────────────
   Player Page
─────────────────────────────────────────────── */
const initPlayer = () => {
    const movieId = getUrlParam('id');
    const movie = movies.find(m => m.id === movieId);
    const playerContainer = document.getElementById('player-container');

    if (!movie || !playerContainer) {
        playerContainer.innerHTML = `
            <div style="color: white; text-align: center; padding: 120px 20px; font-family: system-ui, sans-serif;">
                <h2>Content not available</h2>
                <p style="margin: 16px 0;">The selected title could not be loaded.</p>
                <a href="index.html" style="color: #2997ff; text-decoration: none; font-weight: 500;">← Back to Home</a>
            </div>
        `;
        return;
    }

    const embedParams = [
        'autoplay=1',
        'mute=0',
        'controls=1',
        'rel=0',
        'modestbranding=1',
        'showinfo=0',
        'iv_load_policy=3',
        'fs=1'
    ].join('&');

    const embedUrl = `${movie.video}?${embedParams}`;

    playerContainer.innerHTML = `
        <div style="width: 100%; height: 100vh; background: black; position: relative; overflow: hidden;">
            <iframe 
                src="${embedUrl}"
                title="${movie.title} — ${movie.type === 'movie' ? 'Movie' : 'Trailer'}"
                frameborder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowfullscreen
                style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: none;"
            ></iframe>

            <button onclick="history.back()" 
                style="
                    position: absolute;
                    top: 24px;
                    left: 24px;
                    z-index: 100;
                    background: rgba(0,0,0,0.65);
                    color: white;
                    border: none;
                    border-radius: 50%;
                    width: 52px;
                    height: 52px;
                    font-size: 26px;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: background 0.2s;
                "
                onmouseover="this.style.background='rgba(0,0,0,0.85)'"
                onmouseout="this.style.background='rgba(0,0,0,0.65)'"
            >✕</button>

            <div style="
                position: absolute;
                bottom: 48px;
                left: 48px;
                color: white;
                z-index: 50;
                pointer-events: none;
                text-shadow: 0 3px 12px rgba(0,0,0,0.9);
                max-width: 70%;
            ">
                <h2 style="margin: 0; font-size: 2.4rem; font-weight: 600;">${movie.title}</h2>
                <p style="margin: 8px 0 0; font-size: 1.15rem; opacity: 0.88;">
                    ${movie.type === 'movie' ? 'Movie' : 'Trailer'}
                </p>
            </div>
        </div>
    `;
};

/* ───────────────────────────────────────────────
   Router & Scroll Behavior
─────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
    const path = window.location.pathname;

    if (path.includes('details.html')) {
        initDetails();
    } else if (path.includes('player.html')) {
        initPlayer();
    } else {
        initHome();
    }

    // Navbar scroll effect
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                navbar.style.background = 'rgba(20, 20, 20, 0.94)';
                navbar.style.backdropFilter = 'blur(12px)';
                navbar.style.borderBottom = '1px solid rgba(255,255,255,0.08)';
            } else {
                navbar.style.background = 'var(--bg-glass)';
                navbar.style.backdropFilter = 'blur(0)';
                navbar.style.borderBottom = 'none';
            }
        });
    }
});