import { Router } from "express";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const router = Router();
const preferencesPath = fileURLToPath(new URL("../preferences.json", import.meta.url));
const validUnits = new Set(["celsius", "fahrenheit"]);

async function readPreferences() {
  const content = await readFile(preferencesPath, "utf8");
  return JSON.parse(content);
}

async function savePreferences(preferences) {
  await writeFile(preferencesPath, `${JSON.stringify(preferences, null, 2)}\n`, "utf8");
}

function validatePreferences(body, partial = false) {
  const city = body?.city;
  const unit = body?.unit;

  if (!partial && (typeof city !== "string" || city.trim().length === 0)) {
    return "City must be a non-empty string.";
  }
  if (city !== undefined && (typeof city !== "string" || city.trim().length === 0)) {
    return "City must be a non-empty string.";
  }
  if (unit !== undefined && !validUnits.has(unit)) {
    return 'Unit must be either "celsius" or "fahrenheit".';
  }
  if (partial && city === undefined && unit === undefined) {
    return "Provide a city or unit to update.";
  }
  return null;
}

router.get("/", async (req, res, next) => {
  try {
    const preferences = await readPreferences();
    res.json({ preferences: preferences.city ? preferences : null });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  const validationError = validatePreferences(req.body);
  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  try {
    const preferences = {
      city: req.body.city.trim(),
      unit: req.body.unit || "celsius"
    };
    await savePreferences(preferences);
    res.status(201).json({ message: "Preferences saved.", preferences });
  } catch (error) {
    next(error);
  }
});

router.put("/", async (req, res, next) => {
  const validationError = validatePreferences(req.body, true);
  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  try {
    const current = await readPreferences();
    if (!current.city) {
      return res.status(404).json({ error: "No saved preferences were found. Save preferences first." });
    }

    const preferences = {
      city: req.body.city === undefined ? current.city : req.body.city.trim(),
      unit: req.body.unit === undefined ? current.unit : req.body.unit
    };
    await savePreferences(preferences);
    res.json({ message: "Preferences updated.", preferences });
  } catch (error) {
    next(error);
  }
});

export default router;
