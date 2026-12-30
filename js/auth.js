const TREINTA_MINUTOS = 30 * 60 * 1000;

export function getSession() {
  return JSON.parse(localStorage.getItem("session"));
}

export function logout() {
  localStorage.removeItem("session");
  window.location.href = "login.html";
}

export function requireAuth() {
  const session = getSession();

  if (!session || Date.now() - session.loginAt > TREINTA_MINUTOS) {
    logout();
  }
}

export function redirectIfLogged() {
  if (getSession()) {
    window.location.href = "panel.html";
  }
}