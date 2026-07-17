# 🖥️ Performance Monitor Pro

A modern real-time web dashboard for monitoring your computer's
performance using **Node.js**, **Express**, **Socket.IO**, and
**systeminformation**.

The dashboard provides live hardware statistics with interactive charts,
a glassmorphism UI, and real-time alerts.

------------------------------------------------------------------------

## ✨ Features

### 📊 Real-Time Monitoring

-   CPU usage
-   RAM usage
-   GPU information
-   Disk usage
-   Network upload/download
-   Battery information (laptops)
-   Live updates every second

### 📈 Interactive Charts

-   CPU history
-   RAM history
-   GPU history
-   Disk read/write speed
-   Network traffic history

### ⚙️ Hardware Information

-   CPU model
-   CPU clock speed
-   CPU temperature\*
-   CPU core count
-   GPU model
-   GPU VRAM
-   GPU utilization\*
-   GPU temperature\*

> \*Availability depends on your operating system, drivers, and hardware
> sensors.

### 💾 Storage Monitoring

-   Disk capacity and usage
-   Read speed (MB/s)
-   Write speed (MB/s)

### 🌐 Network Monitoring

-   Active network interface
-   Download speed
-   Upload speed

### 🔋 Battery Monitoring

-   Battery percentage
-   Charging status
-   Remaining battery time (when available)

### 🔥 Process Monitoring

-   Top CPU-consuming processes
-   Top RAM-consuming processes

### 🎨 Modern Interface

-   Glassmorphism design
-   Responsive layout
-   Mobile-friendly
-   Animated progress bars
-   Live charts
-   Doughnut gauges

### 🚨 Alerts

Automatic warnings for:

-   High CPU usage
-   High RAM usage
-   High GPU usage
-   High CPU temperature
-   Low disk space

------------------------------------------------------------------------

## 🚀 Installation

``` bash
git clone https://github.com/yourusername/performance-monitor-pro.git
cd performance-monitor-pro
npm install
node server.js
```

Open your browser:

``` text
http://localhost:3000
```

------------------------------------------------------------------------

## 📁 Project Structure

``` text
performance-monitor-pro/
├── public/
│   └── index.html
├── server.js
├── package.json
└── README.md
```

------------------------------------------------------------------------

## 🛠️ Tech Stack

-   Node.js
-   Express
-   Socket.IO
-   systeminformation
-   Chart.js
-   HTML5
-   CSS3
-   JavaScript

------------------------------------------------------------------------

## 📋 Metrics

  Category    Metrics
  ----------- -----------------------------------------
  CPU         Usage, Temperature, Clock Speed, Cores
  RAM         Total, Used, Usage %
  GPU         Model, Vendor, VRAM, Usage, Temperature
  Disk        Capacity, Usage, Read/Write Speed
  Network     Upload, Download, Interface
  Battery     Percentage, Charging, Remaining Time
  Processes   Top CPU & RAM Consumers

------------------------------------------------------------------------

## ⚠️ Known Limitations

Some operating systems and GPU drivers do not expose every sensor. If a
metric is unavailable, it may appear as `N/A`.

------------------------------------------------------------------------

## 🗺️ Roadmap

-   Multiple GPU support
-   Fan speed monitoring
-   Power consumption
-   Historical database
-   Export CSV / JSON / PDF
-   Remote monitoring
-   Docker support
-   REST API
-   Prometheus integration
-   Dark / Light themes

------------------------------------------------------------------------

## 🤝 Contributing

Contributions are welcome!

1.  Fork the repository
2.  Create a feature branch
3.  Commit your changes
4.  Open a Pull Request

------------------------------------------------------------------------
