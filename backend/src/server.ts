import dotenv from "dotenv";
dotenv.config(); // ✅ MUST be at the very top

import http from "http";
import app from "./app";
import connectDB from "./config/database";
import { seedResources } from "./controllers/resourceController";
import { seedDemoAccounts } from "./services/seedAccounts";
import { initSocket } from "./services/socket";

const PORT = process.env.PORT || 5000;

// Reuses the existing Express app — wraps it in a plain http.Server so the
// same port can serve both REST (Express) and real-time (Socket.IO) traffic.
const httpServer = http.createServer(app);
initSocket(httpServer);

const startServer = async (): Promise<void> => {
  try {
    await connectDB();
    await seedResources();
    await seedDemoAccounts();

    httpServer.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
      console.log(`Socket.IO real-time SOS alerts ready`);
    });
  } catch (error) {
    console.error("Server startup error:", error);
  }
};

startServer();

// Utility: force re-seed resources (run once when needed)
if (process.env.RESEED_RESOURCES === "true") {
  const Resource = require("./models/Resource").default;
  Resource.deleteMany({}).then(() => {
    console.log("Resources cleared — will re-seed on next startup");
  });
}
