import mongoose from "mongoose";

const trainerPayslipSchema = new mongoose.Schema(
  {
    trainerName: { type: String, required: true },
    month: { type: String, required: true },
    year: { type: String, required: true },
    basicSalary: { type: Number, default: 0 },
    allowances: { type: Number, default: 0 },
    deductions: { type: Number, default: 0 },
    netSalary: { type: Number, default: 0 },
    paymentMode: { type: String, default: "Cash" },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("TrainerPayslip", trainerPayslipSchema);
