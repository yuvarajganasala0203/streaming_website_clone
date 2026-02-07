import { CONFIG } from './config.js';

const fetchData = async (endpoint, params = {}) => {
    const url = new URL(`${CONFIG.API_BASE_URL}${endpoint}`);
    url.searchParams.append('api_key', CONFIG.API_KEY);
    Object.keys(params).forEach(key => url.searchParams.append(key, params[key]));

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('Network response was not ok');
        return await response.json();
    } catch (error) {
        console.error('API Fetch Error:', error);
        return null;
    }
};

// Map TMDB result to our app's internal format
const mapMovie = (m) => ({
    id: String(m.id),
    title: m.title || m.name, // TMDB uses 'name' for TV shows
    description: m.overview,
    rating: m.vote_average ? m.vote_average.toFixed(1) : 'NR',
    genre: 'Drama', // simplified, as genres come as IDs
    duration: '2h', // TMDB doesn't give duration in list view
    year: (m.release_date || m.first_air_date || '').split('-')[0],
    poster: m.poster_path ? `${CONFIG.IMAGE_SMALL_URL}${m.poster_path}` : 'https://via.placeholder.com/500x750',
    backdrop: m.backdrop_path ? `${CONFIG.IMAGE_BASE_URL}${m.backdrop_path}` : 'https://via.placeholder.com/1920x1080',
    video: '', // We'll need a separate call for video or use a search fallback
    isOriginal: false, // logic can be added
    isTrending: true,
    maturity: m.adult ? '18+' : '13+',
    type: m.title ? 'movie' : 'series'
});

export const api = {
    getTrending: async (page = 1) => {
        const data = await fetchData('/trending/all/day', { page });
        return data ? data.results.map(mapMovie) : [];
    },

    getTopRated: async (page = 1) => {
        const data = await fetchData('/movie/top_rated', { page });
        return data ? data.results.map(mapMovie) : [];
    },

    getActionMovies: async (page = 1) => {
        const data = await fetchData('/discover/movie', { page, with_genres: 28 });
        return data ? data.results.map(mapMovie) : [];
    },

    getHindiMovies: async (page = 1) => {
        const data = await fetchData('/discover/movie', {
            page,
            with_original_language: 'hi',
            sort_by: 'popularity.desc'
        });
        return data ? data.results.map(mapMovie) : [];
    },

    getTeluguMovies: async (page = 1) => {
        const data = await fetchData('/discover/movie', {
            page,
            with_original_language: 'te',
            sort_by: 'popularity.desc'
        });
        return data ? data.results.map(mapMovie) : [];
    },

    getDetails: async (id) => {
        // Try movie first, then TV if fails (or pass type if known)
        let data = await fetchData(`/movie/${id}`, { append_to_response: 'videos' });
        if (!data) {
            data = await fetchData(`/tv/${id}`, { append_to_response: 'videos' });
        }

        if (!data) return null;

        const mapped = mapMovie(data);

        // Enhance with specific details not in list view
        if (data.genres) mapped.genre = data.genres.map(g => g.name).slice(0, 3).join(' • ');
        if (data.runtime) mapped.duration = `${Math.floor(data.runtime / 60)}h ${data.runtime % 60}m`;

        // Find trailer
        if (data.videos && data.videos.results) {
            const trailer = data.videos.results.find(v => v.type === 'Trailer' && v.site === 'YouTube');
            if (trailer) mapped.video = `https://www.youtube.com/embed/${trailer.key}`;
        }

        return mapped;
    }
};
