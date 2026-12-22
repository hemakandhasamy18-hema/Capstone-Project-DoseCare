const API_URL = "https://capstone-project-dosecare-1.onrender.com/api/family";

export const getAuthToken = () => {
  return localStorage.getItem("token") || sessionStorage.getItem("token") || "";
};

export const hasAuthenticatedSession = () => {
  const token = getAuthToken();
  return Boolean(
    token &&
      token !== "dosecare-demo-session" &&
      token !== "undefined" &&
      token !== "null"
  );
};

const getHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${getAuthToken()}`,
});

const parseResponse = async (response, fallbackMessage) => {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || fallbackMessage);
  }
  return data;
};

export const fetchFamilyMembers = async () => {
  const response = await fetch(API_URL, {
    method: "GET",
    headers: getHeaders(),
  });
  return parseResponse(response, "Failed to load family members");
};

export const createFamilyMember = async (payload) => {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(payload),
  });
  return parseResponse(response, "Failed to add family member");
};

export const updateFamilyMember = async (id, payload) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify(payload),
  });
  return parseResponse(response, "Failed to update family member");
};

export const deleteFamilyMember = async (id) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
    headers: getHeaders(),
  });
  return parseResponse(response, "Failed to delete family member");
};

export const fetchMemberMedicines = async (memberId) => {
  const response = await fetch(`${API_URL}/${memberId}/medicines`, {
    method: "GET",
    headers: getHeaders(),
  });
  return parseResponse(response, "Failed to load member medicines");
};

export const addMemberMedicine = async (memberId, payload) => {
  const response = await fetch(`${API_URL}/${memberId}/medicines`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(payload),
  });
  return parseResponse(response, "Failed to add medicine");
};

export const updateMemberMedicine = async (memberId, medicineId, payload) => {
  const response = await fetch(`${API_URL}/${memberId}/medicines/${medicineId}`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify(payload),
  });
  return parseResponse(response, "Failed to update medicine");
};

export const updateMemberMedicineStatus = async (memberId, medicineId, status) => {
  const response = await fetch(
    `${API_URL}/${memberId}/medicines/${medicineId}/status`,
    {
      method: "PATCH",
      headers: getHeaders(),
      body: JSON.stringify({ status }),
    }
  );
  return parseResponse(response, "Failed to update medicine status");
};

export const deleteMemberMedicine = async (memberId, medicineId) => {
  const response = await fetch(`${API_URL}/${memberId}/medicines/${medicineId}`, {
    method: "DELETE",
    headers: getHeaders(),
  });
  return parseResponse(response, "Failed to delete medicine");
};
