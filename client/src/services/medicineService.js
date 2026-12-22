const API_URL = "https://capstone-project-dosecare-1.onrender.com/api/medicines";

const getToken = () => {
  return (
    localStorage.getItem("token") ||
    sessionStorage.getItem("token")
  );
};

const getHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${getToken()}`,
});

export const getMedicines = async () => {
  const response = await fetch(API_URL, {
    method: "GET",
    headers: getHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch medicines");
  }

  return data;
};

export const addMedicine = async (medicineData) => {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(medicineData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to add medicine");
  }

  return data;
};

export const updateMedicine = async (id, medicineData) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify(medicineData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to update medicine");
  }

  return data;
};

export const deleteMedicine = async (id) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
    headers: getHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to delete medicine");
  }

  return data;
};

export default {
  getMedicines,
  addMedicine,
  updateMedicine,
  deleteMedicine,
};
