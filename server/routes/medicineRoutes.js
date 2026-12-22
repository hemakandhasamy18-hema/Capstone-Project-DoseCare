const express = require("express");
const router = express.Router();

const {
    getMedicines,
    addMedicine,
    updateMedicine,
    deleteMedicine,
    markMedicineAsTaken,
} = require("../controllers/medicineController");

const { protect } = require("../middleware/authMiddleware");

// All routes below require login

// GET all medicines
router.get("/", protect, getMedicines);

// ADD medicine
router.post("/", protect, addMedicine);

// UPDATE medicine
router.put("/:id", protect, updateMedicine);

// DELETE medicine
router.delete("/:id", protect, deleteMedicine);

// MARK medicine as taken
router.patch("/:id/taken", protect, markMedicineAsTaken);

module.exports = router;