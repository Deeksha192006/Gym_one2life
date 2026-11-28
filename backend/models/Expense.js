import mongoose from "mongoose";

const expenseSchema = new mongoose.Schema(
  {
    title: { type: String, default: "" },
    category: { type: String, required: true },
    amount: { type: Number, required: true },
    paymentMode: { type: String, default: "Cash" },
    date: { type: Date, default: Date.now },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("Expense", expenseSchema);
