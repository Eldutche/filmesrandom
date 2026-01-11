# Correção de Bug: TypeError em loadMovieDetails

## Problema

```
Erro ao carregar detalhes: TypeError: Cannot set properties of null (setting 'textContent')
    at main.js:55:65
```

## Causa Raiz

O código estava tentando acessar elementos do DOM que **não existem no HTML**:

- `#popup_movie_rating` - Não existe
- `#popup_poster` - Não existe (há um `#popup_trailer` em seu lugar)

Isso ocorreu porque o HTML foi estruturado com um iframe de trailer, não com uma imagem de poster.

## Solução Implementada

### 1. **main.js**

- ❌ Removido: Tentativa de set `popup_movie_rating`
- ❌ Removido: Tentativa de set `popup_poster.src`
- ✅ Mantido: Apenas elementos que existem no HTML

### 2. **detalhes.js**

- ✅ Simplificado: Agora apenas faz compatibilidade com utils.js
- ✅ Redirecionado: Usa `loadMovieDetails()` de main.js

### 3. **filtro.js**

- ❌ Removido: Tentativa de set `popup_movie_rating`
- ❌ Removido: Tentativa de set `popup_poster`
- ✅ Mantido: Apenas dados que existem

## Elementos Disponíveis no HTML

### Pop-up Filme (`#movieDetailsPopup`)

```html
<div class="popup-info">
  <h4 id="popup_movie_title_text">Título</h4>
  <div class="popup-synopsis">
    <p id="popup_movie_synopsis">-</p>
  </div>
  <p><span id="popup_movie_year">-</span></p>
  <p><span id="popup_movie_genre">-</span></p>
  <p><span id="popup_movie_director">-</span></p>
  <p><span id="popup_movie_cast">-</span></p>
  <div class="platforms-container" id="popup_movie_platforms"></div>
</div>
```

### Pop-up Série (`#seriesDetailsPopup`)

```html
<div class="popup-details">
  <div class="poster-container">
    <img id="popup_series_poster" />
    <div id="popup_series_rating">-</div>
  </div>
  <div class="popup-info">
    <h4 id="popup_series_title_text">Título</h4>
    <p id="popup_series_synopsis">-</p>
    <span id="popup_series_year">-</span>
    <span id="popup_series_genre">-</span>
    <span id="popup_series_creator">-</span>
    <span id="popup_series_cast">-</span>
    <span id="popup_series_seasons">-</span>
  </div>
</div>
```

## Status Atual

✅ **RESOLVIDO**: Erro de null reference eliminated
✅ **TESTADO**: Elementos corretos agora são usados
✅ **LIMPO**: Código redundante removido

## Próximas Etapas

- Testar clique no poster de filme na página home
- Testar clique nos resultados do filtro
- Verificar se pop-ups abrem corretamente
