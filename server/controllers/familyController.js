const FamilyMember = require("../models/FamilyMember");
const FamilyMedicine = require("../models/FamilyMedicine");

const VALID_RELATIONSHIPS = ["Mother", "Father", "Spouse", "Child", "Sibling", "Other"];
const VALID_PERMISSIONS = ["View Only", "Manage Medicines"];
const VALID_STATUSES = ["Taken", "Missed", "Pending", "Upcoming"];

const computeAdherence = (medicines) => {
  if (!medicines || medicines.length === 0) return 0;
  const taken = medicines.filter((m) => m.status === "Taken").length;
  return Math.round((taken / medicines.length) * 100);
};

// GET ALL FAMILY MEMBERS FOR AUTHENTICATED USER
const getFamilyMembers = async (req, res) => {
  try {
    const members = await FamilyMember.find({ user: req.user._id }).sort({
      createdAt: 1,
    });

    const memberIds = members.map((m) => m._id);
    const allMeds = await FamilyMedicine.find({
      user: req.user._id,
      familyMember: { $in: memberIds },
    });

    const medsByMember = new Map();
    allMeds.forEach((med) => {
      const key = String(med.familyMember);
      if (!medsByMember.has(key)) medsByMember.set(key, []);
      medsByMember.get(key).push(med);
    });

    const enriched = members.map((member) => {
      const list = medsByMember.get(String(member._id)) || [];
      return {
        ...member.toObject(),
        medicineCount: list.length,
        adherence: computeAdherence(list),
      };
    });

    res.status(200).json({
      success: true,
      count: enriched.length,
      members: enriched,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ADD FAMILY MEMBER
const createFamilyMember = async (req, res) => {
  try {
    const {
      fullName,
      relationship,
      age,
      email = "",
      profilePhoto = "",
      accessPermission = "View Only",
    } = req.body;

    if (!fullName || !String(fullName).trim()) {
      return res.status(400).json({
        success: false,
        message: "Full Name is required",
      });
    }

    if (!VALID_RELATIONSHIPS.includes(relationship)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid relationship",
      });
    }

    const numericAge = Number(age);
    if (age === "" || age === undefined || Number.isNaN(numericAge) || numericAge < 0 || numericAge > 130) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid age between 0 and 130",
      });
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address",
      });
    }

    const safePermission = VALID_PERMISSIONS.includes(accessPermission)
      ? accessPermission
      : "View Only";

    const member = await FamilyMember.create({
      user: req.user._id,
      fullName: String(fullName).trim(),
      relationship,
      age: numericAge,
      email: email ? String(email).trim().toLowerCase() : "",
      profilePhoto: profilePhoto ? String(profilePhoto).trim() : "",
      accessPermission: safePermission,
    });

    res.status(201).json({
      success: true,
      message: "Family member added successfully",
      member: {
        ...member.toObject(),
        medicineCount: 0,
        adherence: 0,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE FAMILY MEMBER
const updateFamilyMember = async (req, res) => {
  try {
    const member = await FamilyMember.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Family member not found",
      });
    }

    const {
      fullName,
      relationship,
      age,
      email,
      profilePhoto,
      accessPermission,
    } = req.body;

    if (fullName !== undefined) {
      if (!String(fullName).trim()) {
        return res.status(400).json({
          success: false,
          message: "Full Name cannot be empty",
        });
      }
      member.fullName = String(fullName).trim();
    }

    if (relationship !== undefined) {
      if (!VALID_RELATIONSHIPS.includes(relationship)) {
        return res.status(400).json({
          success: false,
          message: "Please select a valid relationship",
        });
      }
      member.relationship = relationship;
    }

    if (age !== undefined) {
      const numericAge = Number(age);
      if (Number.isNaN(numericAge) || numericAge < 0 || numericAge > 130) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid age between 0 and 130",
        });
      }
      member.age = numericAge;
    }

    if (email !== undefined) {
      const trimmedEmail = String(email).trim();
      if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid email address",
        });
      }
      member.email = trimmedEmail.toLowerCase();
    }

    if (profilePhoto !== undefined) {
      member.profilePhoto = String(profilePhoto).trim();
    }

    if (accessPermission !== undefined) {
      if (!VALID_PERMISSIONS.includes(accessPermission)) {
        return res.status(400).json({
          success: false,
          message: "Invalid access permission",
        });
      }
      member.accessPermission = accessPermission;
    }

    await member.save();

    const meds = await FamilyMedicine.find({
      user: req.user._id,
      familyMember: member._id,
    });

    res.status(200).json({
      success: true,
      message: "Family member updated successfully",
      member: {
        ...member.toObject(),
        medicineCount: meds.length,
        adherence: computeAdherence(meds),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE FAMILY MEMBER & THEIR MEDICINES
const deleteFamilyMember = async (req, res) => {
  try {
    const member = await FamilyMember.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Family member not found",
      });
    }

    await FamilyMedicine.deleteMany({
      user: req.user._id,
      familyMember: member._id,
    });
    await member.deleteOne();

    res.status(200).json({
      success: true,
      message: "Family member removed successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET INDIVIDUAL MEMBER MEDICINES
const getMemberMedicines = async (req, res) => {
  try {
    const member = await FamilyMember.findOne({
      _id: req.params.memberId,
      user: req.user._id,
    });

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Family member not found",
      });
    }

    const medicines = await FamilyMedicine.find({
      user: req.user._id,
      familyMember: member._id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: medicines.length,
      adherence: computeAdherence(medicines),
      medicines,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ADD MEDICINE FOR FAMILY MEMBER (Requires "Manage Medicines" permission)
const addMemberMedicine = async (req, res) => {
  try {
    const member = await FamilyMember.findOne({
      _id: req.params.memberId,
      user: req.user._id,
    });

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Family member not found",
      });
    }

    if (member.accessPermission !== "Manage Medicines") {
      return res.status(403).json({
        success: false,
        message: "View Only permission: change access to Manage Medicines to add medications.",
      });
    }

    const {
      medicineName,
      dosage,
      time,
      date = "",
      frequency = "Daily",
      foodTiming = "After Food",
      notes = "",
      reminderEnabled = true,
      status = "Pending",
    } = req.body;

    if (!medicineName || !dosage || !time) {
      return res.status(400).json({
        success: false,
        message: "Medicine name, dosage, and time are required",
      });
    }

    const safeStatus = VALID_STATUSES.includes(status) ? status : "Pending";

    const medicine = await FamilyMedicine.create({
      user: req.user._id,
      familyMember: member._id,
      medicineName: String(medicineName).trim(),
      dosage: String(dosage).trim(),
      time: String(time).trim(),
      date,
      frequency,
      foodTiming,
      notes: String(notes).trim(),
      reminderEnabled: Boolean(reminderEnabled),
      status: safeStatus,
    });

    res.status(201).json({
      success: true,
      message: "Medicine added to family member schedule",
      medicine,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE FAMILY MEMBER MEDICINE (Requires "Manage Medicines" permission)
const updateMemberMedicine = async (req, res) => {
  try {
    const member = await FamilyMember.findOne({
      _id: req.params.memberId,
      user: req.user._id,
    });

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Family member not found",
      });
    }

    if (member.accessPermission !== "Manage Medicines") {
      return res.status(403).json({
        success: false,
        message: "View Only permission: you cannot modify this member's medicines.",
      });
    }

    const medicine = await FamilyMedicine.findOne({
      _id: req.params.medicineId,
      user: req.user._id,
      familyMember: member._id,
    });

    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: "Medicine record not found",
      });
    }

    const allowedFields = [
      "medicineName",
      "dosage",
      "time",
      "date",
      "frequency",
      "foodTiming",
      "notes",
      "reminderEnabled",
      "status",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        if (field === "status" && !VALID_STATUSES.includes(req.body[field])) {
          return;
        }
        medicine[field] = req.body[field];
      }
    });

    await medicine.save();

    res.status(200).json({
      success: true,
      message: "Medicine updated successfully",
      medicine,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE MEDICINE STATUS (Taken / Missed / Pending / Upcoming)
const updateMemberMedicineStatus = async (req, res) => {
  try {
    const member = await FamilyMember.findOne({
      _id: req.params.memberId,
      user: req.user._id,
    });

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Family member not found",
      });
    }

    if (member.accessPermission !== "Manage Medicines") {
      return res.status(403).json({
        success: false,
        message: "View Only permission: you cannot update dose statuses.",
      });
    }

    const { status } = req.body;
    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be Taken, Missed, Pending, or Upcoming",
      });
    }

    const medicine = await FamilyMedicine.findOneAndUpdate(
      {
        _id: req.params.medicineId,
        user: req.user._id,
        familyMember: member._id,
      },
      { status },
      { new: true, runValidators: true }
    );

    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: "Medicine record not found",
      });
    }

    res.status(200).json({
      success: true,
      message: `Dose marked as ${status}`,
      medicine,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE FAMILY MEMBER MEDICINE
const deleteMemberMedicine = async (req, res) => {
  try {
    const member = await FamilyMember.findOne({
      _id: req.params.memberId,
      user: req.user._id,
    });

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Family member not found",
      });
    }

    if (member.accessPermission !== "Manage Medicines") {
      return res.status(403).json({
        success: false,
        message: "View Only permission: you cannot delete this member's medicines.",
      });
    }

    const medicine = await FamilyMedicine.findOneAndDelete({
      _id: req.params.medicineId,
      user: req.user._id,
      familyMember: member._id,
    });

    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: "Medicine record not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Medicine deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getFamilyMembers,
  createFamilyMember,
  updateFamilyMember,
  deleteFamilyMember,
  getMemberMedicines,
  addMemberMedicine,
  updateMemberMedicine,
  updateMemberMedicineStatus,
  deleteMemberMedicine,
};
