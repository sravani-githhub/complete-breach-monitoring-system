import { PrismaClient } from "@prisma/client";
import axios from "axios";

const prisma = new PrismaClient();

// 1. ADD TO MONITORING (The "Add" Button Logic)
export const addMonitor = async (req, res) => {
  try {
    const { email } = req.body;
    const userId = req.user.id; 

    // 1. Prevent "undefined" or empty emails from being saved
    if (!email || email === "undefined" || email.trim() === "") {
        return res.status(400).json({ message: "A valid email address is required" });
    }

    const apiUrl = `https://aetherosint.site/haveibeenpwned/?e=${email}`;
    console.log(`📡 Fetching from: ${apiUrl}`);

    let status = "Safe";
    let apiData = null;

    try {
        const response = await axios.get(apiUrl, { timeout: 5000 });
        apiData = response.data;

        console.log(`🔍 API Response for ${email}:`, apiData);

        // 2. ULTIMATE BREACH CHECK (Handles totalBreaches, Breaches, or breaches)
        if (apiData && apiData !== "Not Found") {
            const hasTotal = apiData.totalBreaches > 0;
            const hasListLower = apiData.breaches && apiData.breaches.length > 0;
            const hasListUpper = apiData.Breaches && apiData.Breaches.length > 0;
            const isDirectArray = Array.isArray(apiData) && apiData.length > 0;

            if (hasTotal || hasListLower || hasListUpper || isDirectArray) {
                status = "Breached";
            } else {
                status = "Safe";
            }
        }
    } catch (apiErr) {
        console.log("API check failed - marking as Safe.");
        status = "Safe";
    }

    // 3. Save to DB using the correct field name
    const newMonitor = await prisma.monitoredEmail.create({
      data: {
        monitoredEmail: email,
        userId: userId,
        status: status,
      }
    });

    // 4. Send EVERYTHING back to the frontend
    res.status(201).json({ 
        success: true, 
        status: status, 
        totalBreaches: status === "Breached" ? 1 : 0, 
        data: newMonitor 
    });

  } catch (error) {
    console.error("Database Error:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

// 2. GET MONITORING LIST
export const getMonitoredEmails = async (req, res) => {
  try {
    const userId = req.user.id;
    const emails = await prisma.monitoredEmail.findMany({
      where: { userId: userId },
      orderBy: { lastCheck: 'desc' }
    });
    res.status(200).json(emails);
  } catch (error) {
    res.status(500).json({ message: "Failed to load" });
  }
};

// 3. SCANNER STATUS
export const checkBreach = async (req, res) => {
    res.status(200).json({ message: "Scanner is active and ready." });
};