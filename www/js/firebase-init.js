// Inicialização e Redirecionamento do Firebase
(function () {
  "use strict";

  let attemptCount = 0;
  const maxAttempts = 10;

  // Aguardar que o Firebase seja inicializado
  function initFirebaseApp() {
    attemptCount++;

    // Verificações de disponibilidade
    const hasFirebaseAuth = typeof window.firebaseAuth !== "undefined";
    const hasAuth = typeof window.auth !== "undefined";
    const hasDatabase = typeof window.database !== "undefined";

    if (!hasFirebaseAuth) {
      if (attemptCount >= maxAttempts) {
        console.error(
          "❌ Erro: Firebase Auth não inicializado após",
          maxAttempts,
          "tentativas"
        );
        console.error("Verifique:");
        console.error("1. firebase-config.js está carregado?");
        console.error("2. window.auth está definido?");
        console.error("3. Há erro na console?");
        return;
      }
      console.warn(
        `⏳ Tentativa ${attemptCount}/${maxAttempts}: Aguardando Firebase Auth...`
      );
      setTimeout(initFirebaseApp, 500);
      return;
    }

    // Inicializar Firebase Auth com callback
    if (window.firebaseAuth && window.firebaseAuth.init) {
      console.log("✅ Firebase Auth encontrado. Inicializando...");
      window.firebaseAuth.init(function (user) {
        if (user) {
          console.log("✅ Usuário autenticado:", user.email);
          redirectToPage("home");
        } else {
          console.log(
            "⚠️ Nenhum usuário autenticado - redirecionando para login"
          );
          redirectToPage("login");
        }
      });
    } else {
      console.error("❌ firebaseAuth.init não é uma função");
    }
  }

  // Função para redirecionar entre páginas
  function redirectToPage(pageId) {
    // Se usar jQuery Mobile
    if (typeof $ !== "undefined" && $.mobile) {
      try {
        $.mobile.pageContainer.pagecontainer("change", "#" + pageId);
        console.log("📄 Redirecionado para:", pageId);
      } catch (e) {
        window.location.hash = "#" + pageId;
      }
    } else {
      // Fallback simples
      window.location.hash = "#" + pageId;
      console.log("📄 Redirecionado (fallback) para:", pageId);
    }
  }

  // Chamar quando o documento estiver pronto
  if (document.readyState === "loading") {
    console.log("⏳ DOM ainda está carregando, aguardando DOMContentLoaded...");
    document.addEventListener("DOMContentLoaded", initFirebaseApp);
  } else {
    console.log("✅ DOM já está pronto, inicializando...");
    setTimeout(initFirebaseApp, 100);
  }

  // Expor função globalmente para debugging
  window.firebaseRedirectDebug = redirectToPage;
  window.firebaseInitDebug = function () {
    console.log("🔍 Debug Info:");
    console.log("- window.firebaseAuth:", typeof window.firebaseAuth);
    console.log("- window.auth:", typeof window.auth);
    console.log("- window.database:", typeof window.database);
    console.log("- window.storage:", typeof window.storage);
    console.log("- Tentativas:", attemptCount + "/" + maxAttempts);
  };
})();
