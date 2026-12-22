const mongoose = require("mongoose");

const medicineSchema = new mongoose.Schema({
    medicineName: {
        type: String,
        required: [true, "Medicine name is required"],
        trim: true,
    },

    dosage: {
        type: String,
        required: [true, "Dosage is required"],
        trim: true,
    },

    date: {
        type: String,
        required: [true, "Medicine date is required"],
    },

    time: {
        type: String,
        required: [true, "Medicine time is required"],
    },

    notes: {
        type: String,
        default: "",
        trim: true,
    },

    status: {
        type: String,
        enum: ["Upcoming", "Due Now", "Missed", "Taken"],
        default: "Upcoming",
    },

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
}, {
    timestamps: true,
});

module.exports = mongoose.model("Medicine", medicineSchema);