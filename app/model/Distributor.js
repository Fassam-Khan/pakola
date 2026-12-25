import mongoose from "mongoose";

// keeps the last used number
const counterSchema = new mongoose.Schema({
  _id: String,
  seq: { type: Number, default: 0 },
});

const Counter = mongoose.models.Counter || mongoose.model("Counter", counterSchema);

const distributorSchema = new mongoose.Schema(
  {
    partyCode: { type: Number, unique: true, immutable: true },
    partyName: {
      type: String,
      required: [true, "Party name is required"],
      trim: true,
    },
    contactPerson: { type: String, trim: true },
    phone: {
      type: String,
      trim: true,
      match: [/^03\d{9}$/, "Invalid phone number"],
    },
    area: { type: String, trim: true },
    address: { type: String, trim: true },
  },
  { timestamps: true }
);

// runs only for a new party: 101, 102, 103 ...
distributorSchema.pre("save", async function () {
  if (!this.isNew) return;

  const counter = await Counter.findByIdAndUpdate(
    "partyCode",
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  this.partyCode = 100 + counter.seq;
});

export default mongoose.models.Distributor ||
  mongoose.model("Distributor", distributorSchema);