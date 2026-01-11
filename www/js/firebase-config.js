// Firebase Configuration
// Substitua com suas credenciais do Firebase Console
const firebaseConfig = {
  apiKey: "AIzaSyBOLSCgGlENpcYCuBVfbm8dX339OtapO5A",
  authDomain: "movierandom-88294.firebaseapp.com",
  projectId: "movierandom-88294",
  storageBucket: "movierandom-88294.firebasestorage.app",
  messagingSenderId: "877163683882",
  appId: "1:877163683882:web:30a0fa9e3983465304a353",
};

// Initialize Firebase (usando compat)
try {
  firebase.initializeApp(firebaseConfig);

  // Get references
  window.auth = firebase.auth();
  window.database = firebase.database();
  window.storage = firebase.storage();

  console.log("✅ Firebase inicializado com sucesso!");
  console.log("- Autenticação:", typeof window.auth);
  console.log("- Database:", typeof window.database);
  console.log("- Storage:", typeof window.storage);
} catch (error) {
  console.error("❌ Erro ao inicializar Firebase:", error.message);
}
