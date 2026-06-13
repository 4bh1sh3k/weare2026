import express from "express";
import cors from "cors";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { predictMatch, simulateGroupOnce, simulateGroupMonteCarlo } from "./utils/simulator.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;

// Enable CORS so the Vite frontend (port 8080) can request data
app.use(cors());

// Enable JSON parser so we can read POST request bodies
app.use(express.json());

// Helper function to read the teams JSON file
async function getTeamsDatabase() {
  const filePath = path.join(__dirname, "data", "teams.json");
  const data = await fs.readFile(filePath, "utf-8");
  return JSON.parse(data);
}

// 1. GET /api/teams - Retrieve all groups and their teams
app.get("/api/teams", async (req, res) => {
  try {
    const db = await getTeamsDatabase();
    res.json(db);
  } catch (error) {
    console.error("Error reading database:", error);
    res.status(500).json({ error: "Failed to load team database" });
  }
});

// GET /api/players - Retrieve player stats for Golden Boot and Playmaker candidates
app.get("/api/players", async (req, res) => {
  try {
    const filePath = path.join(__dirname, "data", "players.json");
    const data = await fs.readFile(filePath, "utf-8");
    res.json(JSON.parse(data));
  } catch (error) {
    console.error("Error reading players database:", error);
    res.status(500).json({ error: "Failed to load player database" });
  }
});

// 2. POST /api/predict - Predict matchup win probabilities and final score
app.post("/api/predict", async (req, res) => {
  try {
    const { teamAName, teamBName } = req.body;
    if (!teamAName || !teamBName) {
      return res.status(400).json({ error: "Missing teamAName or teamBName in request body" });
    }

    const db = await getTeamsDatabase();

    // Flatten groups to search for the selected teams
    let teamA = null;
    let teamB = null;

    Object.values(db).forEach(groupTeams => {
      groupTeams.forEach(t => {
        if (t.name === teamAName) teamA = t;
        if (t.name === teamBName) teamB = t;
      });
    });

    if (!teamA || !teamB) {
      return res.status(404).json({ error: "One or both teams not found in database" });
    }

    const prediction = predictMatch(teamA, teamB);
    res.json({
      teamA: teamA.name,
      teamB: teamB.name,
      ...prediction
    });
  } catch (error) {
    console.error("Match prediction error:", error);
    res.status(500).json({ error: "Simulation failed" });
  }
});

// 3. POST /api/simulate - Run a group stage matchday and Monte Carlo forecast
app.post("/api/simulate", async (req, res) => {
  try {
    const { groupKey } = req.body;
    if (!groupKey) {
      return res.status(400).json({ error: "Missing groupKey in request body" });
    }

    const db = await getTeamsDatabase();
    const groupTeams = db[groupKey.toUpperCase()];

    if (!groupTeams) {
      return res.status(404).json({ error: `Group '${groupKey}' not found` });
    }

    // 1. Run a single interactive matchday simulation
    const singleRun = simulateGroupOnce(groupTeams);

    // 2. Run a 1,000-run Monte Carlo probability forecast
    const qualifyProbs = simulateGroupMonteCarlo(groupTeams, 1000);

    res.json({
      group: groupKey,
      singleSimulation: {
        standings: singleRun.standings,
        matches: singleRun.matches
      },
      monteCarlo: qualifyProbs
    });
  } catch (error) {
    console.error("Group simulation error:", error);
    res.status(500).json({ error: "Group simulation failed" });
  }
});

// Start the Express server
app.listen(PORT, () => {
  console.log(`⚽ World Cup backend is running on http://localhost:${PORT}`);
});
