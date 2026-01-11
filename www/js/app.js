// Gerenciamento de listas locais
const storageKeys = {
  liked: "likedItems",
  disliked: "dislikedItems",
  watched: "watchedItems",
  watchLater: "watchLaterItems",
};

// Função auxiliar para pegar lista salva
function getList(key) {
  return JSON.parse(localStorage.getItem(key)) || [];
}

// Função auxiliar para salvar lista
function saveList(key, list) {
  localStorage.setItem(key, JSON.stringify(list));
}

// Adiciona um item a uma lista, sem duplicar
function addToList(key, item) {
  const list = getList(key);
  if (!list.some((i) => i.id === item.id)) {
    list.push(item);
    saveList(key, list);
  }
}

// Remove um item da lista
function removeFromList(key, id) {
  const list = getList(key).filter((i) => i.id !== id);
  saveList(key, list);
}
// Função para exibir uma lista salva
function showList(type) {
  const container = document.getElementById("profileListContainer");
  container.innerHTML = "";

  const list = getList(storageKeys[type]);
  if (list.length === 0) {
    container.innerHTML = `<p style="text-align:center;">Lista vazia.</p>`;
    return;
  }

  list.forEach((item) => {
    const poster = item.poster_path
      ? `https://image.tmdb.org/t/p/w200${item.poster_path}`
      : "default_placeholder.jpg";
    const div = document.createElement("div");
    div.className = "list-item";
    div.innerHTML = `
      <img src="${poster}" alt="${item.title}" />
      <p>${item.title}</p>
      <button class="remove-btn" data-type="${type}" data-id="${item.id}">Remover</button>
    `;
    container.appendChild(div);
  });
}

// Remover item ao clicar em “Remover”
$(document).on("click", ".remove-btn", function () {
  const type = $(this).data("type");
  const id = $(this).data("id");
  removeFromList(storageKeys[type], id);
  showList(type);
});
// Eventos dos botões de ação para FILMES
$(document).on("click", "#btnLikeMovie", function () {
  if (currentMovie) {
    addToList(storageKeys.liked, currentMovie);
    alert("Adicionado aos Curtidos ❤️");
  }
});

$(document).on("click", "#btnDislikeMovie", function () {
  if (currentMovie) {
    addToList(storageKeys.disliked, currentMovie);
    alert("Adicionado à lista de Não Gostei 👎");
  }
});

$(document).on("click", "#btnVistMovie", function () {
  if (currentMovie) {
    addToList(storageKeys.watched, currentMovie);
    alert("Marcado como Assistido 👁️");
  }
});

$(document).on("click", "#btnVerDemaisMovie", function () {
  if (currentMovie) {
    addToList(storageKeys.watchLater, currentMovie);
    alert("Adicionado à lista Ver Depois ⏳");
  }
});

// Eventos dos botões de ação para SÉRIES (usa a variável do series.js)
$(document).on("click", "#btnLikeSeries", function () {
  if (typeof currentSeries !== "undefined" && currentSeries) {
    addToList(storageKeys.liked, currentSeries);
    alert("Adicionado aos Curtidos ❤️");
  }
});

$(document).on("click", "#btnDislikeSeries", function () {
  if (typeof currentSeries !== "undefined" && currentSeries) {
    addToList(storageKeys.disliked, currentSeries);
    alert("Adicionado à lista de Não Gostei 👎");
  }
});

$(document).on("click", "#btnVistSeries", function () {
  if (typeof currentSeries !== "undefined" && currentSeries) {
    addToList(storageKeys.watched, currentSeries);
    alert("Marcado como Assistido 👁️");
  }
});

$(document).on("click", "#btnVerDemaisSeries", function () {
  if (typeof currentSeries !== "undefined" && currentSeries) {
    addToList(storageKeys.watchLater, currentSeries);
    alert("Adicionado à lista Ver Depois ⏳");
  }
});
