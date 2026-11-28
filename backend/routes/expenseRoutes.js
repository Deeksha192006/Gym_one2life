import express from "express";
import Expense from "../models/Expense.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const expenses = await Expense.find().sort({ date: -1 });
    res.json(expenses);
  } catch (error) {
    res.status(500).json({ message: "Error fetching expenses", error: error.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const { title, category, amount, paymentMode, notes, date } = req.body;
    const expense = new Expense({
      title,
      category,
      amount: Number(amount) || 0,
      paymentMode: paymentMode || "Cash",
      notes: notes || "",
      date: date || new Date(),
    });
    await expense.save();
    res.status(201).json(expense);
  } catch (error) {
    res.status(400).json({ message: "Error creating expense", error: error.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Expense.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Expense not found" });
    res.json({ message: "Expense deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting expense", error: error.message });
  }
});

export default router;
