import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "dosecare_app_state_v2";
const API_MEDICINES_URL = "https://capstone-project-dosecare-1.onrender.com/api/medicines";

const SAMPLE_MEDICINE_IDS = new Set([
  "med-1",
  "med-2",
  "med-3",
  "med-4",
  "med-5",
  "med-6",
  "med-7",
]);

const SAMPLE_NOTIFICATION_IDS = new Set([
  "notif-1",
  "notif-2",
  "notif-3",
  "notif-4",
  "notif-5",
]);

const SAMPLE_FAMILY_MEMBER_IDS = new Set(["self", "mom", "dad"]);

const getRealToken = () => {
  const token =
    localStorage.getItem("token") || sessionStorage.getItem("token") || "";
  if (
    !token ||
    token === "dosecare-demo-session" ||
    token === "undefined" ||
    token === "null"
  ) {
    return "";
  }
  return token;
};

const isObjectId = (id) => /^[a-f0-9]{24}$/i.test(String(id || ""));

const todayISO = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const mapApiMedicine = (doc) => ({
  id: doc._id,
  _id: doc._id,
  name: doc.medicineName,
  medicineName: doc.medicineName,
  dosage: doc.dosage,
  frequency: doc.frequency || "Daily",
  weekDay: "",
  time: doc.time || "08:00 AM",
  hour: "08",
  minute: "00",
  period: "AM",
  date: doc.date || todayISO(),
  food: "After Food",
  status: doc.status || "Upcoming",
  snoozedUntil: "",
  category: "Daily Care",
  stockRemaining: 30,
  stockTotal: 30,
  dosesPerDay: 1,
  memberId: "self",
  notes: doc.notes || "",
  safetyLevel: "Safe",
  safetyTip: doc.notes || "Follow prescribed timing consistently.",
  interactions: [],
});

const getInitialUser = () => {
  try {
    const raw =
      localStorage.getItem("user") || sessionStorage.getItem("user");
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        name: parsed.name || "User",
        email: parsed.email || "",
        age: parsed.age || "",
        bloodGroup: parsed.bloodGroup || "",
        allergies: parsed.allergies || "",
        emergencyContact: parsed.emergencyContact || "",
        careGoal: parsed.careGoal || "",
      };
    }
  } catch {
    // fallback below
  }
  return {
    name: "User",
    email: "",
    age: "",
    bloodGroup: "",
    allergies: "",
    emergencyContact: "",
    careGoal: "",
  };
};

const buildInitialState = () => ({
  medicines: [],
  familyMembers: [],
  notifications: [],
  calendarLogs: {},
  xp: 0,
  streakDays: 0,
  comfortMode: false,
  voiceEnabled: true,
  reminderLeadMinutes: 15,
});

const DoseCareContext = createContext(null);

export function DoseCareProvider({ children }) {
  const [user, setUser] = useState(getInitialUser);
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        const cleanedMedicines = Array.isArray(parsed.medicines)
          ? parsed.medicines.filter((m) => !SAMPLE_MEDICINE_IDS.has(m?.id))
          : [];
        const cleanedNotifications = Array.isArray(parsed.notifications)
          ? parsed.notifications.filter((n) => !SAMPLE_NOTIFICATION_IDS.has(n?.id))
          : [];
        const cleanedFamilyMembers = Array.isArray(parsed.familyMembers)
          ? parsed.familyMembers.filter((f) => !SAMPLE_FAMILY_MEMBER_IDS.has(f?.id))
          : [];

        return {
          ...buildInitialState(),
          ...parsed,
          medicines: cleanedMedicines,
          familyMembers: cleanedFamilyMembers,
          notifications: cleanedNotifications,
        };
      }
    } catch {
      // ignore corrupted storage
    }
    return buildInitialState();
  });

  const [toast, setToast] = useState(null);
  const [voiceModalOpen, setVoiceModalOpen] = useState(false);

  const loadMedicinesFromServer = useCallback(async () => {
    const token = getRealToken();
    if (!token) return;
    try {
      const response = await fetch(API_MEDICINES_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) return;
      const data = await response.json();
      if (Array.isArray(data.medicines)) {
        setState((prev) => ({
          ...prev,
          medicines: data.medicines.map(mapApiMedicine),
        }));
      }
    } catch {
      // Keep current state if backend is unreachable
    }
  }, []);

  useEffect(() => {
    let active = true;
    const token = getRealToken();
    if (!token) return undefined;

    fetch(API_MEDICINES_URL, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data || !Array.isArray(data.medicines)) return;
        setState((prev) => ({
          ...prev,
          medicines: data.medicines.map(mapApiMedicine),
        }));
      })
      .catch(() => {
        // ignore network error
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    if (state.comfortMode) {
      document.documentElement.classList.add("comfort-mode");
    } else {
      document.documentElement.classList.remove("comfort-mode");
    }
  }, [state.comfortMode]);

  const showToast = (title, description = "", type = "success") => {
    const id = Date.now();
    setToast({ id, title, description, type });
    setTimeout(() => {
      setToast((curr) => (curr && curr.id === id ? null : curr));
    }, 3600);
  };

  const syncUserFromStorage = () => {
    setUser(getInitialUser());
    loadMedicinesFromServer();
  };

  const updateUserProfile = (updates) => {
    setUser((prev) => {
      const next = { ...prev, ...updates };
      try {
        if (localStorage.getItem("token")) {
          localStorage.setItem("user", JSON.stringify(next));
        } else {
          sessionStorage.setItem("user", JSON.stringify(next));
        }
      } catch {
        // ignore
      }
      return next;
    });
    showToast("Profile updated", "Your health preferences have been saved.");
  };

  const markDoseTaken = (id) => {
    let medName = "";
    let wasAlreadyTaken = false;

    setState((prev) => {
      const medicines = prev.medicines.map((m) => {
        if (m.id !== id) return m;
        medName = m.name;
        if (m.status === "Taken") {
          wasAlreadyTaken = true;
          return m;
        }
        return {
          ...m,
          status: "Taken",
          snoozedUntil: "",
          stockRemaining: Math.max(0, (m.stockRemaining ?? 10) - 1),
        };
      });

      if (wasAlreadyTaken) return prev;

      const newNotification = {
        id: `notif-${Date.now()}`,
        category: "dose",
        title: `${medName} marked as taken`,
        message: "Dose completed and logged to your daily schedule.",
        time: "Just now",
        read: false,
        path: "/reminders",
      };

      return {
        ...prev,
        medicines,
        notifications: [newNotification, ...prev.notifications].slice(0, 12),
      };
    });

    const token = getRealToken();
    if (token && isObjectId(id) && !wasAlreadyTaken) {
      fetch(`${API_MEDICINES_URL}/${id}/taken`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }

    if (medName && !wasAlreadyTaken) {
      showToast(
        `${medName} completed!`,
        "Your daily medicine schedule has been updated.",
        "celebrate"
      );
    }
  };

  const snoozeDose = (id, minutes = 15) => {
    const target = new Date(Date.now() + minutes * 60000);
    const label = target.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    let medName = "";
    setState((prev) => {
      const medicines = prev.medicines.map((m) => {
        if (m.id !== id) return m;
        medName = m.name;
        return {
          ...m,
          status: "Snoozed",
          snoozedUntil: label,
        };
      });

      const newNotif = {
        id: `notif-${Date.now()}`,
        category: "dose",
        title: `Snoozed ${medName} (+${minutes}m)`,
        message: `Gentle reminder rescheduled for ${label}.`,
        time: "Just now",
        read: false,
        path: "/reminders",
      };

      return {
        ...prev,
        medicines,
        notifications: [newNotif, ...prev.notifications].slice(0, 12),
      };
    });

    if (medName) {
      showToast(
        `${medName} snoozed`,
        `We'll remind you again at ${label}.`,
        "info"
      );
    }
  };

  const recoverMissedDose = (id, action) => {
    let medName = "";
    setState((prev) => {
      const medicines = prev.medicines.map((m) => {
        if (m.id !== id) return m;
        medName = m.name;
        if (action === "take_now") {
          return {
            ...m,
            status: "Taken",
            snoozedUntil: "",
            stockRemaining: Math.max(0, (m.stockRemaining ?? 10) - 1),
          };
        }
        return {
          ...m,
          status: "Upcoming",
          snoozedUntil: "Rescheduled next cycle",
        };
      });

      return {
        ...prev,
        medicines,
      };
    });

    const token = getRealToken();
    if (token && isObjectId(id)) {
      fetch(`${API_MEDICINES_URL}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: action === "take_now" ? "Taken" : "Upcoming",
        }),
      }).catch(() => {});
    }

    if (medName) {
      showToast(
        action === "take_now"
          ? `${medName} logged safely`
          : `${medName} shifted to next schedule`,
        action === "take_now"
          ? "Missed dose recovered."
          : "Never double-dose — schedule adjusted cleanly.",
        "success"
      );
    }
  };

  const addMedicine = (medicineData) => {
    const tempId = `med-${Date.now()}`;
    const newMed = {
      id: tempId,
      name: medicineData.name,
      dosage: medicineData.dosage,
      frequency: medicineData.frequency || "Daily",
      weekDay: medicineData.weekDay || "",
      time: medicineData.time || "08:00 AM",
      hour: medicineData.hour || "08",
      minute: medicineData.minute || "00",
      period: medicineData.period || "AM",
      date: medicineData.date || todayISO(),
      food: medicineData.food || "After Food",
      status: medicineData.status || "Upcoming",
      snoozedUntil: "",
      category: medicineData.category || "Daily Care",
      stockRemaining: Number(medicineData.stockRemaining ?? 30),
      stockTotal: Number(medicineData.stockTotal ?? 30),
      dosesPerDay: Number(medicineData.dosesPerDay ?? 1),
      memberId: medicineData.memberId || "self",
      notes: medicineData.notes || "",
      safetyLevel: medicineData.safetyLevel || "Safe",
      safetyTip:
        medicineData.safetyTip ||
        `Follow ${medicineData.food || "prescribed"} timing consistently.`,
      interactions: medicineData.interactions || [],
    };

    setState((prev) => ({
      ...prev,
      medicines: [newMed, ...prev.medicines],
      xp: prev.xp + 20,
      notifications: [
        {
          id: `notif-${Date.now()}`,
          category: "dose",
          title: `Added ${newMed.name} (${newMed.dosage})`,
          message: `Scheduled at ${newMed.time} • ${newMed.food}.`,
          time: "Just now",
          read: false,
          path: "/medicines",
        },
        ...prev.notifications,
      ].slice(0, 12),
    }));

    const token = getRealToken();
    if (token) {
      fetch(API_MEDICINES_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          medicineName: newMed.name,
          dosage: newMed.dosage,
          date: newMed.date,
          time: newMed.time,
          notes: newMed.notes,
          status: "Upcoming",
        }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.medicine?._id) {
            setState((prev) => ({
              ...prev,
              medicines: prev.medicines.map((m) =>
                m.id === tempId
                  ? { ...m, id: data.medicine._id, _id: data.medicine._id }
                  : m
              ),
            }));
          }
        })
        .catch(() => {});
    }

    showToast(`${newMed.name} added`, "Added to your medicine schedule.");
    return newMed;
  };

  const updateMedicine = (id, updates) => {
    setState((prev) => ({
      ...prev,
      medicines: prev.medicines.map((m) =>
        m.id === id ? { ...m, ...updates } : m
      ),
    }));

    const token = getRealToken();
    if (token && isObjectId(id)) {
      fetch(`${API_MEDICINES_URL}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          medicineName: updates.name,
          dosage: updates.dosage,
          date: updates.date,
          time: updates.time,
          notes: updates.notes,
          status: updates.status,
        }),
      }).catch(() => {});
    }

    showToast("Medicine updated", "Your schedule changes have been saved.");
  };

  const deleteMedicine = (id) => {
    const target = state.medicines.find((m) => m.id === id);
    setState((prev) => ({
      ...prev,
      medicines: prev.medicines.filter((m) => m.id !== id),
    }));

    const token = getRealToken();
    if (token && isObjectId(id)) {
      fetch(`${API_MEDICINES_URL}/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }

    if (target) {
      showToast(`${target.name} removed`, "Medicine deleted from your list.", "info");
    }
  };

  const restockMedicine = (id, amount = 30) => {
    let medName = "";
    setState((prev) => {
      const medicines = prev.medicines.map((m) => {
        if (m.id !== id) return m;
        medName = m.name;
        const nextTotal = Math.max(m.stockTotal || 30, (m.stockRemaining || 0) + amount);
        return {
          ...m,
          stockRemaining: (m.stockRemaining || 0) + amount,
          stockTotal: nextTotal,
          safetyLevel: "Safe",
        };
      });
      return { ...prev, medicines };
    });
    if (medName) {
      showToast(`${medName} restocked`, `+${amount} doses added to inventory.`);
    }
  };

  const markNotificationRead = (id) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const sendFamilyNudge = (memberId) => {
    const member = state.familyMembers.find((f) => f.id === memberId);
    if (!member) return;
    setState((prev) => ({
      ...prev,
      notifications: [
        {
          id: `notif-${Date.now()}`,
          category: "family",
          title: `Care reminder sent to ${member.name}`,
          message: "Warm check-in notification delivered.",
          time: "Just now",
          read: false,
          path: "/family",
        },
        ...prev.notifications,
      ].slice(0, 12),
    }));
    showToast(`Nudge sent to ${member.name}`, "Gentle care reminder delivered.");
  };

  const toggleComfortMode = () => {
    setState((prev) => ({ ...prev, comfortMode: !prev.comfortMode }));
  };

  const setReminderLeadMinutes = (minutes) => {
    setState((prev) => ({ ...prev, reminderLeadMinutes: minutes }));
    showToast("Reminder preference saved", `Lead time set to ${minutes} minutes.`);
  };

  const resetDemoData = () => {
    const fresh = buildInitialState();
    setState(fresh);
    showToast("Workspace cleared", "All local data cleared.");
  };

  const computed = useMemo(() => {
    const selfMedicines = state.medicines.filter((m) => m.memberId === "self");
    const activeSet = selfMedicines.length > 0 ? selfMedicines : state.medicines;

    const totalMedicines = state.medicines.length;
    const todayTotal = activeSet.length;
    const takenCount = activeSet.filter((m) => m.status === "Taken").length;
    const dueCount = activeSet.filter(
      (m) => m.status === "Due Now" || m.status === "Snoozed"
    ).length;
    const missedCount = activeSet.filter((m) => m.status === "Missed").length;
    const upcomingCount = activeSet.filter((m) => m.status === "Upcoming").length;

    const adherenceScore =
      todayTotal > 0 ? Math.round((takenCount / todayTotal) * 100) : 0;

    const overallAdherence = adherenceScore;

    const lowStockMedicines = state.medicines.filter((m) => {
      const daysLeft = Math.ceil((m.stockRemaining ?? 10) / Math.max(1, m.dosesPerDay || 1));
      return daysLeft <= 7;
    });

    const unreadNotifications = state.notifications.filter((n) => !n.read).length;

    const level = Math.floor(state.xp / 300) + 1;
    const levelProgress = Math.round(((state.xp % 300) / 300) * 100);

    return {
      totalMedicines,
      todayTotal,
      takenCount,
      dueCount,
      missedCount,
      upcomingCount,
      todayAdherence: adherenceScore,
      overallAdherence,
      lowStockMedicines,
      unreadNotifications,
      level,
      levelProgress,
    };
  }, [state]);

  const value = {
    user,
    medicines: state.medicines,
    familyMembers: state.familyMembers,
    notifications: state.notifications,
    calendarLogs: state.calendarLogs,
    xp: state.xp,
    streakDays: state.streakDays,
    comfortMode: state.comfortMode,
    reminderLeadMinutes: state.reminderLeadMinutes,
    computed,
    toast,
    voiceModalOpen,
    setVoiceModalOpen,
    syncUserFromStorage,
    updateUserProfile,
    markDoseTaken,
    snoozeDose,
    recoverMissedDose,
    addMedicine,
    updateMedicine,
    deleteMedicine,
    restockMedicine,
    markNotificationRead,
    markAllNotificationsRead,
    sendFamilyNudge,
    toggleComfortMode,
    setReminderLeadMinutes,
    resetDemoData,
    showToast,
  };

  return (
    <DoseCareContext.Provider value={value}>
      {children}
    </DoseCareContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useDoseCare() {
  const ctx = useContext(DoseCareContext);
  if (!ctx) {
    throw new Error("useDoseCare must be used within a DoseCareProvider");
  }
  return ctx;
}
