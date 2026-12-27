import mongoose from "mongoose";

const Counter =
  mongoose.models.Counter ||
  mongoose.model("Counter", new mongoose.Schema({ _id: String, seq: { type: Number, default: 0 } }));

const itemSchema = new mongoose.Schema(
  {
    productCode: String,
    productName: String,
    size: String,
    bottlesPerCase: Number,
    cases: { type: Number, required: true, min: 1 },
    totalBottles: Number,
  },
  { _id: false }
);

const gatePassSchema = new mongoose.Schema(
  {
    gatePassNo: { type: Number, unique: true, immutable: true },
    date: { type: Date, default: Date.now },
    partyCode: Number,
    partyName: { type: String, required: true },
    vehicleNumber: { type: String, required: true },
    driverName: { type: String, required: true, trim: true },
    items: { type: [itemSchema], validate: [(v) => v.length > 0, "Add at least one product"] },
    preparedBy: { type: String, required: true, trim: true },
    remarks: { type: String, trim: true },
  },
  { timestamps: true }
);

// 1001, 1002, 1003 ...
gatePassSchema.pre("save", async function () {
  if (!this.isNew) return;
  const counter = await Counter.findByIdAndUpdate(
    "gatePassNo",
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  this.gatePassNo = 1000 + counter.seq;
});

export default mongoose.models.GatePass || mongoose.model("GatePass", gatePassSchema);