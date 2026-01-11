// detalhes.js - Compatibilidade com código legado
// Todos os mapeamentos foram movidos para utils.js

// Função auxiliar para mapear IDs de gênero para nomes (compatibilidade)
function getGenres(genreIds) {
  return apiUtils.getGenres(genreIds);
}

// Função para carregar detalhes do filme (compatibilidade)
// A implementação principal está em main.js usando apiUtils
function loadMovieDetailsLegacy(movieId) {
  // Esta é uma função de compatibilidade que redireciona para main.js
  loadMovieDetails(movieId);
}
