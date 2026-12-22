const mongoose = require("mongoose");

const familyMemberSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      maxlength: [100, "Full name cannot exceed 100 characters"],
    },

    relationship: {
      type: String,
      enum: ["Mother", "Father", "Spouse", "Child", "Sibling", "Other"],
      required: [true, "Relationship is required"],
    },

    age: {
      type: Number,
      required: [true, "Age is required"],
      min: [0, "Age cannot be negative"],
      max: [130, "Please enter a valid age"],
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
    },

    profilePhoto: {
      type: String,
      trim: true,
      default: "",
    },

    accessPermission: {
      type: String,
      enum: ["View Only", "Manage Medicines"],
      default: "View Only",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("FamilyMember", familyMemberSchema);
