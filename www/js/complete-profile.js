// Gerenciamento da página de completar perfil
let selectedPhotoFile = null;

// Preview da foto
function previewProfilePhoto(event) {
  const file = event.target.files[0];
  if (!file) return;

  // Validar tipo
  if (!file.type.startsWith("image/")) {
    alert("Por favor, selecione uma imagem válida");
    return;
  }

  // Validar tamanho (max 5MB)
  if (file.size > 5 * 1024 * 1024) {
    alert("Arquivo muito grande. Máximo 5MB.");
    return;
  }

  // Guardar arquivo
  selectedPhotoFile = file;

  // Mostrar preview
  const reader = new FileReader();
  reader.onload = function (e) {
    document.getElementById("profilePhotoPreview").src = e.target.result;
  };
  reader.readAsDataURL(file);
}

// Completar perfil do novo usuário
function completeUserProfile(event) {
  event.preventDefault();

  const nome = document.getElementById("profileName").value.trim();
  const idade = parseInt(document.getElementById("profileAge").value) || 0;

  // Validações
  if (!nome) {
    alert("Por favor, insira seu nome");
    return;
  }

  if (idade < 13 || idade > 120) {
    alert("Idade deve estar entre 13 e 120 anos");
    return;
  }

  // Botão desabilitado durante upload
  const submitBtn = event.target.querySelector("button");
  submitBtn.disabled = true;
  submitBtn.textContent = "Salvando...";

  // Se houver foto, fazer upload primeiro
  if (
    selectedPhotoFile &&
    window.firebaseAuth &&
    window.firebaseAuth.uploadProfilePhoto
  ) {
    window.firebaseAuth.uploadProfilePhoto(
      selectedPhotoFile,
      function (photoUrl) {
        // Salvar perfil com foto
        saveFinalProfile(nome, idade, photoUrl || "", submitBtn);
      }
    );
  } else {
    // Salvar perfil sem foto
    saveFinalProfile(nome, idade, "", submitBtn);
  }
}

// Salvar perfil final e redirecionar
function saveFinalProfile(nome, idade, foto, submitBtn) {
  if (!window.firebaseAuth || !window.firebaseAuth.saveUserProfile) {
    alert("Erro: Firebase não inicializado");
    submitBtn.disabled = false;
    submitBtn.textContent = "Começar a Explorar";
    return;
  }

  window.firebaseAuth.saveUserProfile(nome, idade, foto, function (success) {
    if (success) {
      console.log("✅ Perfil completado");

      // Redirecionar para home
      if (typeof $ !== "undefined" && $.mobile) {
        $.mobile.pageContainer.pagecontainer("change", "#home");
      } else {
        window.location.hash = "#home";
      }
    } else {
      alert("Erro ao salvar perfil. Tente novamente.");
      submitBtn.disabled = false;
      submitBtn.textContent = "Começar a Explorar";
    }
  });
}

// Função para verificar se perfil está completo
function isProfileComplete(profile) {
  if (!profile) return false;
  return (
    profile.nome &&
    profile.nome.trim().length > 0 &&
    profile.idade &&
    profile.idade > 0
  );
}

// Pré-popular nome se disponível (para Google)
document.addEventListener("pageshow", function (e) {
  if (e.target.id === "complete-profile") {
    const user = window.auth && window.auth.currentUser;
    if (user && user.displayName) {
      document.getElementById("profileName").value = user.displayName;
    }
  }
});
