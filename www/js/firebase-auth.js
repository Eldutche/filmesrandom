// Firebase Authentication Manager
window.firebaseAuth = (function () {
  "use strict";

  let currentUser = null;
  let phoneConfirmationResult = null;

  return {
    currentUser: null,

    // Inicializar listener de autenticação com callback
    init: function (callback) {
      if (!window.auth) {
        console.error(
          "Firebase Auth não inicializado. Verifique firebase-config.js"
        );
        if (typeof callback === "function") callback(null);
        return;
      }

      window.auth.onAuthStateChanged(async (user) => {
        currentUser = user;
        firebaseAuth.currentUser = user;

        if (user) {
          console.log("✅ Usuário autenticado:", user.email);

          // Garantir que o perfil existe
          await firebaseAuth.ensureUserProfile(user);

          if (typeof callback === "function") {
            callback(user);
          }
        } else {
          console.log("❌ Nenhum usuário autenticado");
          if (typeof callback === "function") {
            callback(null);
          }
        }
      });
    },

    // Login com Email
    loginWithEmail: function (email, password, callback) {
      if (!email || !password) {
        this.showNotification("Preencha email e senha", "error");
        if (typeof callback === "function") callback(false);
        return;
      }

      window.auth
        .signInWithEmailAndPassword(email, password)
        .then((result) => {
          console.log("✅ Login bem-sucedido:", result.user.email);
          this.showNotification("Login realizado com sucesso!", "success");
          if (typeof callback === "function") callback(true);
        })
        .catch((error) => {
          console.error("❌ Erro ao fazer login:", error.message);
          this.showNotification("Erro: " + error.message, "error");
          if (typeof callback === "function") callback(false);
        });
    },

    // Cadastro com Email
    signupWithEmail: function (nome, email, password, callback) {
      if (!nome || !email || !password) {
        this.showNotification("Preencha todos os campos", "error");
        if (typeof callback === "function") callback(false);
        return;
      }

      window.auth
        .createUserWithEmailAndPassword(email, password)
        .then((result) => {
          result.user.updateProfile({
            displayName: nome,
          });

          firebaseAuth.createUserProfile(
            result.user.uid,
            {
              nome: nome,
              email: email,
              foto: "",
              idade: 0,
              criadoEm: new Date().toISOString(),
            },
            function (success) {
              if (success) {
                console.log("✅ Cadastro bem-sucedido");
                firebaseAuth.showNotification(
                  "Conta criada com sucesso!",
                  "success"
                );
                if (typeof callback === "function") callback(true);
              }
            }
          );
        })
        .catch((error) => {
          console.error("❌ Erro ao criar conta:", error.message);
          let errorMsg = error.message;
          if (error.code === "auth/email-already-in-use") {
            errorMsg = "Este email já está cadastrado";
          } else if (error.code === "auth/weak-password") {
            errorMsg = "Senha muito fraca. Use pelo menos 6 caracteres";
          }
          firebaseAuth.showNotification("Erro: " + errorMsg, "error");
          if (typeof callback === "function") callback(false);
        });
    },

    // Login com Google
    loginWithGoogle: function (callback) {
      const provider = new firebase.auth.GoogleAuthProvider();

      window.auth
        .signInWithPopup(provider)
        .then((result) => {
          console.log("✅ Login Google bem-sucedido:", result.user.email);

          firebaseAuth.ensureUserProfile(result.user, function () {
            firebaseAuth.showNotification("Bem-vindo de volta!", "success");
            if (typeof callback === "function") callback(true);
          });
        })
        .catch((error) => {
          console.error("❌ Erro Google Auth:", error.message);
          if (error.code !== "auth/popup-closed-by-user") {
            firebaseAuth.showNotification("Erro: " + error.message, "error");
          }
          if (typeof callback === "function") callback(false);
        });
    },

    // Login com Telefone
    loginWithPhoneNumber: function (phoneNumber, callback) {
      if (!phoneNumber) {
        this.showNotification("Insira um número de telefone", "error");
        if (typeof callback === "function") callback(false);
        return;
      }

      if (!window.recaptchaVerifier) {
        window.recaptchaVerifier = new firebase.auth.RecaptchaVerifier(
          "recaptcha",
          {
            size: "normal",
            callback: (response) => {
              console.log("reCAPTCHA verificado");
            },
            "expired-callback": () => {
              console.log("reCAPTCHA expirou");
            },
          }
        );
      }

      window.auth
        .signInWithPhoneNumber(phoneNumber, window.recaptchaVerifier)
        .then((confirmationResult) => {
          phoneConfirmationResult = confirmationResult;
          console.log("✅ SMS enviado com sucesso");
          firebaseAuth.showNotification(
            "SMS enviado! Verifique seu telefone",
            "success"
          );
          if (typeof callback === "function") callback(true);
        })
        .catch((error) => {
          console.error("❌ Erro ao enviar SMS:", error.message);
          firebaseAuth.showNotification("Erro: " + error.message, "error");
          if (typeof callback === "function") callback(false);
        });
    },

    // Verificar código SMS
    verifyPhoneCode: function (code, callback) {
      if (!phoneConfirmationResult) {
        this.showNotification("Solicite um código SMS primeiro", "error");
        if (typeof callback === "function") callback(false);
        return;
      }

      phoneConfirmationResult
        .confirm(code)
        .then((result) => {
          console.log("✅ Telefone verificado:", result.user.phoneNumber);

          firebaseAuth.ensureUserProfile(result.user, function () {
            firebaseAuth.showNotification(
              "Telefone verificado com sucesso!",
              "success"
            );
            if (typeof callback === "function") callback(true);
          });
        })
        .catch((error) => {
          console.error("❌ Erro ao verificar código:", error.message);
          firebaseAuth.showNotification("Código inválido", "error");
          if (typeof callback === "function") callback(false);
        });
    },

    // Logout
    logout: function (callback) {
      window.auth
        .signOut()
        .then(() => {
          console.log("✅ Usuário desconectado");
          currentUser = null;
          firebaseAuth.currentUser = null;
          firebaseAuth.showNotification("Você foi desconectado", "info");

          localStorage.removeItem("userEmail");
          localStorage.removeItem("userProfile");

          if (typeof callback === "function") callback(true);
        })
        .catch((error) => {
          console.error("❌ Erro ao desconectar:", error.message);
          if (typeof callback === "function") callback(false);
        });
    },

    // Criar perfil de usuário no banco
    createUserProfile: function (uid, userData, callback) {
      const profileData = {
        nome: userData.nome || "Usuário",
        email: userData.email || "",
        foto: userData.foto || "",
        idade: userData.idade || 0,
        criadoEm: userData.criadoEm || new Date().toISOString(),
        liked: [],
        disliked: [],
        watched: [],
        watchLater: [],
      };

      window.database
        .ref(`users/${uid}`)
        .set(profileData)
        .then(() => {
          console.log("✅ Perfil criado com sucesso");
          if (typeof callback === "function") callback(true);
        })
        .catch((error) => {
          console.error("❌ Erro ao criar perfil:", error.message);
          localStorage.setItem(
            `userProfile_${uid}`,
            JSON.stringify(profileData)
          );
          if (typeof callback === "function") callback(false);
        });
    },

    // Garantir que perfil existe
    ensureUserProfile: function (user, callback) {
      if (!user) {
        if (typeof callback === "function") callback(false);
        return;
      }

      window.database
        .ref(`users/${user.uid}`)
        .once("value", (snapshot) => {
          if (!snapshot.exists()) {
            // Novo usuário - criar perfil vazio e redirecionar para completar
            console.log(
              "🆕 Novo usuário detectado, redirecionando para completar perfil"
            );

            // Criar perfil inicial vazio
            firebaseAuth.createUserProfile(
              user.uid,
              {
                nome: "",
                email: user.email || "",
                foto: user.photoURL || "",
                idade: 0,
              },
              function (success) {
                // Redirecionar para página de completar perfil
                if (typeof $ !== "undefined" && $.mobile) {
                  $.mobile.pageContainer.pagecontainer(
                    "change",
                    "#complete-profile"
                  );
                } else {
                  window.location.hash = "#complete-profile";
                }
                if (typeof callback === "function") callback(true);
              }
            );
          } else {
            // Usuário existente - verificar se perfil está completo
            const profile = snapshot.val();
            if (
              profile.nome &&
              profile.nome.trim().length > 0 &&
              profile.idade &&
              profile.idade > 0
            ) {
              // Perfil completo
              if (typeof callback === "function") callback(true);
            } else {
              // Perfil incompleto - redirecionar para completar
              console.log(
                "⚠️ Perfil incompleto, redirecionando para completar"
              );
              if (typeof $ !== "undefined" && $.mobile) {
                $.mobile.pageContainer.pagecontainer(
                  "change",
                  "#complete-profile"
                );
              } else {
                window.location.hash = "#complete-profile";
              }
              if (typeof callback === "function") callback(true);
            }
          }
        })
        .catch((error) => {
          console.error("Erro ao verificar perfil:", error.message);
          if (typeof callback === "function") callback(false);
        });
    },

    // Carregar perfil do usuário
    loadUserProfile: function (callback) {
      const user = currentUser || window.auth.currentUser;

      if (!user) {
        console.log("Nenhum usuário para carregar perfil");
        if (typeof callback === "function") callback(null);
        return;
      }

      window.database
        .ref(`users/${user.uid}`)
        .once("value", (snapshot) => {
          if (snapshot.exists()) {
            const profile = snapshot.val();
            console.log("✅ Perfil carregado");
            if (typeof callback === "function") callback(profile);
          } else {
            console.log("Perfil não existe, criando novo...");
            firebaseAuth.ensureUserProfile(user, function () {
              window.database.ref(`users/${user.uid}`).once("value", (snap) => {
                if (typeof callback === "function") callback(snap.val());
              });
            });
          }
        })
        .catch((error) => {
          console.error("Erro ao carregar perfil:", error.message);
          const cached = localStorage.getItem(`userProfile_${user.uid}`);
          if (cached) {
            if (typeof callback === "function") callback(JSON.parse(cached));
          } else if (typeof callback === "function") {
            callback(null);
          }
        });
    },

    // Salvar/atualizar perfil
    saveUserProfile: function (nome, idade, foto, callback) {
      const user = currentUser || window.auth.currentUser;

      if (!user) {
        console.error("Nenhum usuário autenticado");
        if (typeof callback === "function") callback(false);
        return;
      }

      const updates = {
        nome: nome,
        idade: idade,
        foto: foto || "",
      };

      window.database
        .ref(`users/${user.uid}`)
        .update(updates)
        .then(() => {
          console.log("✅ Perfil atualizado");
          if (typeof callback === "function") callback(true);
        })
        .catch((error) => {
          console.error("❌ Erro ao atualizar perfil:", error.message);
          const cached = localStorage.getItem(`userProfile_${user.uid}`);
          if (cached) {
            const profile = JSON.parse(cached);
            profile.nome = nome;
            profile.idade = idade;
            profile.foto = foto;
            localStorage.setItem(
              `userProfile_${user.uid}`,
              JSON.stringify(profile)
            );
          }
          if (typeof callback === "function") callback(false);
        });
    },

    // Upload de foto de perfil
    uploadProfilePhoto: function (file, callback) {
      const user = currentUser || window.auth.currentUser;

      if (!user || !file) {
        if (typeof callback === "function") callback(null);
        return;
      }

      const storageRef = window.storage.ref(`perfis/${user.uid}/photo`);

      storageRef
        .put(file)
        .then((snapshot) => {
          return snapshot.ref.getDownloadURL();
        })
        .then((photoUrl) => {
          window.database.ref(`users/${user.uid}`).update({
            foto: photoUrl,
          });
          console.log("✅ Foto carregada");
          if (typeof callback === "function") callback(photoUrl);
        })
        .catch((error) => {
          console.error("❌ Erro ao fazer upload:", error.message);
          if (typeof callback === "function") callback(null);
        });
    },

    // Salvar item em lista do usuário
    saveItemToList: function (itemId, itemData, listType, callback) {
      const user = currentUser || window.auth.currentUser;
      listType = listType || "liked";

      if (!user) {
        const key = `${listType}_offline`;
        let list = JSON.parse(localStorage.getItem(key) || "[]");
        if (!list.find((item) => item.id === itemId)) {
          list.push(itemData);
          localStorage.setItem(key, JSON.stringify(list));
        }
        console.log(`📱 Modo offline: Salvo em ${listType}`);
        if (typeof callback === "function") callback(true);
        return;
      }

      const itemRef = window.database.ref(
        `users/${user.uid}/${listType}/${itemId}`
      );

      itemRef.once("value", (snapshot) => {
        if (!snapshot.exists()) {
          itemRef
            .set(itemData)
            .then(() => {
              console.log(`✅ Item adicionado a ${listType}`);
              if (typeof callback === "function") callback(true);
            })
            .catch((error) => {
              console.error("Erro ao salvar item:", error.message);
              if (typeof callback === "function") callback(false);
            });
        } else {
          console.log(`⚠️ Item já existe em ${listType}`);
          if (typeof callback === "function") callback(false);
        }
      });
    },

    // Remover item de lista
    removeItemFromList: function (itemId, listType, callback) {
      const user = currentUser || window.auth.currentUser;
      listType = listType || "liked";

      if (!user) {
        const key = `${listType}_offline`;
        let list = JSON.parse(localStorage.getItem(key) || "[]");
        list = list.filter((item) => item.id !== itemId);
        localStorage.setItem(key, JSON.stringify(list));
        if (typeof callback === "function") callback(true);
        return;
      }

      window.database
        .ref(`users/${user.uid}/${listType}/${itemId}`)
        .remove()
        .then(() => {
          console.log("✅ Item removido");
          if (typeof callback === "function") callback(true);
        })
        .catch((error) => {
          console.error("Erro ao remover item:", error.message);
          if (typeof callback === "function") callback(false);
        });
    },

    // Carregar lista do usuário
    loadUserList: function (listType, callback) {
      const user = currentUser || window.auth.currentUser;
      listType = listType || "liked";

      if (!user) {
        const key = `${listType}_offline`;
        const items = JSON.parse(localStorage.getItem(key) || "[]");
        if (typeof callback === "function") callback(items);
        return;
      }

      window.database
        .ref(`users/${user.uid}/${listType}`)
        .on("value", (snapshot) => {
          const items = [];
          snapshot.forEach((child) => {
            items.push({
              id: child.key,
              ...child.val(),
            });
          });
          console.log(`✅ Lista ${listType} carregada: ${items.length} itens`);
          if (typeof callback === "function") callback(items);
        });
    },

    // Exibir notificações
    showNotification: function (message, type) {
      type = type || "info";

      let prefix = "";
      switch (type) {
        case "success":
          prefix = "✅ ";
          break;
        case "error":
          prefix = "❌ ";
          break;
        case "info":
          prefix = "ℹ️ ";
          break;
        default:
          prefix = "📢 ";
      }

      console.log(prefix + message);

      const notificationEl = document.getElementById("notification");
      if (notificationEl) {
        notificationEl.textContent = prefix + message;
        notificationEl.className = `notification notification-${type}`;
        notificationEl.style.display = "block";

        setTimeout(() => {
          notificationEl.style.display = "none";
        }, 4000);
      }
    },
  };
})();

// Inicializar quando o documento estiver pronto
document.addEventListener("DOMContentLoaded", function () {
  console.log("🚀 Iniciando Firebase Auth...");
  if (window.firebaseAuth && window.firebaseAuth.init) {
    window.firebaseAuth.init(function (user) {
      if (user) {
        console.log("✅ Usuário já autenticado");
      } else {
        console.log("❌ Usuário não autenticado - ir para login");
      }
    });
  }
});
