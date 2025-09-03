// Reemplaza con la URL de tu aplicación en Render
const API_URL = 'https://movie-play.onrender.com/movie-play/api';

document.addEventListener('DOMContentLoaded', () => {
    // Referencias a elementos del DOM
    const movieListContainer = document.getElementById('movie-list-container');
    const movieForm = document.getElementById('movie-form');
    const formSubmitBtn = document.getElementById('form-submit-btn');
    const movieIdInput = document.getElementById('movie-id');
    
    // Referencias para la sección de IA
    const aiPreferencesTextarea = document.getElementById('ai-preferences');
    const aiSuggestBtn = document.getElementById('ai-suggest-btn');
    const aiResultsDiv = document.getElementById('ai-results');

    // --- Funciones de comunicación con la API ---

    async function fetchMovies() {
        try {
            const response = await fetch(`${API_URL}/movies`);
            if (!response.ok) throw new Error('Error al obtener las películas');
            const movies = await response.json();
            displayMovies(movies);
        } catch (error) {
            console.error(error);
            movieListContainer.innerHTML = `<p>No se pudo cargar la lista de películas.</p>`;
        }
    }

    async function addOrUpdateMovie(movieData) {
        const id = movieIdInput.value;
        const isUpdate = id !== '';
        const url = isUpdate ? `${API_URL}/movies/${id}` : `${API_URL}/movies`;
        const method = isUpdate ? 'PUT' : 'POST';

        try {
            const response = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(movieData)
            });
            if (!response.ok) throw new Error('Error al guardar la película.');
            resetForm();
            fetchMovies(); // Recarga la lista para mostrar el cambio
        } catch (error) {
            console.error(error);
            alert('Error al guardar la película. Por favor, revisa la consola para más detalles.');
        }
    }

    async function deleteMovie(id) {
        try {
            const response = await fetch(`${API_URL}/movies/${id}`, {
                method: 'DELETE'
            });
            if (!response.ok) throw new Error('Error al eliminar la película.');
            fetchMovies(); // Recarga la lista
        } catch (error) {
            console.error(error);
            alert('Error al eliminar la película.');
        }
    }

    async function suggestMovies(preferences) {
        try {
            const response = await fetch(`${API_URL}/movies/suggest`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userPreferences: preferences })
            });
            if (!response.ok) throw new Error('Error al obtener la sugerencia.');
            const suggestion = await response.text();
            aiResultsDiv.innerHTML = `<p>${suggestion}</p>`;
        } catch (error) {
            console.error(error);
            aiResultsDiv.innerHTML = `<p>Ocurrió un error al obtener la sugerencia. Inténtalo de nuevo.</p>`;
        }
    }

    // --- Funciones para manejar el DOM y eventos ---
// ... (resto del código)

function displayMovies(movies) {
    movieListContainer.innerHTML = ''; // Limpia el contenedor
    if (movies.length === 0) {
        movieListContainer.innerHTML = '<p>No hay películas en el catálogo.</p>';
        return;
    }
    movies.forEach(movie => {
        const movieCard = document.createElement('div');
        movieCard.className = 'movie-card';
        movieCard.innerHTML = `
            <div>
                <h3>${movie.title}</h3>
                <p>Duración: ${movie.duration} min | Género: ${movie.genre} | Lanzamiento: ${movie.releaseDate}</p>
                <p>Rating: ${movie.rating} / 5 | Disponible: ${movie.state ? 'Sí' : 'No'}</p>
            </div>
            <div class="actions">
                <button class="edit-btn" data-id="${movie.id}">Editar</button>
                <button class="delete-btn" data-id="${movie.id}">Eliminar</button>
            </div>
        `;
        movieListContainer.appendChild(movieCard);
    });
}

// ... (resto del código)

    function resetForm() {
        movieForm.reset();
        movieIdInput.value = '';
        formSubmitBtn.textContent = 'Agregar Película';
    }

    // --- Listeners de eventos ---

    movieForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const movieData = {
            id: movieIdInput.value,
            title: document.getElementById('movie-title').value,
            director: document.getElementById('movie-director').value,
            year: document.getElementById('movie-year').value,
            genre: document.getElementById('movie-genre').value
        };
        addOrUpdateMovie(movieData);
    });

    movieListContainer.addEventListener('click', (e) => {
        const target = e.target;
        const id = target.dataset.id;
        
        if (target.classList.contains('delete-btn')) {
            if (confirm('¿Estás seguro de que quieres eliminar esta película?')) {
                deleteMovie(id);
            }
        } else if (target.classList.contains('edit-btn')) {
            const movieCard = target.closest('.movie-card');
            const title = movieCard.querySelector('h3').textContent;
            const details = movieCard.querySelector('p').textContent;
            
            // Extraer detalles de forma más robusta
            const directorMatch = details.match(/Director: (.*?) \|/);
            const yearMatch = details.match(/Año: (.*?) \|/);
            const genreMatch = details.match(/Género: (.*)/);
            
            const director = directorMatch ? directorMatch[1] : '';
            const year = yearMatch ? yearMatch[1] : '';
            const genre = genreMatch ? genreMatch[1] : '';

            // Llenar el formulario con los datos de la película
            movieIdInput.value = id;
            document.getElementById('movie-title').value = title;
            document.getElementById('movie-director').value = director;
            document.getElementById('movie-year').value = year;
            document.getElementById('movie-genre').value = genre;

            formSubmitBtn.textContent = 'Actualizar Película';
        }
    });

    aiSuggestBtn.addEventListener('click', () => {
        const userPreferences = aiPreferencesTextarea.value.trim();
        if (userPreferences) {
            suggestMovies(userPreferences);
        } else {
            aiResultsDiv.innerHTML = '<p>Por favor, escribe tus preferencias.</p>';
        }
    });

    // Cargar las películas al iniciar la página
    fetchMovies();
});