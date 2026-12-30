import { getAdmins } from "./api.js";
import { redirectIfLogged } from "./auth.js";
redirectIfLogged();

const loginForm = document.getElementById("login-form");

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  try {
    const admins = await getAdmins();
    const admin = admins.find((a) => a.user === username && a.password === password);

    if (!admin) {
      Swal.fire("Error", "Usuario o contraseña incorrectos.", "error");
      return;
    }

    const session = { id: admin.id, user: admin.user, loginAt: Date.now() };
    localStorage.setItem("session", JSON.stringify(session));
    window.location.href = "panel.html";
  } catch (error) {
    Swal.fire("Error", "No pudimos conectar con el servidor.", "error");
  }
});