// Variável para armazenar os dados do filme atual
let currentMovie = null;

function loadRandomMovie() {
  const randomPage = Math.floor(Math.random() * 500) + 1;
  fetch(
    `${TMDB_BASE_URL}/movie/popular?api_key=${TMDB_API_KEY}&language=pt-BR&page=${randomPage}`
  )
    .then((response) => response.json())
    .then((data) => {
      if (data.results && data.results.length > 0) {
        const randomIndex = Math.floor(Math.random() * data.results.length);
        const movie = data.results[randomIndex];

        document.getElementById("movie_title").textContent =
          movie.title || "Sem Título";
        document.getElementById("movie_year").textContent = apiUtils.formatYear(
          movie.release_date
        );
        document.getElementById("movie_genre").textContent = apiUtils.getGenres(
          movie.genre_ids
        );
        document.getElementById("movie_rating").textContent = movie.vote_average
          ? movie.vote_average.toFixed(1)
          : "0.0";

        const posterPath = movie.poster_path;
        document.getElementById("poster").src = posterPath
          ? `https://image.tmdb.org/t/p/w500${posterPath}`
          : "default_placeholder.jpg";

        currentMovie = movie;
      } else {
        console.error("Nenhum filme encontrado.");
      }
    })
    .catch((error) => console.error("Erro ao buscar filme:", error));
}
// Links de provedores movidos para apiUtils - centralizado em utils.js

// Função para carregar detalhes do filme e abrir o pop-up (usa apiUtils)
function loadMovieDetails(movieId) {
  console.log("loadMovieDetails chamado com ID:", movieId);

  apiUtils
    .fetchMovieDetails(movieId)
    .then((details) => {
      console.log("Detalhes do filme recebidos:", details);
      document.getElementById("popup_movie_title_text").textContent =
        details.title || "Sem Título";
      document.getElementById("popup_movie_synopsis").textContent =
        details.overview || "Sem sinopse.";
      document.getElementById("popup_movie_year").textContent =
        apiUtils.formatYear(details.release_date);
      document.getElementById("popup_movie_genre").textContent = details.genres
        ? details.genres.map((genre) => genre.name).join(", ")
        : "N/A";
      document.getElementById("popup_movie_rating").textContent =
        details.vote_average ? details.vote_average.toFixed(1) : "N/A";

      // Carregar poster do filme
      const posterPath = details.poster_path;
      document.getElementById("popup_movie_poster").src = posterPath
        ? `https://image.tmdb.org/t/p/w500${posterPath}`
        : "default_placeholder.jpg";

      return Promise.all([
        apiUtils.fetchMovieCredits(movieId),
        apiUtils.fetchMovieProviders(movieId),
      ]).then(([credits, providersData]) => ({
        details,
        credits,
        providersData,
      }));
    })
    .then(({ details, credits, providersData }) => {
      console.log("Créditos e provedores recebidos");
      const cast = credits.cast?.slice(0, 5).map((actor) => actor.name) || [];
      document.getElementById("popup_movie_cast").textContent =
        cast.join(", ") || "Não encontrado";

      const directors =
        credits.crew
          ?.filter((member) => member.job === "Director")
          .map((d) => d.name) || [];
      document.getElementById("popup_movie_director").textContent =
        directors.join(", ") || "Não encontrado";

      const providers = providersData.results[COUNTRY_CODE]?.flatrate || [];
      const platformContainer = document.getElementById(PLATFORM_CONTAINER_ID);
      platformContainer.innerHTML = apiUtils.generateProviderHTML(
        providers,
        details.title,
        movieId
      );

      console.log("Abrindo pop-up do filme");
      $("#movieDetailsPopup").popup("open", { positionTo: "window" });
      // Reposiciona como fallback
      setTimeout(function () {
        $("#movieDetailsPopup").popup("reposition", { positionTo: "window" });
      }, 50);
    })
    .catch((error) => {
      console.error("Erro ao carregar detalhes:", error);
      const platformContainer = document.getElementById(PLATFORM_CONTAINER_ID);
      platformContainer.innerHTML = `
        <p class="streaming-error">
          Não foi possível verificar disponibilidade. 
          <a href="https://www.justwatch.com/br" target="_blank" rel="noopener noreferrer">
            Verifique no JustWatch
          </a>
        </p>
      `;
      console.log("Abrindo pop-up do filme (com erro)");
      $("#movieDetailsPopup").popup("open", { positionTo: "window" });
      setTimeout(function () {
        $("#movieDetailsPopup").popup("reposition", { positionTo: "window" });
      }, 50);
    });
}

$(document).on("pageshow", "#home", function () {
  console.log("Página Home exibida");

  // Inicializar popup do filme
  $("#movieDetailsPopup").popup();

  // Garantir que loadRandomMovie é chamado
  if (!currentMovie) {
    loadRandomMovie();
  }

  $("#btnRandomMovie")
    .off("click")
    .on("click", function () {
      console.log("Botão Random clicado");
      loadRandomMovie();
    });

  $("#poster")
    .off("click")
    .on("click", function (e) {
      console.log("Poster clicado", e);
      if (currentMovie) {
        console.log("Abrindo detalhes do filme", currentMovie.id);
        loadMovieDetails(currentMovie.id);
      }
    });
});
