import mongoose from "mongoose";

const vehicleSchema = new mongoose.Schema(
  {
    vehicleNumber: {
      type: String,
      required: [true, "Vehicle number is required"],
      unique: true,
      uppercase: true,
      trim: true,
    },
    vehicleType: {
      type: String,
      enum: ["Truck", "Pickup", "Van", "Car", "Motorcycle"],
      // the form sends "" when nothing is selected, which enum would reject
      set: (value) => value || undefined,
    },
    model: { type: String},
    driverName: {
      type: String,
      
    },
    driverCnic: {
      type: String,
      trim: true,
      match: [/^\d{5}-\d{7}-\d$/, "Invalid CNIC format"],
    },
    driverPhone: {
      type: String,
      trim: true,
      match: [/^03\d{9}$/, "Invalid phone number"],
    },
    company: { type: String, trim: true },
    remarks: { type: String, trim: true },
  },
  // Mongoose documents already use "model" as a method name
  { timestamps: true, suppressReservedKeysWarning: true }
);

export default mongoose.models.Vehicle || mongoose.model("Vehicle", vehicleSchema);