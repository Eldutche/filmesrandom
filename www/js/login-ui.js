// Login Page UI Management

function switchLoginTab(tab) {
  // Hide all tabs
  document.getElementById("login-tab").classList.remove("active");
  document.getElementById("signup-tab").classList.remove("active");

  // Remove active from buttons
  document
    .querySelectorAll(".tab-btn")
    .forEach((btn) => btn.classList.remove("active"));

  // Show selected tab
  document.getElementById(tab + "-tab").classList.add("active");
  event.target.classList.add("active");
}

function handleEmailLogin(event) {
  event.preventDefault();
  const email = document.getElementById("loginEmail").value;
  const password = document.getElementById("loginPassword").value;

  if (!email || !password) {
    firebaseAuth.showNotification("Preencha todos os campos", "error");
    return;
  }

  firebaseAuth.loginWithEmail(email, password);
}

function handleEmailSignup(event) {
  event.preventDefault();
  const nome = document.getElementById("signupName").value;
  const email = document.getElementById("signupEmail").value;
  const password = document.getElementById("signupPassword").value;
  const confirmPassword = document.getElementById(
    "signupPasswordConfirm"
  ).value;

  if (!nome || !email || !password || !confirmPassword) {
    firebaseAuth.showNotification("Preencha todos os campos", "error");
    return;
  }

  if (password !== confirmPassword) {
    firebaseAuth.showNotification("As senhas não conferem", "error");
    return;
  }

  if (password.length < 6) {
    firebaseAuth.showNotification(
      "A senha deve ter pelo menos 6 caracteres",
      "error"
    );
    return;
  }

  firebaseAuth.signupWithEmail(email, password, nome);
}

function showPhoneLoginForm() {
  document.getElementById("phoneLoginForm").style.display = "block";
}

function hidePhoneLoginForm() {
  document.getElementById("phoneLoginForm").style.display = "none";
  document.getElementById("phoneCodeContainer").style.display = "none";
}

function sendPhoneSMS() {
  const phoneNumber = document.getElementById("phoneNumber").value;

  if (!phoneNumber) {
    firebaseAuth.showNotification("Digite um número de telefone", "error");
    return;
  }

  firebaseAuth.loginWithPhoneNumber(phoneNumber);
}

function verifyPhoneCode() {
  const code = document.getElementById("phoneCode").value;

  if (!code) {
    firebaseAuth.showNotification("Digite o código", "error");
    return;
  }

  firebaseAuth.verifyPhoneCode(code);
}

// Logout from menu
function logout() {
  if (confirm("Deseja realmente desconectar?")) {
    firebaseAuth.logout();
  }
}
