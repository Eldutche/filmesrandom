// Gerenciamento da Página de Perfil
(function () {
  "use strict";

  let currentUser = null;
  let isEditMode = false;
  let currentListType = "liked";

  // Elementos do DOM
  const elements = {
    userName: document.getElementById("userName"),
    userEmail: document.getElementById("userEmail"),
    userProfilePicture: document.getElementById("userProfilePicture"),
    nameInput: document.getElementById("nameInput"),
    ageInput: document.getElementById("ageInput"),
    emailInput: document.getElementById("emailInput"),
    createdDate: document.getElementById("createdDate"),
    editProfileBtn: document.getElementById("editProfileBtn"),
    saveProfileBtn: document.getElementById("saveProfileBtn"),
    cancelEditBtn: document.getElementById("cancelEditBtn"),
    logoutBtn: document.getElementById("logoutBtn"),
    uploadPhotoBtn: document.getElementById("uploadPhotoBtn"),
    photoInput: document.getElementById("photoInput"),
    lists: {
      liked: document.getElementById("likedList"),
      disliked: document.getElementById("dislikedList"),
      watched: document.getElementById("watchedList"),
      watchLater: document.getElementById("watchLaterList"),
    },
  };

  // Inicializar página ao carregar
  document.addEventListener("pageshow", function (e) {
    if (e.target.id === "perfil") {
      initializeProfile();
    }
  });

  // Inicializar perfil
  function initializeProfile() {
    if (!window.firebaseAuth) {
      console.error("Firebase Auth não inicializado");
      return;
    }

    // Carregar dados do usuário
    window.firebaseAuth.loadUserProfile(function (user) {
      if (user) {
        currentUser = user;
        displayUserProfile(user);
        loadUserLists();
        setupEventListeners();
      } else {
        redirectToLogin();
      }
    });
  }

  // Exibir dados do usuário
  function displayUserProfile(user) {
    elements.userName.textContent = user.nome || "Usuário";
    elements.userEmail.textContent = user.email || "";
    elements.nameInput.value = user.nome || "";
    elements.ageInput.value = user.idade || "";
    elements.emailInput.value = user.email || "";

    // Foto de perfil
    if (user.foto) {
      elements.userProfilePicture.src = user.foto;
    }

    // Data de criação
    if (user.criadoEm) {
      const date = new Date(user.criadoEm);
      elements.createdDate.textContent = date.toLocaleDateString("pt-BR");
    }
  }

  // Configurar listeners de eventos
  function setupEventListeners() {
    elements.editProfileBtn.addEventListener("click", toggleEditMode);
    elements.saveProfileBtn.addEventListener("click", saveProfile);
    elements.cancelEditBtn.addEventListener("click", toggleEditMode);
    elements.logoutBtn.addEventListener("click", logout);
    elements.uploadPhotoBtn.addEventListener("click", () => {
      elements.photoInput.click();
    });
    elements.photoInput.addEventListener("change", handlePhotoUpload);

    // Event listeners para abas de listas
    document.querySelectorAll(".list-tab-btn").forEach((btn) => {
      btn.addEventListener("click", function () {
        switchListTab(this.dataset.list);
      });
    });
  }

  // Alternar modo edição
  function toggleEditMode() {
    isEditMode = !isEditMode;

    // Alternar estado dos inputs
    elements.nameInput.disabled = !isEditMode;
    elements.ageInput.disabled = !isEditMode;

    // Alternar visibilidade dos botões
    if (isEditMode) {
      elements.editProfileBtn.style.display = "none";
      elements.saveProfileBtn.style.display = "flex";
      elements.cancelEditBtn.style.display = "flex";
      elements.nameInput.focus();
    } else {
      elements.editProfileBtn.style.display = "flex";
      elements.saveProfileBtn.style.display = "none";
      elements.cancelEditBtn.style.display = "none";
    }
  }

  // Salvar perfil
  function saveProfile() {
    const nome = elements.nameInput.value.trim();
    const idade = parseInt(elements.ageInput.value) || 0;

    // Validação
    if (!nome) {
      alert("Por favor, insira um nome");
      return;
    }

    if (idade < 13 || idade > 120) {
      alert("Idade deve estar entre 13 e 120 anos");
      return;
    }

    // Salvar no Firebase
    window.firebaseAuth.saveUserProfile(
      nome,
      idade,
      currentUser.foto,
      function (success) {
        if (success) {
          currentUser.nome = nome;
          currentUser.idade = idade;
          elements.userName.textContent = nome;
          toggleEditMode();
          alert("Perfil atualizado com sucesso!");
        } else {
          alert("Erro ao atualizar perfil. Tente novamente.");
        }
      }
    );
  }

  // Gerenciar upload de foto
  function handlePhotoUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    // Validar tipo de arquivo
    if (!file.type.startsWith("image/")) {
      alert("Por favor, selecione uma imagem válida");
      return;
    }

    // Validar tamanho (máx 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert("Arquivo muito grande. Máximo 5MB.");
      return;
    }

    // Mostrar preview
    const reader = new FileReader();
    reader.onload = function (event) {
      elements.userProfilePicture.src = event.target.result;

      // Upload para Firebase Storage
      if (window.firebaseAuth.uploadProfilePhoto) {
        window.firebaseAuth.uploadProfilePhoto(file, function (photoUrl) {
          if (photoUrl) {
            currentUser.foto = photoUrl;
            alert("Foto atualizada com sucesso!");
          } else {
            alert("Erro ao fazer upload da foto");
          }
        });
      }
    };
    reader.readAsDataURL(file);

    // Limpar input
    elements.photoInput.value = "";
  }

  // Carregar listas do usuário
  function loadUserLists() {
    const listTypes = ["liked", "disliked", "watched", "watchLater"];

    listTypes.forEach((listType) => {
      window.firebaseAuth.loadUserList(listType, function (items) {
        displayListItems(listType, items || []);
      });
    });
  }

  // Exibir itens da lista
  function displayListItems(listType, items) {
    const container = elements.lists[listType];

    if (!container) return;

    container.innerHTML = "";

    if (items.length === 0) {
      container.innerHTML =
        '<div class="empty-message">Nenhum item nesta lista</div>';
      return;
    }

    items.forEach((item) => {
      const card = createListItemCard(item, listType);
      container.appendChild(card);
    });
  }

  // Criar cartão de item da lista
  function createListItemCard(item, listType) {
    const card = document.createElement("div");
    card.className = "list-item-card";

    const posterUrl = item.poster || "img/no-poster.png";
    const title = item.title || item.nome || "Sem Título";

    card.innerHTML = `
            <img src="${posterUrl}" alt="${title}" onerror="this.src='img/no-poster.png'">
            <div class="list-item-info">
                <div class="list-item-title">${title}</div>
                <button class="remove-list-btn" data-item-id="${item.id}">Remover</button>
            </div>
        `;

    // Evento para remover item
    card
      .querySelector(".remove-list-btn")
      .addEventListener("click", function () {
        removeFromList(item.id, listType);
      });

    // Evento para abrir detalhes (opcional)
    card.addEventListener("click", function (e) {
      if (!e.target.classList.contains("remove-list-btn")) {
        openItemDetails(item);
      }
    });

    return card;
  }

  // Alternar aba de lista
  function switchListTab(listType) {
    currentListType = listType;

    // Atualizar abas ativas
    document.querySelectorAll(".list-tab-btn").forEach((btn) => {
      btn.classList.remove("active");
      if (btn.dataset.list === listType) {
        btn.classList.add("active");
      }
    });

    // Mostrar/ocultar conteúdo
    Object.keys(elements.lists).forEach((type) => {
      elements.lists[type].style.display = type === listType ? "grid" : "none";
    });

    // Recarregar lista (para dados atualizados)
    window.firebaseAuth.loadUserList(listType, function (items) {
      displayListItems(listType, items || []);
    });
  }

  // Remover item da lista
  function removeFromList(itemId, listType) {
    if (confirm("Deseja remover este item?")) {
      window.firebaseAuth.removeItemFromList(
        itemId,
        listType,
        function (success) {
          if (success) {
            // Recarregar lista
            window.firebaseAuth.loadUserList(listType, function (items) {
              displayListItems(listType, items || []);
            });
          }
        }
      );
    }
  }

  // Abrir detalhes do item (redireciona para página de detalhes)
  function openItemDetails(item) {
    // Salvar item no localStorage para acesso em detalhes.js
    localStorage.setItem("selectedMovie", JSON.stringify(item));
    window.location.href = "#detalhes";
  }

  // Logout
  function logout() {
    if (confirm("Tem certeza que deseja sair?")) {
      window.firebaseAuth.logout(function () {
        redirectToLogin();
      });
    }
  }

  // Redirecionar para login
  function redirectToLogin() {
    alert("Sua sessão expirou. Faça login novamente.");
    window.location.href = "#login";
  }
})();
