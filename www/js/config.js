// config.js - Configurações Centralizadas

// ⚠️ SEGURANÇA: Em produção, mover TMDB_API_KEY para variáveis de ambiente
const TMDB_API_KEY = "ad92484d7f3f863006621659727a154b";
const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const COUNTRY_CODE = "BR";
const PLATFORM_CONTAINER_ID = "popup_movie_platforms";
const POSTER_BASE_URL = "https://image.tmdb.org/t/p/w300";

if (!TMDB_API_KEY) {
  console.error("ERRO: TMDB_API_KEY não está configurada");
}
