const express = require("express");

const {
  getMedicines,
  addMedicine,
  updateMedicine,
  deleteMedicine,
} = require("../controllers/medicineController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

// Get all medicines
router.get("/", protect, getMedicines);

// Add medicine
router.post("/", protect, addMedicine);

// Update medicine
router.put("/:id", protect, updateMedicine);

// Delete medicine
router.delete("/:id", protect, deleteMedicine);

module.exports = router;
