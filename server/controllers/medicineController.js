const Medicine = require("../models/medicine");

// GET ALL MEDICINES
const getMedicines = async(req, res) => {
    try {
        const medicines = await Medicine.find({
            user: req.user.id,
        }).sort({ time: 1 });

        res.status(200).json({
            success: true,
            count: medicines.length,
            medicines,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// ADD MEDICINE
const addMedicine = async(req, res) => {
    try {
        const {
            medicineName,
            dosage,
            date,
            time,
            notes,
            status,
        } = req.body;

        if (!medicineName || !dosage || !date || !time) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required medicine details",
            });
        }

        const medicine = await Medicine.create({
            medicineName,
            dosage,
            date,
            time,
            notes,
            status: status || "Upcoming",
            user: req.user.id,
        });

        res.status(201).json({
            success: true,
            message: "Medicine added successfully",
            medicine,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// UPDATE MEDICINE
const updateMedicine = async(req, res) => {
    try {
        let medicine = await Medicine.findOne({
            _id: req.params.id,
            user: req.user.id,
        });

        if (!medicine) {
            return res.status(404).json({
                success: false,
                message: "Medicine not found",
            });
        }

        const allowedFields = [
            "medicineName",
            "dosage",
            "date",
            "time",
            "notes",
            "status",
        ];

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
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

// DELETE MEDICINE
const deleteMedicine = async(req, res) => {
    try {
        const medicine = await Medicine.findOne({
            _id: req.params.id,
            user: req.user.id,
        });

        if (!medicine) {
            return res.status(404).json({
                success: false,
                message: "Medicine not found",
            });
        }

        await medicine.deleteOne();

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

// MARK MEDICINE AS TAKEN
const markMedicineAsTaken = async(req, res) => {
    try {
        const medicine = await Medicine.findOneAndUpdate({
            _id: req.params.id,
            user: req.user.id,
        }, { status: "Taken" }, { new: true, runValidators: true });

        if (!medicine) {
            return res.status(404).json({
                success: false,
                message: "Medicine not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "Medicine marked as taken",
            medicine,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

module.exports = {
    getMedicines,
    addMedicine,
    updateMedicine,
    deleteMedicine,
    markMedicineAsTaken,
};
