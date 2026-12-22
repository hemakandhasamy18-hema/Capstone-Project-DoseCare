const express = require("express");
const router = express.Router();

const {
  getFamilyMembers,
  createFamilyMember,
  updateFamilyMember,
  deleteFamilyMember,
  getMemberMedicines,
  addMemberMedicine,
  updateMemberMedicine,
  updateMemberMedicineStatus,
  deleteMemberMedicine,
} = require("../controllers/familyController");

const { protect } = require("../middleware/authMiddleware");

router.use(protect);

// Family Member CRUD
router.get("/", getFamilyMembers);
router.post("/", createFamilyMember);
router.put("/:id", updateFamilyMember);
router.delete("/:id", deleteFamilyMember);

// Individual Family Member Medicines & Schedules
router.get("/:memberId/medicines", getMemberMedicines);
router.post("/:memberId/medicines", addMemberMedicine);
router.put("/:memberId/medicines/:medicineId", updateMemberMedicine);
router.patch("/:memberId/medicines/:medicineId/status", updateMemberMedicineStatus);
router.delete("/:memberId/medicines/:medicineId", deleteMemberMedicine);

module.exports = router;
