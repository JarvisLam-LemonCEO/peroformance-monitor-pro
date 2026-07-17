const express = require("express");
const http = require("http");
const PDFDocument = require("pdfkit");
const { Server } = require("socket.io");
const si = require("systeminformation");
const client = require("prom-client");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));
app.use(express.json({ limit: "25mb" }));

const register = new client.Registry();
client.collectDefaultMetrics({ register });

const cpuGauge = new client.Gauge({
  name: "system_cpu_usage_percent",
  help: "CPU usage percentage"
});

const ramGauge = new client.Gauge({
  name: "system_ram_usage_percent",
  help: "RAM usage percentage"
});

register.registerMetric(cpuGauge);
register.registerMetric(ramGauge);

let latestMetrics = null;

const gb = b => Number(((b || 0) / 1024 / 1024 / 1024).toFixed(2));
const mb = b => Number(((b || 0) / 1024 / 1024).toFixed(2));
const num = v => Number.isFinite(Number(v)) ? Number(v) : 0;

async function safe(fn, fallback) {
  try {
    const result = await fn();
    return result || fallback;
  } catch {
    return fallback;
  }
}

async function getMetrics() {
  const cpu = await safe(() => si.cpu(), {});
  const load = await safe(() => si.currentLoad(), {});
  const mem = await safe(() => si.mem(), {});
  const fsSize = await safe(() => si.fsSize(), []);
  const fsStats = await safe(() => si.fsStats(), {});
  const netStats = await safe(() => si.networkStats(), []);
  const graphics = await safe(() => si.graphics(), { controllers: [] });
  const temp = await safe(() => si.cpuTemperature(), {});
  const speed = await safe(() => si.cpuCurrentSpeed(), {});
  const battery = await safe(() => si.battery(), {});
  const processes = await safe(() => si.processes(), { list: [] });
  const fans = await safe(() => si.fans(), []);

  const totalMem = mem.total || 1;
  const usedMem = mem.used || 0;
  const primaryNet = Array.isArray(netStats) ? netStats[0] || {} : {};

  const data = {
    timestamp: new Date().toISOString(),

    cpu: {
      brand: `${cpu.manufacturer || ""} ${cpu.brand || "Unknown CPU"}`.trim(),
      cores: cpu.cores || "N/A",
      usage: Number(num(load.currentLoad).toFixed(1)),
      temp: temp.main && temp.main > 0 ? Number(temp.main.toFixed(1)) : null,
      speed: speed.avg ? Number(speed.avg.toFixed(2)) : null
    },

    ram: {
      total: gb(totalMem),
      used: gb(usedMem),
      usage: Number(((usedMem / totalMem) * 100).toFixed(1))
    },

    gpu: (graphics.controllers || []).map(g => ({
      model: g.model || "Unknown GPU",
      vendor: g.vendor || "Unknown",
      vram: g.vram || null,
      usage: g.utilizationGpu ?? null,
      temp: g.temperatureGpu ?? null,
      powerDraw: g.powerDraw ?? null,
      memoryUsed: g.memoryUsed ?? null
    })),

    fans: Array.isArray(fans)
      ? fans.map(f => ({
          label: f.label || "Fan",
          rpm: f.rpm || null
        }))
      : [],

    power: {
      gpuPower: graphics.controllers?.[0]?.powerDraw ?? null
    },

    disk: {
      readMBps: mb(fsStats.rx_sec),
      writeMBps: mb(fsStats.wx_sec),
      drives: (fsSize || []).map(d => ({
        fs: d.fs || "Unknown",
        type: d.type || "Unknown",
        size: gb(d.size),
        used: gb(d.used),
        usage: Number(num(d.use).toFixed(1))
      }))
    },

    network: {
      iface: primaryNet.iface || "N/A",
      downloadMBps: mb(primaryNet.rx_sec),
      uploadMBps: mb(primaryNet.tx_sec)
    },

    battery: {
      hasBattery: Boolean(battery.hasBattery),
      percent: battery.percent ?? null,
      charging: Boolean(battery.isCharging),
      timeRemaining: battery.timeRemaining ?? null
    },

    processes: {
      topCpu: (processes.list || [])
        .sort((a, b) => num(b.cpu) - num(a.cpu))
        .slice(0, 8)
        .map(p => ({
          name: p.name || "Unknown",
          pid: p.pid || 0,
          cpu: Number(num(p.cpu).toFixed(1)),
          mem: Number(num(p.mem).toFixed(1))
        })),

      topRam: (processes.list || [])
        .sort((a, b) => num(b.mem) - num(a.mem))
        .slice(0, 8)
        .map(p => ({
          name: p.name || "Unknown",
          pid: p.pid || 0,
          cpu: Number(num(p.cpu).toFixed(1)),
          mem: Number(num(p.mem).toFixed(1))
        }))
    }
  };

  cpuGauge.set(data.cpu.usage);
  ramGauge.set(data.ram.usage);
  latestMetrics = data;

  return data;
}

app.get("/api/export/json", (req, res) => {
  res.setHeader("Content-Disposition", "attachment; filename=metrics.json");
  res.json(latestMetrics || {});
});

app.get("/api/export/csv", (req, res) => {
  const d = latestMetrics || {};

  const csv = [
    "timestamp,cpu_usage,ram_usage,disk_read,disk_write,network_down,network_up,gpu_power",
    `${d.timestamp || ""},${d.cpu?.usage || ""},${d.ram?.usage || ""},${d.disk?.readMBps || ""},${d.disk?.writeMBps || ""},${d.network?.downloadMBps || ""},${d.network?.uploadMBps || ""},${d.power?.gpuPower || ""}`
  ].join("\n");

  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", "attachment; filename=metrics.csv");
  res.send(csv);
});

app.post("/api/export/pdf", (req, res) => {
  const d = latestMetrics || {};
  const charts = req.body?.charts || {};

  const doc = new PDFDocument({
    size: "A4",
    margin: 45
  });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", "attachment; filename=performance-report.pdf");

  doc.pipe(res);

  const pageWidth = doc.page.width;
  const pageHeight = doc.page.height;
  const contentWidth = pageWidth - 90;

  function header(title) {
    doc.rect(0, 0, pageWidth, 86).fill("#0f172a");
    doc.fillColor("white").fontSize(22).text(title, 45, 28);
    doc
      .fontSize(9)
      .fillColor("#cbd5e1")
      .text(`Generated: ${new Date().toLocaleString()}`, 45, 58);
    doc.fillColor("#0f172a");
    doc.y = 112;
  }

  function footer() {
    doc
      .fontSize(8)
      .fillColor("#64748b")
      .text("Performance Monitor Pro", 45, pageHeight - 45, {
        align: "center",
        width: contentWidth
      });
  }

  function sectionTitle(title) {
    doc.moveDown(0.8);
    doc
      .fontSize(15)
      .fillColor("#0f172a")
      .text(title);
    doc
      .moveTo(45, doc.y + 4)
      .lineTo(pageWidth - 45, doc.y + 4)
      .strokeColor("#e2e8f0")
      .stroke();
    doc.moveDown(0.8);
  }

  function metric(label, value) {
    doc
      .fontSize(10)
      .fillColor("#64748b")
      .text(label, { continued: true })
      .fillColor("#0f172a")
      .text(` ${value}`);
  }

  function addChartPage(title, imageData) {
    if (!imageData) return;

    doc.addPage();
    header(title);

    const base64 = imageData.replace(/^data:image\/png;base64,/, "");
    const buffer = Buffer.from(base64, "base64");

    doc.image(buffer, 45, 130, {
      fit: [contentWidth, 420],
      align: "center"
    });

    footer();
  }

  header("Performance Monitor Report");

  sectionTitle("Executive Summary");

  metric("CPU Usage:", `${d.cpu?.usage ?? "N/A"}%`);
  metric("RAM Usage:", `${d.ram?.usage ?? "N/A"}%`);
  metric("CPU Temperature:", `${d.cpu?.temp ?? "N/A"} °C`);
  metric("CPU Clock Speed:", `${d.cpu?.speed ?? "N/A"} GHz`);
  metric("Disk Read:", `${d.disk?.readMBps ?? "N/A"} MB/s`);
  metric("Disk Write:", `${d.disk?.writeMBps ?? "N/A"} MB/s`);
  metric("Network Download:", `${d.network?.downloadMBps ?? "N/A"} MB/s`);
  metric("Network Upload:", `${d.network?.uploadMBps ?? "N/A"} MB/s`);
  metric("GPU Power:", `${d.power?.gpuPower ?? "N/A"} W`);

  sectionTitle("GPU Details");

  if (d.gpu?.length) {
    d.gpu.forEach((g, i) => {
      metric(`GPU ${i + 1}:`, `${g.vendor} ${g.model}`);
      metric("Usage:", `${g.usage ?? "N/A"}%`);
      metric("Temperature:", `${g.temp ?? "N/A"} °C`);
      metric("VRAM:", `${g.vram ?? "N/A"} MB`);
      metric("Power:", `${g.powerDraw ?? "N/A"} W`);
      doc.moveDown(0.4);
    });
  } else {
    metric("GPU:", "No GPU data available");
  }

  sectionTitle("Fans");

  if (d.fans?.length) {
    d.fans.forEach(f => {
      metric(f.label, `${f.rpm ?? "N/A"} RPM`);
    });
  } else {
    metric("Fans:", "Fan sensor data unavailable");
  }

  sectionTitle("Disk Drives");

  if (d.disk?.drives?.length) {
    d.disk.drives.forEach(drive => {
      metric(drive.fs, `${drive.used} GB / ${drive.size} GB used (${drive.usage}%)`);
    });
  } else {
    metric("Disk:", "No disk data available");
  }

  sectionTitle("Top CPU Processes");

  d.processes?.topCpu?.forEach(p => {
    metric(p.name, `PID ${p.pid} | CPU ${p.cpu}% | RAM ${p.mem}%`);
  });

  sectionTitle("Top RAM Processes");

  d.processes?.topRam?.forEach(p => {
    metric(p.name, `PID ${p.pid} | CPU ${p.cpu}% | RAM ${p.mem}%`);
  });

  footer();

  addChartPage("CPU / RAM / GPU History", charts.mainChart);
  addChartPage("Disk / Network Speed History", charts.speedChart);
  addChartPage("CPU Gauge", charts.cpuGauge);
  addChartPage("RAM Gauge", charts.ramGauge);

  doc.end();
});

app.get("/metrics", async (req, res) => {
  await getMetrics();
  res.setHeader("Content-Type", register.contentType);
  res.send(await register.metrics());
});

io.on("connection", socket => {
  const sendMetrics = async () => {
    socket.emit("metrics", await getMetrics());
  };

  sendMetrics();

  const interval = setInterval(sendMetrics, 1000);
  socket.on("disconnect", () => clearInterval(interval));
});

server.listen(3000, () => {
  console.log("Dashboard running at http://localhost:3000");
});