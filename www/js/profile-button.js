// Controlar visibilidade do botão de perfil baseado no estado de autenticação
(function () {
  "use strict";

  function updateProfileButtonVisibility() {
    const profileBtn = document.getElementById("profileHeaderBtn");
    if (!profileBtn) return;

    const user = window.auth && window.auth.currentUser;

    if (user) {
      profileBtn.style.display = "block";
      // Se houver foto do usuário, mostrar em outro lugar?
      console.log("👤 Botão de perfil mostrado");
    } else {
      profileBtn.style.display = "none";
      console.log("👤 Botão de perfil oculto");
    }
  }

  // Inicializar quando Firebase Auth estiver pronto
  const checkAndUpdate = setInterval(function () {
    if (window.auth && window.firebaseAuth) {
      clearInterval(checkAndUpdate);

      // Atualizar quando page show
      document.addEventListener("pageshow", updateProfileButtonVisibility);

      // Atualizar quando autenticação mudar
      window.auth.onAuthStateChanged(updateProfileButtonVisibility);

      // Atualizar imediatamente
      updateProfileButtonVisibility();
    }
  }, 100);

  // Fallback após 5 segundos
  setTimeout(function () {
    clearInterval(checkAndUpdate);
    updateProfileButtonVisibility();
  }, 5000);
})();
