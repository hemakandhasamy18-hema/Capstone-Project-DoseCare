import { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import AppShell from "../components/AppShell";
import {
  IconBell,
  IconCheck,
  IconClose,
  IconEdit,
  IconPill,
  IconPlus,
  IconShield,
  IconTrash,
  IconUsers,
} from "../components/Icons";
import { useDoseCare } from "../context/DoseCareContext";
import {
  addMemberMedicine,
  createFamilyMember,
  deleteFamilyMember,
  deleteMemberMedicine,
  fetchFamilyMembers,
  fetchMemberMedicines,
  hasAuthenticatedSession,
  updateFamilyMember,
  updateMemberMedicine,
  updateMemberMedicineStatus,
} from "../services/familyService";
import "../styles/features.css";

const RELATIONSHIPS = ["Mother", "Father", "Spouse", "Child", "Sibling", "Other"];
const PERMISSIONS = ["View Only", "Manage Medicines"];
const STATUS_OPTIONS = ["Taken", "Pending", "Upcoming", "Missed"];

const EMPTY_MEMBER_FORM = {
  fullName: "",
  relationship: "Mother",
  age: "",
  email: "",
  profilePhoto: "",
  accessPermission: "Manage Medicines",
};

const EMPTY_MED_FORM = {
  medicineName: "",
  dosage: "",
  time: "08:00 AM",
  frequency: "Daily",
  foodTiming: "After Food",
  status: "Pending",
  reminderEnabled: true,
  notes: "",
};

const getInitials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "FM";

const getStatusBadgeClass = (status) => {
  switch (status) {
    case "Taken":
      return "dc-badge dc-badge-success";
    case "Missed":
      return "dc-badge dc-badge-coral";
    case "Pending":
      return "dc-badge dc-badge-amber";
    case "Upcoming":
      return "dc-badge dc-badge-sage";
    default:
      return "dc-badge dc-badge-neutral";
  }
};

function FamilyCare() {
  const {
    familyMembers,
    medicines,
    markDoseTaken,
    sendFamilyNudge,
  } = useDoseCare();

  const [selectedId, setSelectedId] = useState(familyMembers[0]?.id || "self");

  // MongoDB-backed Family Member Management state
  const location = useLocation();
  const isAuthenticated = hasAuthenticatedSession();
  const [savedMembers, setSavedMembers] = useState([]);
  const [loadingMembers] = useState(false);
  const [selectedDbMemberId, setSelectedDbMemberId] = useState(
    () => location.state?.selectedMemberId || ""
  );
  const [dbMemberMeds, setDbMemberMeds] = useState([]);
  const [loadingMeds] = useState(false);

  const [feedback, setFeedback] = useState({ type: "", text: "" });

  // Add/Edit Family Member modal
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [editingMemberId, setEditingMemberId] = useState("");
  const [memberForm, setMemberForm] = useState(EMPTY_MEMBER_FORM);
  const [savingMember, setSavingMember] = useState(false);
  const [memberFormError, setMemberFormError] = useState("");

  // Add/Edit Medicine modal for selected MongoDB family member
  const [medModalOpen, setMedModalOpen] = useState(false);
  const [editingMedId, setEditingMedId] = useState("");
  const [medForm, setMedForm] = useState(EMPTY_MED_FORM);
  const [savingMed, setSavingMed] = useState(false);
  const [medFormError, setMedFormError] = useState("");

  const activeMember =
    familyMembers.find((m) => m.id === selectedId) || familyMembers[0];
  const memberMeds = medicines.filter((m) => m.memberId === activeMember?.id);

  const activeDbMember = savedMembers.find((m) => m._id === selectedDbMemberId) || null;

  const loadDbMembers = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const data = await fetchFamilyMembers();
      const list = data.members || [];
      setSavedMembers(list);
      setSelectedDbMemberId((prev) => {
        if (prev && list.some((item) => item._id === prev)) return prev;
        return list[0]?._id || "";
      });
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    }
  }, [isAuthenticated]);

  const loadDbMemberMeds = useCallback(
    async (memberId) => {
      if (!isAuthenticated || !memberId) {
        setDbMemberMeds([]);
        return;
      }
      try {
        const data = await fetchMemberMedicines(memberId);
        setDbMemberMeds(data.medicines || []);
      } catch (err) {
        setFeedback({ type: "error", text: err.message });
      }
    },
    [isAuthenticated]
  );

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    let cancelled = false;
    fetchFamilyMembers()
      .then((data) => {
        if (cancelled) return;
        const list = data.members || [];
        setSavedMembers(list);
        setSelectedDbMemberId((prev) => {
          if (prev && list.some((item) => item._id === prev)) return prev;
          return list[0]?._id || "";
        });
      })
      .catch((err) => {
        if (!cancelled) {
          setFeedback({ type: "error", text: err.message });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated || !selectedDbMemberId) return undefined;
    let cancelled = false;
    fetchMemberMedicines(selectedDbMemberId)
      .then((data) => {
        if (cancelled) return;
        setDbMemberMeds(data.medicines || []);
      })
      .catch((err) => {
        if (!cancelled) {
          setFeedback({ type: "error", text: err.message });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, selectedDbMemberId]);

  const openAddMemberModal = () => {
    setEditingMemberId("");
    setMemberForm(EMPTY_MEMBER_FORM);
    setMemberFormError("");
    setMemberModalOpen(true);
  };

  const openEditMemberModal = (member, e) => {
    e.stopPropagation();
    setEditingMemberId(member._id);
    setMemberForm({
      fullName: member.fullName || "",
      relationship: member.relationship || "Mother",
      age: String(member.age ?? ""),
      email: member.email || "",
      profilePhoto: member.profilePhoto || "",
      accessPermission: member.accessPermission || "View Only",
    });
    setMemberFormError("");
    setMemberModalOpen(true);
  };

  const handlePhotoFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1024 * 1024) {
      setMemberFormError("Profile photo must be smaller than 1 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setMemberForm((prev) => ({
        ...prev,
        profilePhoto: typeof reader.result === "string" ? reader.result : "",
      }));
      setMemberFormError("");
    };
    reader.readAsDataURL(file);
  };

  const handleSaveMember = async (e) => {
    e.preventDefault();
    setMemberFormError("");

    if (!isAuthenticated) {
      setMemberFormError("Please sign in with your DoseCare account to save family members to MongoDB.");
      return;
    }

    if (!memberForm.fullName.trim()) {
      setMemberFormError("Full Name is required.");
      return;
    }

    const numericAge = Number(memberForm.age);
    if (memberForm.age === "" || Number.isNaN(numericAge) || numericAge < 0 || numericAge > 130) {
      setMemberFormError("Please enter a valid age (0–130).");
      return;
    }

    if (
      memberForm.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(memberForm.email.trim())
    ) {
      setMemberFormError("Please enter a valid email address.");
      return;
    }

    try {
      setSavingMember(true);
      const payload = {
        fullName: memberForm.fullName.trim(),
        relationship: memberForm.relationship,
        age: numericAge,
        email: memberForm.email.trim(),
        profilePhoto: memberForm.profilePhoto.trim(),
        accessPermission: memberForm.accessPermission,
      };

      if (editingMemberId) {
        const res = await updateFamilyMember(editingMemberId, payload);
        setFeedback({ type: "success", text: res.message || "Family member updated." });
        await loadDbMembers();
      } else {
        const res = await createFamilyMember(payload);
        setFeedback({ type: "success", text: res.message || "Family member added to MongoDB." });
        await loadDbMembers();
        if (res.member?._id) {
          setSelectedDbMemberId(res.member._id);
        }
      }
      setMemberModalOpen(false);
    } catch (err) {
      setMemberFormError(err.message);
    } finally {
      setSavingMember(false);
    }
  };

  const handleDeleteMember = async (member, e) => {
    e.stopPropagation();
    if (!window.confirm(`Remove ${member.fullName} and all their individual medicine records?`)) {
      return;
    }

    try {
      const res = await deleteFamilyMember(member._id);
      setFeedback({ type: "success", text: res.message || "Family member deleted." });
      if (selectedDbMemberId === member._id) {
        setSelectedDbMemberId("");
      }
      await loadDbMembers();
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    }
  };

  const openAddMedModal = () => {
    setEditingMedId("");
    setMedForm(EMPTY_MED_FORM);
    setMedFormError("");
    setMedModalOpen(true);
  };

  const openEditMedModal = (med) => {
    setEditingMedId(med._id);
    setMedForm({
      medicineName: med.medicineName || "",
      dosage: med.dosage || "",
      time: med.time || "08:00 AM",
      frequency: med.frequency || "Daily",
      foodTiming: med.foodTiming || "After Food",
      status: med.status || "Pending",
      reminderEnabled: med.reminderEnabled ?? true,
      notes: med.notes || "",
    });
    setMedFormError("");
    setMedModalOpen(true);
  };

  const handleSaveMed = async (e) => {
    e.preventDefault();
    setMedFormError("");

    if (!activeDbMember) return;
    if (!medForm.medicineName.trim() || !medForm.dosage.trim() || !medForm.time.trim()) {
      setMedFormError("Medicine name, dosage, and time are required.");
      return;
    }

    try {
      setSavingMed(true);
      const payload = {
        medicineName: medForm.medicineName.trim(),
        dosage: medForm.dosage.trim(),
        time: medForm.time.trim(),
        frequency: medForm.frequency,
        foodTiming: medForm.foodTiming,
        status: medForm.status,
        reminderEnabled: medForm.reminderEnabled,
        notes: medForm.notes.trim(),
      };

      if (editingMedId) {
        const res = await updateMemberMedicine(activeDbMember._id, editingMedId, payload);
        setFeedback({ type: "success", text: res.message || "Medicine updated." });
      } else {
        const res = await addMemberMedicine(activeDbMember._id, payload);
        setFeedback({ type: "success", text: res.message || "Medicine added." });
      }

      setMedModalOpen(false);
      await loadDbMemberMeds(activeDbMember._id);
      await loadDbMembers();
    } catch (err) {
      setMedFormError(err.message);
    } finally {
      setSavingMed(false);
    }
  };

  const handleMedStatusChange = async (medicineId, nextStatus) => {
    if (!activeDbMember) return;
    try {
      const res = await updateMemberMedicineStatus(activeDbMember._id, medicineId, nextStatus);
      setFeedback({ type: "success", text: res.message });
      await loadDbMemberMeds(activeDbMember._id);
      await loadDbMembers();
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    }
  };

  const handleDeleteMed = async (med) => {
    if (!activeDbMember) return;
    if (!window.confirm(`Delete ${med.medicineName} from ${activeDbMember.fullName}'s schedule?`)) {
      return;
    }

    try {
      const res = await deleteMemberMedicine(activeDbMember._id, med._id);
      setFeedback({ type: "success", text: res.message });
      await loadDbMemberMeds(activeDbMember._id);
      await loadDbMembers();
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    }
  };

  return (
    <AppShell
      title="Family Care Dashboard"
      eyebrow="Shared Caregiver Circle"
      actions={
        <button
          type="button"
          className="dc-btn dc-btn-primary dc-btn-sm"
          onClick={openAddMemberModal}
        >
          <IconPlus size={16} />
          <span>+ Add Family Member</span>
        </button>
      }
    >
      {feedback.text && (
        <div
          className={`fam-alert ${feedback.type || "info"}`}
          role="status"
          style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback({ type: "", text: "" })}
            aria-label="Dismiss message"
          >
            <IconClose size={15} />
          </button>
        </div>
      )}

      {/* MONGODB SAVED FAMILY MEMBERS SECTION */}
      <section style={{ marginBottom: 28 }}>
        <div className="fam-section-bar">
          <div>
            <h2 style={{ fontSize: "1.12rem", margin: 0 }}>
              Managed Family Members
            </h2>
            <p style={{ fontSize: "0.8rem", color: "var(--dc-muted)", marginTop: 2 }}>
              Saved securely in MongoDB for your DoseCare account
            </p>
          </div>
          <button
            type="button"
            className="dc-btn dc-btn-mint dc-btn-sm"
            onClick={openAddMemberModal}
          >
            <IconPlus size={15} />
            <span>+ Add Family Member</span>
          </button>
        </div>

        {!isAuthenticated ? (
          <div className="fam-alert info">
            <strong>Sign in required for MongoDB Family Profiles:</strong>{" "}
            <Link to="/login" style={{ textDecoration: "underline", fontWeight: 700 }}>
              Sign in with your account
            </Link>{" "}
            to add, edit, and manage persistent family member records.
          </div>
        ) : loadingMembers ? (
          <div className="dc-panel" style={{ textAlign: "center", padding: "24px" }}>
            <p style={{ color: "var(--dc-muted)", fontSize: "0.86rem" }}>
              Loading family members from MongoDB...
            </p>
          </div>
        ) : savedMembers.length === 0 ? (
          <div className="dc-panel" style={{ textAlign: "center", padding: "30px 20px" }}>
            <div
              className="dc-quick-icon"
              style={{ margin: "0 auto 12px", width: 48, height: 48 }}
            >
              <IconUsers size={22} />
            </div>
            <h3 style={{ fontSize: "1.02rem", marginBottom: 6 }}>
              No Family Members Added Yet
            </h3>
            <p
              style={{
                fontSize: "0.84rem",
                color: "var(--dc-muted)",
                maxWidth: 420,
                margin: "0 auto 16px",
              }}
            >
              Add a parent, spouse, child, or loved one to track their individual
              medicine schedule and adherence.
            </p>
            <button
              type="button"
              className="dc-btn dc-btn-primary dc-btn-sm"
              onClick={openAddMemberModal}
            >
              <IconPlus size={15} />
              <span>+ Add Family Member</span>
            </button>
          </div>
        ) : (
          <>
            <div className="dc-three-col" style={{ marginBottom: 20 }}>
              {savedMembers.map((member) => {
                const isSelected = selectedDbMemberId === member._id;

                return (
                  <div
                    key={member._id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedDbMemberId(member._id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedDbMemberId(member._id);
                      }
                    }}
                    className={`fam-card ${isSelected ? "selected" : ""}`}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 12,
                        marginBottom: 14,
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
                        {member.profilePhoto ? (
                          <img
                            src={member.profilePhoto}
                            alt={member.fullName}
                            className="fam-avatar-img"
                          />
                        ) : (
                          <span
                            className="dc-avatar-circle"
                            style={{ width: 46, height: 46, fontSize: "0.95rem" }}
                          >
                            {getInitials(member.fullName)}
                          </span>
                        )}

                        <div style={{ minWidth: 0 }}>
                          <h3
                            style={{
                              fontSize: "1.02rem",
                              margin: 0,
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                          >
                            {member.fullName}
                          </h3>
                          <span style={{ fontSize: "0.78rem", color: "var(--dc-muted)" }}>
                            {member.relationship} • Age {member.age}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 8,
                        marginBottom: 12,
                      }}
                    >
                      <span
                        className={
                          member.accessPermission === "Manage Medicines"
                            ? "dc-badge dc-badge-success"
                            : "dc-badge dc-badge-neutral"
                        }
                      >
                        <IconShield size={12} />
                        {member.accessPermission}
                      </span>

                      <div className="fam-card-actions">
                        <button
                          type="button"
                          className="fam-icon-btn"
                          title={`Edit ${member.fullName}`}
                          aria-label={`Edit ${member.fullName}`}
                          onClick={(e) => openEditMemberModal(member, e)}
                        >
                          <IconEdit size={14} />
                        </button>
                        <button
                          type="button"
                          className="fam-icon-btn danger"
                          title={`Delete ${member.fullName}`}
                          aria-label={`Delete ${member.fullName}`}
                          onClick={(e) => handleDeleteMember(member, e)}
                        >
                          <IconTrash size={14} />
                        </button>
                      </div>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        paddingTop: 10,
                        borderTop: "1px solid var(--dc-border)",
                        fontSize: "0.76rem",
                        color: "var(--dc-muted)",
                      }}
                    >
                      <span>{member.medicineCount ?? 0} medicine records</span>
                      <span>{member.email || "No email added"}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {activeDbMember && (
              <section className="dc-panel" style={{ marginBottom: 24 }}>
                <div className="dc-panel-head">
                  <div>
                    <h3>{activeDbMember.fullName}&apos;s Medicine Schedule</h3>
                    <p>
                      {activeDbMember.relationship} • Permission:{" "}
                      <strong>{activeDbMember.accessPermission}</strong>
                    </p>
                  </div>

                  {activeDbMember.accessPermission === "Manage Medicines" ? (
                    <button
                      type="button"
                      className="dc-btn dc-btn-primary dc-btn-sm"
                      onClick={openAddMedModal}
                    >
                      <IconPlus size={15} />
                      <span>Add Medicine</span>
                    </button>
                  ) : (
                    <span className="dc-badge dc-badge-neutral">
                      <IconShield size={12} /> View Only Access
                    </span>
                  )}
                </div>

                {loadingMeds ? (
                  <p style={{ color: "var(--dc-muted)", fontSize: "0.85rem" }}>
                    Loading medicine records...
                  </p>
                ) : dbMemberMeds.length === 0 ? (
                  <div style={{ padding: "18px 0", textAlign: "center" }}>
                    <p style={{ color: "var(--dc-muted)", fontSize: "0.86rem", marginBottom: 10 }}>
                      No medicine records assigned to {activeDbMember.fullName} yet.
                    </p>
                    {activeDbMember.accessPermission === "Manage Medicines" && (
                      <button
                        type="button"
                        className="dc-btn dc-btn-mint dc-btn-sm"
                        onClick={openAddMedModal}
                      >
                        <IconPlus size={14} />
                        <span>Add First Medicine</span>
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="dc-timeline-list">
                    {dbMemberMeds.map((med) => {
                      const canManage =
                        activeDbMember.accessPermission === "Manage Medicines";

                      return (
                        <div className="dc-dose-row" key={med._id}>
                          <div className="dc-dose-main">
                            <span className="dc-quick-icon" style={{ width: 38, height: 38 }}>
                              <IconPill size={18} />
                            </span>
                            <div>
                              <div className="dc-dose-title-line">
                                <strong>{med.medicineName}</strong>
                                <span className={getStatusBadgeClass(med.status)}>
                                  {med.status}
                                </span>
                                {med.reminderEnabled && (
                                  <span className="dc-badge dc-badge-neutral">
                                    <IconBell size={11} /> Reminder On
                                  </span>
                                )}
                              </div>
                              <p className="dc-dose-meta">
                                {med.dosage} • {med.time} • {med.frequency} • {med.foodTiming}
                                {med.notes ? ` • ${med.notes}` : ""}
                              </p>
                            </div>
                          </div>

                          {canManage && (
                            <div className="fam-status-actions">
                              <select
                                aria-label={`Status for ${med.medicineName}`}
                                value={med.status}
                                onChange={(e) =>
                                  handleMedStatusChange(med._id, e.target.value)
                                }
                                style={{
                                  height: 32,
                                  padding: "0 8px",
                                  borderRadius: 8,
                                  border: "1px solid var(--dc-border)",
                                  background: "var(--dc-white)",
                                  fontSize: "0.78rem",
                                  fontWeight: 600,
                                }}
                              >
                                {STATUS_OPTIONS.map((statusOpt) => (
                                  <option key={statusOpt} value={statusOpt}>
                                    {statusOpt}
                                  </option>
                                ))}
                              </select>

                              <button
                                type="button"
                                className="fam-icon-btn"
                                title="Edit medicine"
                                onClick={() => openEditMedModal(med)}
                              >
                                <IconEdit size={14} />
                              </button>

                              <button
                                type="button"
                                className="fam-icon-btn danger"
                                title="Delete medicine"
                                onClick={() => handleDeleteMed(med)}
                              >
                                <IconTrash size={14} />
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </section>

      {/* EXISTING CAREGIVER CIRCLE OVERVIEW & SCHEDULE (PRESERVED) */}
      <section className="dc-three-col" style={{ marginBottom: 24 }}>
        {familyMembers.map((member) => {
          const count = medicines.filter((m) => m.memberId === member.id).length;

          return (
            <div
              key={member.id}
              role="button"
              tabIndex={0}
              onClick={() => setSelectedId(member.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setSelectedId(member.id);
                }
              }}
              className={`fam-card ${selectedId === member.id ? "selected" : ""}`}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  marginBottom: 14,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span
                    className="dc-avatar-circle"
                    style={{ width: 46, height: 46, fontSize: "0.95rem" }}
                  >
                    {member.avatarInitials}
                  </span>
                  <div>
                    <h3 style={{ fontSize: "1.02rem", margin: 0 }}>{member.name}</h3>
                    <span style={{ fontSize: "0.78rem", color: "var(--dc-muted)" }}>
                      {member.relation} • Age {member.age}
                    </span>
                  </div>
                </div>
              </div>

              <p style={{ fontSize: "0.82rem", color: "var(--dc-muted)", marginBottom: 12 }}>
                {member.focus}
              </p>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingTop: 10,
                  borderTop: "1px solid var(--dc-border)",
                  fontSize: "0.76rem",
                  color: "var(--dc-muted)",
                }}
              >
                <span>{count} active medicines</span>
              </div>
            </div>
          );
        })}
      </section>

      {activeMember && (
        <section className="dc-panel">
          <div className="dc-panel-head">
            <div>
              <h3>{activeMember.name}&apos;s Care Schedule</h3>
              <p>
                Last check-in: {activeMember.lastCheckIn} • {activeMember.focus}
              </p>
            </div>

            {activeMember.id !== "self" && (
              <button
                type="button"
                className="dc-btn dc-btn-mint dc-btn-sm"
                onClick={() => sendFamilyNudge(activeMember.id)}
              >
                <IconBell size={15} />
                <span>Send Gentle Care Nudge</span>
              </button>
            )}
          </div>

          {memberMeds.length === 0 ? (
            <p style={{ color: "var(--dc-muted)", fontSize: "0.86rem" }}>
              No medications assigned to this profile yet.
            </p>
          ) : (
            <div className="dc-timeline-list">
              {memberMeds.map((med) => (
                <div className="dc-dose-row" key={med.id}>
                  <div className="dc-dose-main">
                    <span className="dc-quick-icon" style={{ width: 38, height: 38 }}>
                      <IconPill size={18} />
                    </span>
                    <div>
                      <div className="dc-dose-title-line">
                        <strong>{med.name}</strong>
                        <span className="dc-badge dc-badge-neutral">{med.status}</span>
                      </div>
                      <p className="dc-dose-meta">
                        {med.dosage} • {med.time} • {med.food} • Stock: {med.stockRemaining} left
                      </p>
                    </div>
                  </div>

                  {med.status !== "Taken" && (
                    <button
                      type="button"
                      className="dc-btn dc-btn-primary dc-btn-sm"
                      onClick={() => markDoseTaken(med.id)}
                    >
                      <IconCheck size={14} />
                      <span>Log Dose</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ADD / EDIT FAMILY MEMBER MODAL */}
      {memberModalOpen && (
        <div
          className="dc-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={editingMemberId ? "Edit Family Member" : "Add Family Member"}
          onClick={() => setMemberModalOpen(false)}
        >
          <div className="fam-modal" onClick={(e) => e.stopPropagation()}>
            <div className="fam-modal-head">
              <div>
                <span className="dc-badge dc-badge-sage">Family Care</span>
                <h2 style={{ fontSize: "1.18rem", marginTop: 6 }}>
                  {editingMemberId ? "Edit Family Member" : "Add Family Member"}
                </h2>
              </div>
              <button
                type="button"
                className="dc-notif-btn"
                onClick={() => setMemberModalOpen(false)}
                aria-label="Close modal"
              >
                <IconClose size={18} />
              </button>
            </div>

            {memberFormError && (
              <div className="fam-alert error" role="alert">
                {memberFormError}
              </div>
            )}

            <form onSubmit={handleSaveMember}>
              <div className="fam-field">
                <label htmlFor="fam-fullName">Full Name *</label>
                <input
                  id="fam-fullName"
                  type="text"
                  placeholder="Enter full name"
                  value={memberForm.fullName}
                  onChange={(e) =>
                    setMemberForm((prev) => ({ ...prev, fullName: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="fam-form-grid">
                <div className="fam-field">
                  <label htmlFor="fam-relationship">Relationship *</label>
                  <select
                    id="fam-relationship"
                    value={memberForm.relationship}
                    onChange={(e) =>
                      setMemberForm((prev) => ({ ...prev, relationship: e.target.value }))
                    }
                  >
                    {RELATIONSHIPS.map((rel) => (
                      <option key={rel} value={rel}>
                        {rel}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="fam-field">
                  <label htmlFor="fam-age">Age *</label>
                  <input
                    id="fam-age"
                    type="number"
                    min="0"
                    max="130"
                    placeholder="e.g. 62"
                    value={memberForm.age}
                    onChange={(e) =>
                      setMemberForm((prev) => ({ ...prev, age: e.target.value }))
                    }
                    required
                  />
                </div>
              </div>

              <div className="fam-form-grid">
                <div className="fam-field">
                  <label htmlFor="fam-email">Email (Optional)</label>
                  <input
                    id="fam-email"
                    type="email"
                    placeholder="member@example.com"
                    value={memberForm.email}
                    onChange={(e) =>
                      setMemberForm((prev) => ({ ...prev, email: e.target.value }))
                    }
                  />
                </div>

                <div className="fam-field">
                  <label htmlFor="fam-permission">Access Permission *</label>
                  <select
                    id="fam-permission"
                    value={memberForm.accessPermission}
                    onChange={(e) =>
                      setMemberForm((prev) => ({
                        ...prev,
                        accessPermission: e.target.value,
                      }))
                    }
                  >
                    {PERMISSIONS.map((perm) => (
                      <option key={perm} value={perm}>
                        {perm}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="fam-field">
                <label htmlFor="fam-photo-url">Profile Photo (Optional URL or Upload)</label>
                <input
                  id="fam-photo-url"
                  type="text"
                  placeholder="https://... or upload an image below"
                  value={memberForm.profilePhoto}
                  onChange={(e) =>
                    setMemberForm((prev) => ({ ...prev, profilePhoto: e.target.value }))
                  }
                />
                <div className="fam-photo-row">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoFileChange}
                    aria-label="Upload profile photo"
                    style={{ fontSize: "0.78rem", padding: "6px" }}
                  />
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 18 }}>
                <button
                  type="button"
                  className="dc-btn dc-btn-ghost"
                  onClick={() => setMemberModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="dc-btn dc-btn-primary"
                  disabled={savingMember}
                >
                  <IconCheck size={15} />
                  <span>
                    {savingMember
                      ? "Saving..."
                      : editingMemberId
                      ? "Update Member"
                      : "Save Family Member"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD / EDIT MEDICINE MODAL FOR SELECTED FAMILY MEMBER */}
      {medModalOpen && activeDbMember && (
        <div
          className="dc-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={editingMedId ? "Edit Member Medicine" : "Add Member Medicine"}
          onClick={() => setMedModalOpen(false)}
        >
          <div className="fam-modal" onClick={(e) => e.stopPropagation()}>
            <div className="fam-modal-head">
              <div>
                <span className="dc-badge dc-badge-sage">{activeDbMember.fullName}</span>
                <h2 style={{ fontSize: "1.15rem", marginTop: 6 }}>
                  {editingMedId ? "Edit Medicine Record" : "Add Medicine Record"}
                </h2>
              </div>
              <button
                type="button"
                className="dc-notif-btn"
                onClick={() => setMedModalOpen(false)}
                aria-label="Close modal"
              >
                <IconClose size={18} />
              </button>
            </div>

            {medFormError && (
              <div className="fam-alert error" role="alert">
                {medFormError}
              </div>
            )}

            <form onSubmit={handleSaveMed}>
              <div className="fam-form-grid">
                <div className="fam-field">
                  <label htmlFor="fmed-name">Medicine Name *</label>
                  <input
                    id="fmed-name"
                    type="text"
                    placeholder="e.g. Amlodipine"
                    value={medForm.medicineName}
                    onChange={(e) =>
                      setMedForm((prev) => ({ ...prev, medicineName: e.target.value }))
                    }
                    required
                  />
                </div>

                <div className="fam-field">
                  <label htmlFor="fmed-dosage">Dosage *</label>
                  <input
                    id="fmed-dosage"
                    type="text"
                    placeholder="e.g. 5 mg"
                    value={medForm.dosage}
                    onChange={(e) =>
                      setMedForm((prev) => ({ ...prev, dosage: e.target.value }))
                    }
                    required
                  />
                </div>
              </div>

              <div className="fam-form-grid">
                <div className="fam-field">
                  <label htmlFor="fmed-time">Schedule Time *</label>
                  <input
                    id="fmed-time"
                    type="text"
                    placeholder="e.g. 08:00 AM"
                    value={medForm.time}
                    onChange={(e) =>
                      setMedForm((prev) => ({ ...prev, time: e.target.value }))
                    }
                    required
                  />
                </div>

                <div className="fam-field">
                  <label htmlFor="fmed-freq">Frequency</label>
                  <select
                    id="fmed-freq"
                    value={medForm.frequency}
                    onChange={(e) =>
                      setMedForm((prev) => ({ ...prev, frequency: e.target.value }))
                    }
                  >
                    <option value="Daily">Daily</option>
                    <option value="Weekly">Weekly</option>
                    <option value="Once">Once</option>
                  </select>
                </div>
              </div>

              <div className="fam-form-grid">
                <div className="fam-field">
                  <label htmlFor="fmed-food">Food Timing</label>
                  <select
                    id="fmed-food"
                    value={medForm.foodTiming}
                    onChange={(e) =>
                      setMedForm((prev) => ({ ...prev, foodTiming: e.target.value }))
                    }
                  >
                    <option value="Before Food">Before Food</option>
                    <option value="After Food">After Food</option>
                    <option value="With Food">With Food</option>
                  </select>
                </div>

                <div className="fam-field">
                  <label htmlFor="fmed-status">Status</label>
                  <select
                    id="fmed-status"
                    value={medForm.status}
                    onChange={(e) =>
                      setMedForm((prev) => ({ ...prev, status: e.target.value }))
                    }
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="fam-field">
                <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    checked={medForm.reminderEnabled}
                    onChange={(e) =>
                      setMedForm((prev) => ({
                        ...prev,
                        reminderEnabled: e.target.checked,
                      }))
                    }
                    style={{ width: 16, height: 16, accentColor: "var(--dc-forest)" }}
                  />
                  <span>Enable Reminder Notifications</span>
                </label>
              </div>

              <div className="fam-field">
                <label htmlFor="fmed-notes">Notes (Optional)</label>
                <textarea
                  id="fmed-notes"
                  rows={2}
                  placeholder="Optional instructions"
                  value={medForm.notes}
                  onChange={(e) =>
                    setMedForm((prev) => ({ ...prev, notes: e.target.value }))
                  }
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 16 }}>
                <button
                  type="button"
                  className="dc-btn dc-btn-ghost"
                  onClick={() => setMedModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="dc-btn dc-btn-primary"
                  disabled={savingMed}
                >
                  <IconCheck size={15} />
                  <span>{savingMed ? "Saving..." : editingMedId ? "Update Medicine" : "Save Medicine"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}

export default FamilyCare;
