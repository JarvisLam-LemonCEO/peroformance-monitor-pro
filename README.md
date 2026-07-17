# 🖥️ Performance Monitor Pro

A modern real-time system monitoring dashboard built with **Node.js**,
**Express**, **Socket.IO**, **Chart.js**, and **systeminformation**.

It provides a clean, glassmorphism-inspired interface for monitoring
CPU, RAM, GPU, disks, network activity, battery status, and running
processes in real time.

------------------------------------------------------------------------

# ✨ Features

## 📊 Real-Time Monitoring

-   Live CPU usage
-   Live RAM usage
-   GPU information and utilization
-   Disk usage
-   Network upload/download speeds
-   Battery information
-   Automatic updates every second

## 📈 Charts & Gauges

-   CPU history graph
-   RAM history graph
-   GPU history graph
-   Disk read/write graph
-   Network traffic graph
-   CPU doughnut gauge
-   RAM doughnut gauge

## 🖥 Hardware Information

-   CPU model
-   CPU clock speed
-   CPU temperature\*
-   CPU core count
-   GPU model
-   GPU VRAM
-   GPU temperature\*
-   GPU utilization\*
-   GPU power draw\*

> \*Availability depends on your operating system, drivers, and
> hardware.

## 💾 Storage

-   Disk capacity
-   Disk usage
-   Read speed (MB/s)
-   Write speed (MB/s)

## 🌐 Network

-   Active network interface
-   Download speed
-   Upload speed

## 🔋 Battery

-   Battery percentage
-   Charging state
-   Remaining battery time

## 🔥 Processes

-   Top CPU-consuming processes
-   Top RAM-consuming processes

## 🌀 Fan Monitoring

-   Fan RPM (when supported by hardware and OS)

## ⚡ Power Monitoring

-   GPU power draw (when available)
-   Framework ready for additional CPU power metrics

## 📤 Export

-   Export current metrics as **JSON**
-   Export current metrics as **CSV**
-   Export current metrics as **PDF**

## 📡 Prometheus Integration

Expose Prometheus metrics for scraping:

``` text
http://localhost:3000/metrics
```

## 🎨 UI

-   Glassmorphism design
-   Responsive layout
-   Mobile-friendly
-   Dark theme
-   Light theme
-   Animated charts
-   Animated progress bars
-   Performance alerts

------------------------------------------------------------------------

# 🚀 Installation

``` bash
git clone https://github.com/yourusername/performance-monitor-pro.git
cd performance-monitor-pro

npm install

npm install prom-client pdfkit

node server.js
```

Open:

``` text
http://localhost:3000
```

------------------------------------------------------------------------

# 📁 Project Structure

``` text
performance-monitor-pro/
├── public/
│   └── index.html
├── server.js
├── package.json
├── README.md
```

------------------------------------------------------------------------

# 🛠️ Technologies

-   Node.js
-   Express
-   Socket.IO
-   systeminformation
-   Chart.js
-   prom-client
-   PDFKit
-   HTML5
-   CSS3
-   JavaScript

------------------------------------------------------------------------

# 📋 Metrics

  Category    Metrics
  ----------- ----------------------------------------
  CPU         Usage, Temperature, Clock Speed, Cores
  RAM         Total, Used, Usage %
  GPU         Model, VRAM, Usage, Temperature, Power
  Fans        Fan RPM
  Power       GPU Power Draw
  Disk        Capacity, Usage, Read/Write Speed
  Network     Upload, Download, Interface
  Battery     Percentage, Charging, Remaining Time
  Processes   Top CPU & RAM Consumers

------------------------------------------------------------------------

# 📤 Export Endpoints

  Endpoint             Description
  -------------------- ----------------------
  `/api/export/json`   Download JSON report
  `/api/export/csv`    Download CSV report
  `/api/export/pdf`    Download PDF report

------------------------------------------------------------------------

# 📡 Prometheus

The dashboard exposes Prometheus-compatible metrics:

``` text
GET /metrics
```

Example:

``` yaml
scrape_configs:
  - job_name: performance-monitor
    static_configs:
      - targets:
          - localhost:3000
```

------------------------------------------------------------------------

# ⚠️ Known Limitations

Some sensors depend on motherboard, BIOS, GPU drivers, and operating
system support.

These values may display `N/A`:

-   GPU utilization
-   GPU temperature
-   GPU power draw
-   Fan speed
-   CPU temperature

------------------------------------------------------------------------

# 🗺️ Roadmap

-   Historical database
-   User accounts
-   Docker support
-   REST API
-   Remote monitoring
-   Custom dashboards
-   Plugin system

------------------------------------------------------------------------

# 🤝 Contributing

Contributions are welcome.

1.  Fork the repository.
2.  Create a feature branch.
3.  Commit your changes.
4.  Open a Pull Request.

------------------------------------------------------------------------
