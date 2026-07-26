import express from "express";
import { sendMail } from "../services/mailer.js";

const router = express.Router();

router.post("/", async (req, res) => {
  const { to, subject, text, html } = req.body;
  if (!to || !subject || (!text && !html)) {
    return res
      .status(400)
      .json({ error: "to, subject and text/html are required" });
  }

  try {
    const info = await sendMail({ to, subject, text, html });
    res.json({ message: "Mail sent", info });
  } catch (error) {
    console.error("Mail send error:", error);
    res
      .status(500)
      .json({ error: "Failed to send mail", details: error.message });
  }
});

export default router;
