import { API_URL } from "./config.js";

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!res.ok) {
    throw new Error(`Error ${res.status}`);
  }

  return res.json();
}

export const getMembers = () => request("/members");

export const createMember = (member) =>
  request("/members", {
    method: "POST",
    body: JSON.stringify(member),
  });

export const deleteMember = (id) =>
  request(`/members/${id}`, { method: "DELETE" });