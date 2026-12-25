import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    productCode: {
      type: String,
      required: [true, "Product code is required"],
      unique: true,
      match: [/^\d{3}$/, "Product code must be exactly 3 digits"],
    },
    productName: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
    },
    size: {
      type: String,
      required: [true, "Bottle size is required"],
      enum: ["250 ml", "300 ml", "345 ml", "500 ml", "1.5 litre", "2250 ml", "5 litre"],
    },
    bottlesPerCase: {
      type: Number,
      required: true,
      min: 1,
      validate: [Number.isInteger, "Bottles per case must be a whole number"],
    },
    cases: {
      type: Number,
      required: true,
      min: 1,
      validate: [Number.isInteger, "Cases must be a whole number"],
    },
    totalBottles: { type: Number },
  },
  { timestamps: true }
);

// always calculate the total here, so a wrong value from the browser is ignored
productSchema.pre("validate", function () {
  this.totalBottles = this.cases * this.bottlesPerCase || 0;
});

export default mongoose.models.Product || mongoose.model("Product", productSchema);