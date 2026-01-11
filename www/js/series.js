(function () {
  // Variável para armazenar dados da série atual
  let currentSeries = null;

  // Carrega uma série aleatória
  function loadRandomSeries() {
    const randomPage = Math.floor(Math.random() * 500) + 1;
    fetch(
      `${TMDB_BASE_URL}/tv/popular?api_key=${TMDB_API_KEY}&language=pt-BR&page=${randomPage}`
    )
      .then((response) => response.json())
      .then((data) => {
        if (data.results && data.results.length > 0) {
          const randomIndex = Math.floor(Math.random() * data.results.length);
          const series = data.results[randomIndex];

          document.getElementById("series_title").textContent =
            series.name || "Sem Título";
          document.getElementById("series_year").textContent =
            apiUtils.formatYear(series.first_air_date);
          document.getElementById("series_rating").textContent =
            series.vote_average ? series.vote_average.toFixed(1) : "0.0";
          document.getElementById("series_genre").textContent =
            apiUtils.getGenres(series.genre_ids);

          const posterPath = series.poster_path;
          document.getElementById("series_poster").src = posterPath
            ? `https://image.tmdb.org/t/p/w500${posterPath}`
            : "default_placeholder.jpg";

          currentSeries = series;
        } else {
          console.error("Nenhuma série encontrada na página.");
        }
      })
      .catch((error) => console.error("Erro ao buscar séries:", error));
  }

  // Carrega os detalhes da série
  function loadSeriesDetails(seriesId) {
    apiUtils
      .fetchSeriesDetails(seriesId)
      .then((details) => {
        document.getElementById("popup_series_title_text").textContent =
          details.name || "Sem Título";
        document.getElementById("popup_series_synopsis").textContent =
          details.overview || "Sem sinopse.";
        document.getElementById("popup_series_year").textContent =
          apiUtils.formatYear(details.first_air_date);
        document.getElementById("popup_series_genre").textContent =
          details.genres
            ? details.genres.map((genre) => genre.name).join(", ")
            : "N/A";
        document.getElementById("popup_series_rating").textContent =
          details.vote_average ? details.vote_average.toFixed(1) : "N/A";
        document.getElementById("popup_series_seasons").textContent =
          details.number_of_seasons || "N/A";

        const posterPath = details.poster_path;
        document.getElementById("popup_series_poster").src = posterPath
          ? `https://image.tmdb.org/t/p/w500${posterPath}`
          : "default_placeholder.jpg";

        const creators = details.created_by || [];
        document.getElementById("popup_series_creator").textContent =
          creators.length
            ? creators.map((creator) => creator.name).join(", ")
            : "Não encontrado";

        return apiUtils.fetchSeriesCredits(seriesId);
      })
      .then((credits) => {
        const cast = credits.cast || [];
        const castNames = cast.slice(0, 5).map((actor) => actor.name);
        document.getElementById("popup_series_cast").textContent =
          castNames.join(", ") || "Não encontrado";

        $("#seriesDetailsPopup").popup("open", { positionTo: "window" });
        setTimeout(function () {
          $("#seriesDetailsPopup").popup("reposition", {
            positionTo: "window",
          });
        }, 50);
      })
      .catch((error) => {
        console.error("Erro ao carregar detalhes da série:", error);
        apiUtils.showError("Erro ao carregar detalhes da série");
      });
  }

  // Configura os eventos ao criação da página jQuery Mobile
  $(document).on("pageshow", "#series", function () {
    console.log("Página Séries exibida");

    // Inicializar popup da série
    $("#seriesDetailsPopup").popup();

    // Garantir que loadRandomSeries é chamado
    if (!currentSeries) {
      loadRandomSeries();
    }

    $("#btnRandomSeries")
      .off("click")
      .on("click", function () {
        console.log("Botão Random Séries clicado");
        loadRandomSeries();
      });

    $("#series_poster")
      .off("click")
      .on("click", function (e) {
        console.log("Poster da série clicado", e);
        if (currentSeries) {
          console.log("Abrindo detalhes da série", currentSeries.id);
          loadSeriesDetails(currentSeries.id);
        }
      });
  });
})();
