import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import { generatePlan } from "./generatePlan.js";

const app = express();

// allow requests from frontend
app.use(cors());
app.use(express.json());

app.post("/api/generate-plan", async (req, res) => {
  try {
    console.log("Req accepted"); 
    const result = await generatePlan(req.body);
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(3001, () => {
  console.log("Backend running on http://localhost:3001");
});
