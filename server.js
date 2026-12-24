require("dotenv").config();

const express = require("express");
const http = require("http");
const path = require("path");
const { WebSocketServer } = require("ws");
const {
  MENU_ITEMS,
  GIFT_TIERS,
  WARUNG_LEVELS,
  pickRandomMenuItem,
} = require("./lib/catalog");
const { parseTikFinityPayload } = require("./lib/tikfinityParser");
const { TikFinityBridge } = require("./lib/tikfinityBridge");
const { GameState } = require("./lib/gameState");

const PORT = Number(process.env.PORT) || 3000;
const TIKFINITY_WS_URL =
  process.env.TIKFINITY_WS_URL || "ws://localhost:21213/";
const TIKFINITY_AUTO_CONNECT = process.env.TIKFINITY_AUTO_CONNECT !== "false";
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || "";

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: "/ws" });

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

// Static assets
app.use(express.static(path.join(__dirname, "public")));
// Serve Three.js locally so the 3D scene works offline with zero CDN dependency
app.use(
  "/vendor/three",
  express.static(path.join(__dirname, "node_modules", "three")),
);

const gameState = new GameState();
const bridge = new TikFinityBridge(TIKFINITY_WS_URL, TIKFINITY_AUTO_CONNECT);

// Track client connections
function broadcast(messageObj) {
  const payload = JSON.stringify(messageObj);
  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(payload);
    }
  });
}

function handleIncomingEvent(parsedEvent, source) {
  if (!parsedEvent) return;
  const { actions, snapshot } = gameState.processEvent(parsedEvent, source);
  broadcast({
    type: "tick",
    source,
    actions,
    state: snapshot,
  });
}

bridge.on("event", (ev, source) => handleIncomingEvent(ev, source));
bridge.on("status", (status) => {
  broadcast({ type: "tikfinity_status", status });
});

wss.on("connection", (socket) => {
  socket.send(
    JSON.stringify({
      type: "init",
      state: gameState.getSnapshot(),
      tikfinity: bridge.getStatus(),
      catalog: {
        menu: MENU_ITEMS,
        giftTiers: GIFT_TIERS,
        levels: WARUNG_LEVELS,
      },
    }),
  );

  socket.on("message", (msg) => {
    try {
      const data = JSON.parse(msg.toString("utf8"));
      if (data.type === "ping") {
        socket.send(JSON.stringify({ type: "pong", ts: Date.now() }));
      }
    } catch {
      // ignore invalid frames
    }
  });
});

// Routes
app.get("/control", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "control.html"));
});

app.get("/api/status", (req, res) => {
  res.json({
    ok: true,
    state: gameState.getSnapshot(),
    tikfinity: bridge.getStatus(),
    clients: wss.clients.size,
  });
});

app.get("/api/catalog", (req, res) => {
  res.json({
    menu: MENU_ITEMS,
    giftTiers: GIFT_TIERS,
    levels: WARUNG_LEVELS,
  });
});

// Webhook auth middleware (only active when WEBHOOK_SECRET is set)
function checkWebhookSecret(req, res, next) {
  if (!WEBHOOK_SECRET) return next();
  const provided = req.headers["x-webhook-secret"] || req.query.secret || "";
  if (provided !== WEBHOOK_SECRET) {
    return res
      .status(401)
      .json({ ok: false, error: "Unauthorized webhook secret" });
  }
  return next();
}

// Generic TikFinity Webhook Endpoint
app.post("/api/tikfinity", checkWebhookSecret, (req, res) => {
  const parsed = parseTikFinityPayload(req.body);
  if (!parsed) {
    return res
      .status(400)
      .json({ ok: false, error: "Format payload TikFinity tidak dikenali" });
  }
  handleIncomingEvent(parsed, "tikfinity-webhook");
  return res.json({
    ok: true,
    event: parsed.type,
    state: gameState.getSnapshot(),
  });
});

app.post("/api/webhook/:eventType", checkWebhookSecret, (req, res) => {
  const parsed = parseTikFinityPayload(req.body, req.params.eventType);
  if (!parsed) {
    return res
      .status(400)
      .json({ ok: false, error: "Format payload webhook tidak valid" });
  }
  handleIncomingEvent(parsed, "tikfinity-webhook");
  return res.json({
    ok: true,
    event: parsed.type,
    state: gameState.getSnapshot(),
  });
});

// Update TikFinity WebSocket settings at runtime
app.post("/api/tikfinity/config", (req, res) => {
  try {
    const { url, autoConnect } = req.body || {};
    bridge.updateUrl(
      url || bridge.url,
      autoConnect !== undefined ? autoConnect : true,
    );
    res.json({ ok: true, tikfinity: bridge.getStatus() });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

// Simulator endpoint for testing without TikTok Live / TikFinity
const SIM_NAMES = [
  "Budi Santoso",
  "Siti Aminah",
  "Asep Sunandar",
  "Rina Wijaya",
  "Joko Anwar",
  "Dewi Lestari",
  "Mas Cakep",
  "Neng Geulis",
  "Cak Lontong",
  "Bang Jago",
  "Mbak Yanti",
  "Dimas Pratama",
  "Fitri Handayani",
  "Agus Salim",
  "Pak RT",
  "Sultan Bekasi",
];

app.post("/api/simulate", (req, res) => {
  const body = req.body || {};
  const kind = String(body.kind || "chat").toLowerCase();
  const nickname = String(
    body.nickname || SIM_NAMES[Math.floor(Math.random() * SIM_NAMES.length)],
  ).slice(0, 28);
  const uniqueId = nickname.toLowerCase().replace(/[^a-z0-9]/g, "") || "viewer";
  const baseUser = {
    userId: `sim-${uniqueId}`,
    uniqueId,
    nickname,
  };

  if (kind === "rush") {
    const burst = Math.min(8, Math.max(3, Number(body.count) || 5));
    for (let i = 0; i < burst; i++) {
      const randName = SIM_NAMES[Math.floor(Math.random() * SIM_NAMES.length)];
      const randItem = pickRandomMenuItem();
      const ev = parseTikFinityPayload({
        event: "chat",
        data: {
          userId: `sim-rush-${i}-${Date.now()}`,
          uniqueId: randName.toLowerCase().replace(/\s+/g, ""),
          nickname: randName,
          comment: `beli ${randItem.name.toLowerCase()}`,
        },
      });
      setTimeout(() => handleIncomingEvent(ev, "simulator"), i * 350);
    }
    return res.json({ ok: true, scheduled: burst });
  }

  let raw;
  if (kind === "chat") {
    const item = body.comment ? null : pickRandomMenuItem();
    raw = {
      event: "chat",
      data: {
        ...baseUser,
        comment: body.comment || `Bang beli ${item.name.toLowerCase()} dong!`,
      },
    };
  } else if (kind === "like") {
    raw = {
      event: "like",
      data: {
        ...baseUser,
        likeCount: Number(body.likeCount) || 25,
      },
    };
  } else if (kind === "follow") {
    raw = { event: "follow", data: baseUser };
  } else if (kind === "share") {
    raw = { event: "share", data: baseUser };
  } else if (kind === "gift") {
    const coins = Number(body.diamondCount) || 1;
    const giftName =
      body.giftName ||
      (coins >= 500
        ? "TikTok Universe"
        : coins >= 100
          ? "Galaxy"
          : coins >= 10
            ? "Doughnut"
            : "Rose");
    raw = {
      event: "gift",
      data: {
        ...baseUser,
        giftId: Math.floor(Math.random() * 9000) + 1000,
        giftName,
        diamondCount: coins,
        repeatCount: Number(body.repeatCount) || 1,
        repeatEnd: true,
      },
    };
  } else {
    return res
      .status(400)
      .json({ ok: false, error: "Jenis simulasi tidak dikenal" });
  }

  const parsed = parseTikFinityPayload(raw);
  handleIncomingEvent(parsed, "simulator");
  return res.json({
    ok: true,
    event: parsed.type,
    state: gameState.getSnapshot(),
  });
});

app.post("/api/state/reset", (req, res) => {
  const snapshot = gameState.reset();
  broadcast({ type: "state_reset", state: snapshot });
  res.json({ ok: true, state: snapshot });
});

app.post("/api/scene/command", (req, res) => {
  const { command, value } = req.body || {};
  broadcast({ type: "scene_command", command, value });
  res.json({ ok: true });
});

// Start listening
server.listen(PORT, () => {
  console.log("");
  console.log("====================================================");
  console.log("  WARUNG MADURA 3D - TikFinity Node.js Game Server");
  console.log("====================================================");
  console.log(`  Game View (OBS) : http://localhost:${PORT}/`);
  console.log(`  OBS Clean Mode  : http://localhost:${PORT}/?obs=1`);
  console.log(`  Control Panel   : http://localhost:${PORT}/control`);
  console.log(
    `  TikFinity WS    : ${TIKFINITY_WS_URL} (auto=${TIKFINITY_AUTO_CONNECT})`,
  );
  console.log(`  Webhook URL     : http://localhost:${PORT}/api/tikfinity`);
  console.log("====================================================");
  console.log("");
  bridge.start();
});
