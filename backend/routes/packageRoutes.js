import express from "express";
import Package from "../models/Package.js";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const packageName = req.body.packageName || req.body.name;
    const days = req.body.days ?? req.body.durationDays;
    const price = req.body.price;
    if (!packageName || days === undefined || price === undefined)
      return res.status(400).json({ message: "All fields are required" });

    const newPackage = new Package({ packageName, days, price });
    await newPackage.save();
    const obj = newPackage.toObject();
    res.status(201).json({
      ...obj,
      id: obj._id,
      _id: obj._id,
      name: packageName,
      packageName: packageName,
      days: days,
      durationDays: days,
      price: Number(price) || 0,
    });
  } catch (error) {
    res.status(500).json({ message: "Error creating package", error });
  }
});

router.get("/", async (req, res) => {
  try {
    const packages = await Package.find().sort({ createdAt: -1 });
    const normalized = packages.map((p) => {
      const obj = p.toObject ? p.toObject() : p;
      const name = obj.packageName || obj.name || "";
      const days = obj.days ?? obj.durationDays ?? 30;
      return {
        ...obj,
        id: obj._id,
        _id: obj._id,
        name: name,
        packageName: name,
        days: days,
        durationDays: days,
        price: Number(obj.price) || 0,
      };
    });
    res.json(normalized);
  } catch (error) {
    res.status(500).json({ message: "Error fetching packages", error });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const updatedPackage = await Package.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedPackage) return res.status(404).json({ message: "Package not found" });
    res.json(updatedPackage);
  } catch (error) {
    res.status(500).json({ message: "Error updating package", error });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const deletedPackage = await Package.findByIdAndDelete(req.params.id);
    if (!deletedPackage) return res.status(404).json({ message: "Package not found" });
    res.json({ message: "Package deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting package", error });
  }
});

export default router;
