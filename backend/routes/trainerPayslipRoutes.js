import express from "express";
import TrainerPayslip from "../models/TrainerPayslip.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const payslips = await TrainerPayslip.find().sort({ createdAt: -1 });
    const formatted = payslips.map((p) => {
      const obj = p.toObject();
      return {
        ...obj,
        id: obj._id,
        _id: obj._id,
      };
    });
    res.json(formatted);
  } catch (err) {
    console.error("Error fetching payslips:", err);
    res.status(500).json({ error: "Failed to fetch payslips" });
  }
});

router.post("/", async (req, res) => {
  try {
    const payslip = new TrainerPayslip(req.body);
    await payslip.save();
    const obj = payslip.toObject();
    res.status(201).json({
      ...obj,
      id: obj._id,
      _id: obj._id,
    });
  } catch (err) {
    console.error("Error creating payslip:", err);
    res.status(500).json({ error: "Failed to create payslip" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    await TrainerPayslip.findByIdAndDelete(req.params.id);
    res.json({ message: "Payslip deleted" });
  } catch (err) {
    console.error("Error deleting payslip:", err);
    res.status(500).json({ error: "Failed to delete payslip" });
  }
});

export default router;
