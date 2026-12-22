const mongoose = require("mongoose");

const familyMedicineSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    familyMember: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FamilyMember",
      required: true,
      index: true,
    },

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

    time: {
      type: String,
      required: [true, "Medicine time is required"],
      trim: true,
    },

    date: {
      type: String,
      default: "",
    },

    frequency: {
      type: String,
      enum: ["Daily", "Weekly", "Once"],
      default: "Daily",
    },

    foodTiming: {
      type: String,
      enum: ["Before Food", "After Food", "With Food"],
      default: "After Food",
    },

    notes: {
      type: String,
      trim: true,
      default: "",
    },

    reminderEnabled: {
      type: Boolean,
      default: true,
    },

    status: {
      type: String,
      enum: ["Taken", "Missed", "Pending", "Upcoming"],
      default: "Pending",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("FamilyMedicine", familyMedicineSchema);
