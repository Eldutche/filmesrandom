// Arquivo js/filtro.js

// Chave da API TMDB - Substitua pela sua chave

let allResults = [];
let currentPage = 1;
const resultsPerPage = 20;
let totalPages = 1;
let currentApiPage = 1;
let currentPersonId = null;
let currentRole = null;

$(document).on("pagecreate", "#filtro", function () {
  $("#filterForm").on("submit", function (event) {
    event.preventDefault();
    currentPage = 1;
    currentApiPage = 1;
    allResults = [];
    currentPersonId = null;
    currentRole = null;
    applyFilter();
  });
});
$(document).on("pagecreate", function () {
  $("#movieDetailsPopup").popup();
  $("#seriesDetailsPopup").popup();
});

function applyFilter() {
  const genre = $("#genre").val();
  const year = $("#year").val();
  const director = $("#director").val();
  const actor = $("#actor").val();
  const includeMovies = $("#movie").prop("checked");
  const includeSeries = $("#seriesCheckbox").prop("checked");

  let searchParams = new URLSearchParams();
  searchParams.append("api_key", TMDB_API_KEY);
  searchParams.append("language", "pt-BR");
  searchParams.append("page", currentApiPage);

  if (year !== "nenhum") {
    if (includeMovies) searchParams.append("primary_release_year", year);
    if (includeSeries) searchParams.append("first_air_date_year", year);
  }

  const genreMapMovies = {
    acao: 28,
    drama: 18,
    comedia: 35,
    suspense: 53,
    animacao: 16,
    aventura: 12,
    crime: 80,
    documentario: 99,
    familia: 10751,
    fantasia: 14,
    historia: 36,
    terror: 27,
    musica: 10402,
    misterio: 9648,
    romance: 10749,
    ficcao: 878,
    cinema: 10770,
    thriller: 53,
    guerra: 10752,
    faroeste: 37,
  };
  const genreMapSeries = {
    acao: 10759,
    drama: 18,
    comedia: 35,
    suspense: 9648, // Mudança do ID de suspense para mistério
    animacao: 16,
    documentario: 99,
    familia: 10751,
    misterio: 9648,
    romance: 10749,
    ficcao: 10765,
    crime: 80,
    aventura: 10759,
    historia: 36,
    terror: 27,
    musica: 10402,
    guerra: 10768,
    faroeste: 37,
    realidade: 10764,
    kids: 10762,
    talk_show: 10767,
  };

  let movieParams = new URLSearchParams(searchParams);
  let tvParams = new URLSearchParams(searchParams);

  if (genre !== "nenhum") {
    if (genreMapMovies[genre])
      movieParams.append("with_genres", genreMapMovies[genre]);
    if (genreMapSeries[genre])
      tvParams.append("with_genres", genreMapSeries[genre]);
  } else {
    console.warn(`O gênero ${genre} não está mapeado para séries.`);
  }

  if (director !== "nenhum") {
    searchPersonAndFetchResults(
      director,
      "director",
      searchParams,
      includeMovies,
      includeSeries
    );
    return;
  }

  if (actor !== "nenhum") {
    searchPersonAndFetchResults(
      actor,
      "actor",
      searchParams,
      includeMovies,
      includeSeries
    );
    return;
  }

  fetchFilteredContent(movieParams, tvParams, includeMovies, includeSeries);
}
function searchPersonAndFetchResults(
  personName,
  role,
  baseParams,
  includeMovies,
  includeSeries
) {
  const personSearchUrl = `${TMDB_BASE_URL}/search/person?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(
    personName
  )}&language=pt-BR`;

  $.ajax({
    url: personSearchUrl,
    method: "GET",
    success: function (response) {
      if (response.results?.length > 0) {
        currentPersonId = response.results[0].id;
        currentRole = role;

        let movieParams = new URLSearchParams(baseParams);
        let tvParams = new URLSearchParams(baseParams);

        if (year !== "nenhum") {
          const year = $("#year").val(); // ...
        }

        if (role === "actor") {
          if (includeMovies) movieParams.append("with_cast", currentPersonId);
          if (includeSeries) tvParams.append("with_cast", currentPersonId);
        } else if (role === "director") {
          if (includeMovies) {
            movieParams.append("with_crew", currentPersonId);
            movieParams.append("with_jobs", "Director");
          }
          if (includeSeries) {
            tvParams.append("with_crew", currentPersonId);
            tvParams.append("with_jobs", "Director");
          }
        }

        fetchFilteredContent(
          movieParams,
          tvParams,
          includeMovies,
          includeSeries
        );
      } else {
        showFilterResults([]);
      }
    },
    error: function (xhr, status, error) {
      console.error("Erro ao buscar pessoa:", error);
      showFilterResults([]);
    },
  });
}

function fetchFilteredContent(
  movieParams,
  tvParams,
  includeMovies,
  includeSeries
) {
  let promises = [];

  if (includeMovies) {
    const movieUrl = `${TMDB_BASE_URL}/discover/movie?${movieParams.toString()}`;
    console.log("Movie URL:", movieUrl);
    promises.push(
      $.ajax({ url: movieUrl }).then((response) =>
        processResponse(response, "movie")
      )
    );
  }

  if (includeSeries) {
    const seriesUrl = `${TMDB_BASE_URL}/discover/tv?${tvParams.toString()}`;
    console.log("Series URL:", seriesUrl);
    promises.push(
      $.ajax({ url: seriesUrl }).then((response) =>
        processResponse(response, "tv")
      )
    );
  }

  Promise.all(promises)
    .then((results) => {
      const newResults = results.flat();
      allResults =
        currentApiPage === 1 ? newResults : [...allResults, ...newResults];

      const startIndex = (currentPage - 1) * resultsPerPage;
      showFilterResults(
        allResults.slice(startIndex, startIndex + resultsPerPage)
      );
    })
    .catch((error) => {
      console.error("Erro ao buscar conteúdo:", error);
      showFilterResults([]);
    });
}

function processResponse(response, type) {
  console.log("Response para", type, response.results);
  if (!response.results) return [];
  totalPages = Math.max(totalPages, response.total_pages);
  return response.results.map((item) => ({
    ...item,
    type,
    poster_path: item.poster_path
      ? `${POSTER_BASE_URL}${item.poster_path}`
      : null,
    title: item.title || item.name,
    year:
      item.release_date?.substring(0, 4) ||
      item.first_air_date?.substring(0, 4),
  }));
}

function loadMoreResults(includeMovies, includeSeries) {
  currentApiPage++;

  // Manter todos os parâmetros originais do filtro
  let searchParams = new URLSearchParams();
  searchParams.append("api_key", TMDB_API_KEY);
  searchParams.append("language", "pt-BR");
  searchParams.append("page", currentApiPage);

  // Manter filtro de ano
  const year = $("#year").val();

  let movieParams = new URLSearchParams(searchParams);
  let tvParams = new URLSearchParams(searchParams);

  if (year !== "nenhum") {
    if (includeMovies) movieParams.append("primary_release_year", year);
    if (includeSeries) tvParams.append("first_air_date_year", year);
  }

  // Crie os mapeamentos para filmes e séries
  const genreMapMovies = {
    acao: 28,
    drama: 18,
    comedia: 35,
    suspense: 53,
    animacao: 16,
    aventura: 12,
    crime: 80,
    documentario: 99,
    familia: 10751,
    fantasia: 14,
    historia: 36,
    terror: 27,
    musica: 10402,
    misterio: 9648,
    romance: 10749,
    ficcao: 878,
    cinema: 10770,
    thriller: 53,
    guerra: 10752,
    faroeste: 37,
  };
  const genreMapSeries = {
    acao: 10759,
    drama: 18,
    comedia: 35,
    suspense: 10765, // Esse ID é mais para ficção científica e fantasia, então adicionei "suspense" no lugar mais apropriado abaixo
    animacao: 16,
    documentario: 99,
    familia: 10751,
    misterio: 9648,
    romance: 10749,
    ficcao: 10765, // Ficção científica e fantasia
    crime: 80,
    aventura: 10759, // Compartilha o mesmo ID de "Ação"
    historia: 36,
    terror: 27,
    musica: 10402,
    guerra: 10768,
    faroeste: 37,
    realidade: 10764, // Reality Shows
    kids: 10762, // Programas infantis
    talk_show: 10767, // Talk Shows
  };

  const genre = $("#genre").val();
  if (genre !== "nenhum") {
    if (genreMapMovies[genre]) {
      movieParams.append("with_genres", genreMapMovies[genre]);
    }
    if (genreMapSeries[genre]) {
      tvParams.append("with_genres", genreMapSeries[genre]);
    }
  }

  // Resto do código para manter filtros de pessoa, etc.
  if (currentPersonId && currentRole) {
    if (currentRole === "actor") {
      if (includeMovies) movieParams.append("with_cast", currentPersonId);
      if (includeSeries) tvParams.append("with_cast", currentPersonId);
    } else if (currentRole === "director") {
      if (includeMovies) {
        movieParams.append("with_crew", currentPersonId);
        movieParams.append("with_jobs", "Director");
      }
      if (includeSeries) {
        tvParams.append("with_crew", currentPersonId);
        tvParams.append("with_jobs", "Director");
      }
    }
    fetchFilteredContent(movieParams, tvParams, includeMovies, includeSeries);
  } else {
    fetchFilteredContent(movieParams, tvParams, includeMovies, includeSeries);
  }
}

// Função para mostrar os resultados do filtro
function showFilterResults(results) {
  // Limpar conteúdo anterior da página de resultados e remover elementos duplicados
  $("#filterResultText").html("");
  $(".filter-results-grid").remove();

  // Criar novo grid de resultados
  const $resultContainer = $("<div>").addClass("filter-results-grid");

  if (allResults.length === 0) {
    $("#filterResultText").html(
      "Nenhum resultado encontrado para os filtros selecionados."
    );
  } else {
    // Exibe o contador de resultados
    $("#filterResultText").html(
      `Mostrando ${(currentPage - 1) * resultsPerPage + 1} - ${Math.min(
        currentPage * resultsPerPage,
        allResults.length
      )} de ${allResults.length}+ resultados`
    );

    // Adicionar cada resultado à grid
    results.forEach((item) => {
      const $itemElement = $("<div>").addClass("filter-result-item");
      const $posterContainer = $("<div>").addClass("filter-result-poster");

      if (item.poster_path) {
        $posterContainer.html(
          `<img src="${item.poster_path}" alt="${item.title}">`
        );
      } else {
        $posterContainer.text("Pôster");
      }

      if (item.vote_average !== undefined) {
        const rating = item.vote_average.toFixed(1);
        const $ratingBadge = $("<span>").addClass("movie-rating").text(rating);
        $posterContainer.append($ratingBadge);
      }

      const $title = $("<p>").addClass("filter-result-title").text(item.title);
      $itemElement.append($posterContainer, $title);

      // Evento de clique para abrir detalhes
      $itemElement.on("click", function () {
        if (item.type === "movie") {
          openMovieDetails(item.id);
        } else {
          openSeriesDetails(item.id);
        }
      });

      $resultContainer.append($itemElement);
    });
  }

  // Adicionar o container de resultados à página resultadosFiltro
  $("#resultadosFiltro .ui-content").html($resultContainer);

  // Criação dos botões de paginação
  const $paginationControls = $(`
        <div class="pagination-controls">
          <button class="prev-btn ui-btn">Anterior</button>
          <span class="page-info">Página ${currentPage}</span>
          <button class="next-btn ui-btn">Próximo</button>
        </div>
      `);

  // Eventos dos botões de paginação
  $paginationControls.find(".prev-btn").on("click", function () {
    if (currentPage > 1) {
      currentPage--;
      const startIndex = (currentPage - 1) * resultsPerPage;
      showFilterResults(
        allResults.slice(startIndex, startIndex + resultsPerPage)
      );
    }
  });

  $paginationControls.find(".next-btn").on("click", function () {
    currentPage++;
    const startIndex = (currentPage - 1) * resultsPerPage;
    const endIndex = startIndex + resultsPerPage;

    if (
      endIndex > allResults.length - resultsPerPage &&
      currentApiPage < totalPages
    ) {
      const includeMovies = $("#movie").prop("checked");
      const includeSeries = $("#seriesCheckbox").prop("checked");
      loadMoreResults(includeMovies, includeSeries);
    }

    showFilterResults(allResults.slice(startIndex, endIndex));
    $("#resultadosFiltro .ui-content").scrollTop(0);
  });

  $paginationControls.css("grid-column", "1 / -1");
  $resultContainer.append($paginationControls);

  // Navegar para a página de resultados
  $.mobile.changePage("#resultadosFiltro");
}

// Funções para abrir detalhes do filme ou série
function openMovieDetails(movieId) {
  $.ajax({
    url: `${TMDB_BASE_URL}/movie/${movieId}?api_key=${TMDB_API_KEY}&language=pt-BR`,
    method: "GET",
    success: function (movie) {
      $("#popup_movie_title_text").text(movie.title);
      $("#popup_movie_synopsis").text(
        movie.overview || "Sinopse não disponível"
      );
      $("#popup_movie_year").text(
        movie.release_date ? movie.release_date.substring(0, 4) : "-"
      );
      $("#popup_movie_genre").text(
        movie.genres ? movie.genres.map((g) => g.name).join(", ") : "-"
      );
      $("#popup_movie_rating").text(
        movie.vote_average ? movie.vote_average.toFixed(1) : "-"
      );

      // Carregar poster do filme
      const posterPath = movie.poster_path;
      $("#popup_movie_poster").attr(
        "src",
        posterPath
          ? `https://image.tmdb.org/t/p/w500${posterPath}`
          : "default_placeholder.jpg"
      );

      // Agora, busca os créditos para obter direção e elenco
      $.ajax({
        url: `${TMDB_BASE_URL}/movie/${movieId}/credits?api_key=${TMDB_API_KEY}&language=pt-BR`,
        method: "GET",
        success: function (credits) {
          // Obter o(s) diretor(es)
          let director = "-";
          if (credits.crew && credits.crew.length > 0) {
            const directors = credits.crew.filter(
              (member) => member.job === "Director"
            );
            if (directors.length > 0) {
              director = directors.map((d) => d.name).join(", ");
            }
          }
          $("#popup_movie_director").text(director);

          // Obter os atores (limite aos 5 primeiros)
          let cast = "-";
          if (credits.cast && credits.cast.length > 0) {
            cast = credits.cast
              .slice(0, 5)
              .map((actor) => actor.name)
              .join(", ");
          }
          $("#popup_movie_cast").text(cast);

          // Abre o pop-up após preencher os dados de créditos
          setTimeout(function () {
            $("#movieDetailsPopup").popup("open");
          }, 300);
        },
        error: function (xhr, status, error) {
          console.error("Erro ao buscar créditos do filme:", error);
          // Mesmo em caso de erro, abre o pop-up
          setTimeout(function () {
            $("#movieDetailsPopup").popup("open");
          }, 300);
        },
      });
    },
    error: function (xhr, status, error) {
      console.error("Erro ao buscar detalhes do filme:", error);
    },
  });
}

// Remova a segunda definição de openSeriesDetails e mantenha apenas esta:
// Certifique-se de inicializar o pop-up da página de séries ao criá-la:
$(document).on("pagecreate", "#series", function () {
  $("#seriesDetailsPopup").popup();
});

function openSeriesDetails(seriesId) {
  fetch(
    `${TMDB_BASE_URL}/tv/${seriesId}?api_key=${TMDB_API_KEY}&language=pt-BR`
  )
    .then((response) => {
      if (!response.ok) {
        throw new Error(
          `Erro ao carregar detalhes da série: ${response.status}`
        );
      }
      return response.json();
    })
    .then((details) => {
      // Preenche os dados básicos do pop-up
      $("#popup_series_title_text").text(details.name || "Sem Título");
      $("#popup_series_synopsis").text(details.overview || "Sem sinopse.");
      $("#popup_series_year").text(
        details.first_air_date
          ? new Date(details.first_air_date).getFullYear()
          : "N/A"
      );
      $("#popup_series_genre").text(
        details.genres ? details.genres.map((g) => g.name).join(", ") : "N/A"
      );
      $("#popup_series_rating").text(
        details.vote_average ? details.vote_average.toFixed(1) : "N/A"
      );
      // Atualiza o poster da série
      const posterPath = details.poster_path;
      $("#popup_series_poster").attr(
        "src",
        posterPath ? `${POSTER_BASE_URL}${posterPath}` : "img/no-poster.jpg"
      );

      // Retorna as promises para créditos e provedores
      return Promise.all([
        fetch(
          `${TMDB_BASE_URL}/tv/${seriesId}/credits?api_key=${TMDB_API_KEY}&language=pt-BR`
        ).then((res) => res.json()),
        fetch(
          `${TMDB_BASE_URL}/tv/${seriesId}/watch/providers?api_key=${TMDB_API_KEY}`
        ).then((res) => res.json()),
      ]).then(([credits, providersData]) => ({
        details,
        credits,
        providersData,
      }));
    })
    .then(({ details, credits, providersData }) => {
      // Processa o elenco
      const cast = credits.cast
        ? credits.cast.slice(0, 5).map((actor) => actor.name)
        : [];
      $("#popup_series_cast").text(cast.join(", ") || "Não encontrado");
      // Processa os criadores
      const creators = details.created_by
        ? details.created_by.map((creator) => creator.name)
        : [];
      $("#popup_series_creator").text(creators.join(", ") || "Não encontrado");
      // Número de temporadas
      $("#popup_series_seasons").text(details.number_of_seasons || "-");
      // (Opcional) Processamento dos provedores de streaming
      // Abre o pop-up
      setTimeout(() => $("#seriesDetailsPopup").popup("open"), 300);
    })
    .catch((error) => {
      console.error("Erro ao carregar detalhes da série:", error);
      // Tenta inicializar e abrir o pop-up mesmo em caso de erro
      if (!$("#seriesDetailsPopup").hasClass("ui-popup")) {
        $("#seriesDetailsPopup").popup();
      }
      $("#seriesDetailsPopup").popup("open");
    });
}
