import { getMembers, createMember, deleteMember, findMemberByDocument } from "./api.js";
import { validarSocio } from "./validators.js";
import { getSession, requireAuth, logout } from "./auth.js";

requireAuth();

const session = getSession();
if (session) {
  document.getElementById("greeting").textContent = `Hola, ${session.user}`;
}

document.getElementById("logout-btn").addEventListener("click", async () => {
  const respuesta = await Swal.fire({
    title: "¿Cerrar sesión?",
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "Sí, salir",
    cancelButtonText: "Cancelar",
  });

  if (respuesta.isConfirmed) {
    logout();
  }
});
const membersList = document.getElementById("members-list");

function showMessage(text) {
  membersList.innerHTML = `<p class="text-gray-500">${text}</p>`;
}

function renderMembers(members) {
  membersList.innerHTML = "";

  members.forEach((member) => {
    membersList.innerHTML += `
      <div class="bg-white border border-stone-300 rounded-md p-3 mb-2 flex justify-between items-center">
        <div>
          <p class="font-bold">${member.name}</p>
          <p>Documento: ${member.document}</p>
          <p>Plan: ${member.plan}</p>
        </div>
        <button data-id="${member.id}" class="delete-btn border border-green-800 text-green-800 p-2 rounded-md hover:bg-green-100">
          Eliminar
        </button>
      </div>
    `;
  });
}

async function loadMembers() {
  showMessage("Cargando socios...");

  try {
    const members = await getMembers();

    if (members.length === 0) {
      showMessage("No hay socios registrados.");
    } else {
      renderMembers(members);
    }
  } catch (error) {
    showMessage("No pudimos conectar con el servidor.");
  }
}

loadMembers();
const memberForm = document.getElementById("member-form");
const submitBtn = document.getElementById("submit-btn");

memberForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const member = {
    name: document.getElementById("name").value.trim(),
    document: document.getElementById("document").value.trim(),
    birthDate: document.getElementById("birthDate").value,
    plan: document.getElementById("plan").value,
  };

  const validacion = validarSocio(member);
  if (!validacion.ok) {
    Swal.fire("Revisa los datos", validacion.mensaje, "warning");
    return;
  }

  submitBtn.disabled = true;

  try {
    const repetido = await findMemberByDocument(member.document);

    if (repetido) {
      Swal.fire("Documento repetido", "Ya existe un socio con ese documento.", "error");
      return;
    }

    await createMember(member);
    Swal.fire("Listo", "Socio registrado.", "success");
    memberForm.reset();
    loadMembers();
  } catch (error) {
    Swal.fire("Error", "No se pudo registrar el socio.", "error");
  } finally {
    submitBtn.disabled = false;
  }
});
membersList.addEventListener("click", async (event) => {
  if (!event.target.classList.contains("delete-btn")) {
    return;
  }

  const id = event.target.dataset.id;

  const respuesta = await Swal.fire({
    title: "¿Eliminar socio?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Sí, eliminar",
    cancelButtonText: "Cancelar",
  });

  if (!respuesta.isConfirmed) {
    return;
  }

  try {
    await deleteMember(id);
    Swal.fire("Eliminado", "El socio fue eliminado.", "success");
    loadMembers();
  } catch (error) {
    Swal.fire("Error", "No se pudo eliminar el socio.", "error");
  }
});