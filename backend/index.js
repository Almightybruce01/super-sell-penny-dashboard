const express = require("express");
const cors = require("cors");
const cron = require("node-cron");

let admin;
let db;

try {
  // Lazy-load firebase-admin so the server can still start without credentials
  // Expect GOOGLE_APPLICATION_CREDENTIALS to point to a service account JSON.
  // eslint-disable-next-line global-require
  admin = require("firebase-admin");
  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.applicationDefault(),
    });
  }
  db = admin.firestore();
} catch (err) {
  console.warn(
    "[backend] Firestore not initialized. Set GOOGLE_APPLICATION_CREDENTIALS to enable persistence."
  );
}

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;

function calculatePennyScore(product) {
  const now = new Date();
  const firstClearanceDate = product.firstClearanceDate
    ? new Date(product.firstClearanceDate)
    : null;

  const daysOnClearance =
    firstClearanceDate != null
      ? Math.max(
          0,
          Math.floor((now.getTime() - firstClearanceDate.getTime()) / 86400000)
        )
      : 0;

  const markdownCount = Number(product.markdownCount || 0);

  let resetProximityScore = 1;
  if (product.resetProximity === "within_24h") resetProximityScore = 3;
  else if (product.resetProximity === "within_3d") resetProximityScore = 2;

  let employeeSweepRisk = 1;
  if (product.trafficLevel === "high") employeeSweepRisk = 3;
  else if (product.trafficLevel === "medium") employeeSweepRisk = 2;

  const pennyScore =
    daysOnClearance * markdownCount * resetProximityScore - employeeSweepRisk;

  return {
    daysOnClearance,
    markdownCount,
    resetProximityScore,
    employeeSweepRisk,
    pennyScore,
    isLikelyPenny: pennyScore >= 50,
    isConfirmedPenny: Number(product.currentPrice) === 0.01,
  };
}

function withScore(product) {
  const score = calculatePennyScore(product);
  return { ...product, ...score };
}

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/api/products/score-preview", (req, res) => {
  const product = req.body || {};
  return res.json(withScore(product));
});

app.get("/api/products/penny", async (_req, res) => {
  try {
    if (!db) {
      return res.json({ products: [], warning: "Firestore not configured" });
    }

    const snapshot = await db.collection("products").get();
    const products = [];

    snapshot.forEach((doc) => {
      const data = doc.data();
      const enriched = withScore({
        id: doc.id,
        ...data,
      });
      if (enriched.isLikelyPenny || enriched.isConfirmedPenny) {
        products.push(enriched);
      }
    });

    products.sort((a, b) => b.pennyScore - a.pennyScore);

    return res.json({ products });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to load products" });
  }
});

app.post("/api/community/submissions", async (req, res) => {
  try {
    if (!db) {
      return res
        .status(503)
        .json({ error: "Firestore not configured on server" });
    }

    const {
      upc,
      store,
      priceFound,
      notes,
      location,
      firstClearanceDate,
      markdownCount,
      resetProximity,
      trafficLevel,
    } = req.body || {};

    if (!upc || !store) {
      return res.status(400).json({ error: "upc and store are required." });
    }

    const submission = {
      upc,
      store,
      priceFound: Number(priceFound || 0),
      notes: notes || "",
      location: location || null,
      status: "pending",
      createdAt: admin ? admin.firestore.FieldValue.serverTimestamp() : null,
      firstClearanceDate: firstClearanceDate || null,
      markdownCount: Number(markdownCount || 0),
      resetProximity: resetProximity || "unknown",
      trafficLevel: trafficLevel || "unknown",
    };

    const ref = await db.collection("submissions").add(submission);
    return res.status(201).json({ id: ref.id, ...submission });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to save submission" });
  }
});

app.post("/api/alerts/subscribe", async (req, res) => {
  try {
    if (!db) {
      return res
        .status(503)
        .json({ error: "Firestore not configured on server" });
    }

    const { email, zip, stores } = req.body || {};
    if (!email) {
      return res.status(400).json({ error: "email is required." });
    }

    const alertDoc = {
      email,
      zip: zip || null,
      stores: stores || [],
      createdAt: admin ? admin.firestore.FieldValue.serverTimestamp() : null,
    };

    const ref = await db.collection("alerts").add(alertDoc);
    return res.status(201).json({ id: ref.id });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to subscribe" });
  }
});

// Cron: every 6 hours, recalc penny scores / send alerts (stub)
cron.schedule("0 */6 * * *", async () => {
  try {
    console.log("[cron] Running 6h pennyScore refresh + alert check");
    if (!db) return;

    const snapshot = await db.collection("products").get();
    const batch = db.batch();

    snapshot.forEach((doc) => {
      const enriched = withScore({ id: doc.id, ...doc.data() });
      const ref = db.collection("products").doc(doc.id);
      batch.update(ref, {
        pennyScore: enriched.pennyScore,
        isLikelyPenny: enriched.isLikelyPenny,
        isConfirmedPenny: enriched.isConfirmedPenny,
        daysOnClearance: enriched.daysOnClearance,
      });
    });

    await batch.commit();
    console.log("[cron] pennyScore refresh complete");
    // You could load alerts here and send emails/push via a provider.
  } catch (err) {
    console.error("[cron] Failed to refresh penny scores", err);
  }
});

app.listen(PORT, () => {
  console.log(`Penny backend running on http://localhost:${PORT}`);
});

