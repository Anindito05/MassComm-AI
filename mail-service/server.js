import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mailRouter from "./routes/mail.js";

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/mail", mailRouter);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✉️ Mail Microservice is running on http://localhost:${PORT}`);
});
