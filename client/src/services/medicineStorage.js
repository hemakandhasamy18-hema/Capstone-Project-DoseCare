const API_URL = "https://capstone-project-dosecare-1.onrender.com/api/medicines";

export const addMedicine = async(medicineData) => {
    const token = localStorage.getItem("token");

    const response = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(medicineData),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Failed to add medicine");
    }

    return data;
};

export const getMedicines = async() => {
    const token = localStorage.getItem("token");

    const response = await fetch(API_URL, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Failed to fetch medicines");
    }

    return data;
};