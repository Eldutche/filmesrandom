// utils.js - Funções compartilhadas
const apiUtils = {
  // Mapeamento unificado de IDs de gênero para filmes
  genreMapMovies: {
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
  },

  // Mapeamento unificado de IDs de gênero para séries
  genreMapSeries: {
    acao: 10759,
    drama: 18,
    comedia: 35,
    suspense: 9648,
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
  },

  // Links dos provedores de streaming
  providerLinks: {
    Netflix: (title, country) =>
      `https://www.netflix.com/search?q=${encodeURIComponent(title)}`,
    "Amazon Prime Video": (title, country) =>
      `https://www.primevideo.com/search?query=${encodeURIComponent(title)}`,
    "Disney Plus": (title, country) =>
      `https://www.disneyplus.com/search?q=${encodeURIComponent(title)}`,
    "HBO Max": (title, country) =>
      `https://www.hbomax.com/br/pt/search?q=${encodeURIComponent(title)}`,
    "Apple TV Plus": (title, country) =>
      `https://tv.apple.com/br/search?term=${encodeURIComponent(title)}`,
    Globoplay: (title, country) =>
      `https://globoplay.globo.com/busca/?q=${encodeURIComponent(title)}`,
    "Star+": (title, country) =>
      `https://www.starplus.com/pt-br/search/${encodeURIComponent(title)}`,
    Paramount: (title, country) =>
      `https://www.paramountplus.com/br/search/?q=${encodeURIComponent(title)}`,
    Telecine: (title, country) =>
      `https://www.telecine.com.br/search?q=${encodeURIComponent(title)}`,
    "Looke Filmes": (title, country) =>
      `https://www.looke.com.br/busca?q=${encodeURIComponent(title)}`,
  },

  // Link de fallback para JustWatch
  getFallbackLink: (title, country, movieId) => {
    const slug = slugify(title)
      .replace(/\bano-um\b/, "")
      .replace(/--+/g, "-")
      .replace(/-$/, "");
    return `https://www.justwatch.com/${country}/filme/${slug}`;
  },

  // Mapear IDs de gênero para nomes (baseado em genreMap de detalhes.js)
  genreMap: {
    28: "Ação",
    12: "Aventura",
    16: "Animação",
    35: "Comédia",
    80: "Crime",
    99: "Documentário",
    18: "Drama",
    10751: "Família",
    14: "Fantasia",
    36: "História",
    27: "Terror",
    10402: "Música",
    9648: "Mistério",
    10749: "Romance",
    878: "Ficção Científica",
    10770: "Cinema TV",
    53: "Thriller",
    10752: "Guerra",
    37: "Faroeste",
  },

  // Converter IDs de gênero para nomes
  getGenres: function (genreIds) {
    return genreIds.map((id) => this.genreMap[id] || "Desconhecido").join(", ");
  },

  // Buscar detalhes de filme
  fetchMovieDetails: async function (movieId) {
    try {
      const response = await fetch(
        `${TMDB_BASE_URL}/movie/${movieId}?api_key=${TMDB_API_KEY}&language=pt-BR`
      );
      if (!response.ok) throw new Error(`Erro: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error("Erro ao buscar detalhes do filme:", error);
      throw error;
    }
  },

  // Buscar créditos de filme
  fetchMovieCredits: async function (movieId) {
    try {
      const response = await fetch(
        `${TMDB_BASE_URL}/movie/${movieId}/credits?api_key=${TMDB_API_KEY}&language=pt-BR`
      );
      if (!response.ok) throw new Error(`Erro: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error("Erro ao buscar créditos do filme:", error);
      throw error;
    }
  },

  // Buscar provedores de filme
  fetchMovieProviders: async function (movieId) {
    try {
      const response = await fetch(
        `${TMDB_BASE_URL}/movie/${movieId}/watch/providers?api_key=${TMDB_API_KEY}`
      );
      if (!response.ok) throw new Error(`Erro: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error("Erro ao buscar provedores:", error);
      throw error;
    }
  },

  // Buscar detalhes de série
  fetchSeriesDetails: async function (seriesId) {
    try {
      const response = await fetch(
        `${TMDB_BASE_URL}/tv/${seriesId}?api_key=${TMDB_API_KEY}&language=pt-BR`
      );
      if (!response.ok) throw new Error(`Erro: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error("Erro ao buscar detalhes da série:", error);
      throw error;
    }
  },

  // Buscar créditos de série
  fetchSeriesCredits: async function (seriesId) {
    try {
      const response = await fetch(
        `${TMDB_BASE_URL}/tv/${seriesId}/credits?api_key=${TMDB_API_KEY}&language=pt-BR`
      );
      if (!response.ok) throw new Error(`Erro: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error("Erro ao buscar créditos da série:", error);
      throw error;
    }
  },

  // Gerar HTML dos provedores de streaming
  generateProviderHTML: function (providers, title, id) {
    if (!providers || providers.length === 0) {
      return '<p class="no-streaming">Não disponível em serviços de streaming</p>';
    }

    return providers
      .map((provider) => {
        const providerName = provider.provider_name;
        const link = this.providerLinks[providerName]
          ? this.providerLinks[providerName](title, COUNTRY_CODE)
          : this.getFallbackLink(title, COUNTRY_CODE, id);

        const logoUrl = provider.logo_path
          ? `https://image.tmdb.org/t/p/w92${provider.logo_path}`
          : "assets/streaming-fallback.svg";

        return `
          <a href="${link}" 
             target="_blank" 
             class="platform-link"
             data-provider="${providerName.toLowerCase()}"
             aria-label="Assistir ${title} no ${providerName}"
             rel="noopener noreferrer">
            <img class="platform-logo" 
                 src="${logoUrl}" 
                 alt="${providerName}"
                 loading="lazy"
                 onerror="this.src='assets/streaming-fallback.svg'">
          </a>
        `;
      })
      .join("");
  },

  // Mostrar error toast
  showError: function (message) {
    console.error(message);
    alert(message); // Ou usar um toast melhor
  },

  // Formatar ano a partir de data ISO
  formatYear: function (dateString) {
    if (!dateString) return "N/A";
    return new Date(dateString).getFullYear();
  },
};
