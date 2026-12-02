import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, FacebookAuthProvider, signInWithPopup, createUserWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyCBcQtphZoAaxbsDExZS6fFOYhRHHqKxzk",
  authDomain: "login-confirebase.firebaseapp.com",
  projectId: "login-confirebase",
  storageBucket: "login-confirebase.firebasestorage.app",
  messagingSenderId: "44124389633",
  appId: "1:44124389633:web:3e14f08c6ed44a37675b00",
  measurementId: "G-QLNXWTB3VZ"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new FacebookAuthProvider();

const formRegistro = document.getElementById("formRegistro");
if (formRegistro) {
  formRegistro.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("username").value;
    const password = document.getElementById("password").value;
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      Swal.fire({ icon: "success", title: "Registrado", text: "Usuario creado correctamente" });
    } catch (error) {
      Swal.fire({ icon: "error", title: "Error", text: error.message });
    }
  });
}

const btnFacebook = document.getElementById("btnFacebook");
if (btnFacebook) {
  btnFacebook.addEventListener("click", async () => {
    try {
      const result = await signInWithPopup(auth, provider);
      Swal.fire({
        icon: "success",
        title: "Bienvenido",
        text: `Iniciaste sesión como ${result.user.displayName || result.user.email}`
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error al iniciar sesión",
        text: error.message
      });
    }
  });
}