import { getMembers, createMember, deleteMember } from "./api.js";
import { validarSocio } from "./validators.js";

const membersList = document.getElementById("members-list");

function showMessage(text) {
  membersList.innerHTML = `<p class="text-gray-500">${text}</p>`;
}

function renderMembers(members) {
  membersList.innerHTML = "";

  members.forEach((member) => {
    membersList.innerHTML += `
      <div class="border p-3 mb-2 flex justify-between items-center">
        <div>
          <p class="font-bold">${member.name}</p>
          <p>Documento: ${member.document}</p>
          <p>Plan: ${member.plan}</p>
        </div>
        <button data-id="${member.id}" class="delete-btn bg-red-500 text-white p-2 rounded">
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
    alert(validacion.mensaje);
    return;
  }

  submitBtn.disabled = true;

  try {
    const members = await getMembers();
    const repetido = members.some((m) => m.document === member.document);

    if (repetido) {
      alert("Ya existe un socio con ese documento.");
      return;
    }

    await createMember(member);
    memberForm.reset();
    loadMembers();
  } catch (error) {
    alert("No se pudo registrar el socio.");
  } finally {
    submitBtn.disabled = false;
  }
});
membersList.addEventListener("click", async (event) => {
  if (!event.target.classList.contains("delete-btn")) {
    return;
  }

  const id = event.target.dataset.id;

  try {
    await deleteMember(id);
    loadMembers();
  } catch (error) {
    alert("No se pudo eliminar el socio.");
  }
});