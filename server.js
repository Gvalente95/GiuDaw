const express = require("express");
const fs = require("fs");
const path = require("path");
const cors = require("cors");
const mimeTypes = require("mime-types");

const app = express();
const PORT = 3001;

const debug = false;
app.use(cors());

function logWithTime(...args) {
  if (debug) {
    const now = new Date();
    const time = now.toTimeString().split(" ")[0];
    const colorMap = {
      yellow: "\x1b[33m",
      red: "\x1b[31m",
      green: "\x1b[32m",
      blue: "\x1b[34m",
      magenta: "\x1b[35m",
      cyan: "\x1b[36m",
      gray: "\x1b[90m",
      reset: "\x1b[0m",
    };
    let color = null;
    let msgArgs = args;
    if (typeof args[0] === "string" && colorMap[args[0]]) {
      color = colorMap[args[0]];
      msgArgs = args.slice(1);
    }
    if (color) {
      console.log(`${color}[${time}]`, ...msgArgs, colorMap.reset);
    } else {
      console.log(`[${time}]`, ...msgArgs);
    }
  }
}

const multer = require("multer");
const upload = multer({ dest: "uploads/" });

app.post("/api/store", upload.single("file"), (req, res) => {
  const destPath = req.body.path;

  logWithTime("blue", "-- Server received /api/store request - path= " + destPath);

  if (!req.file || !destPath) {
    logWithTime("red", "response: 400 - Missing file or path");
    return res.status(400).json({ error: "Missing file or path" });
  }
  const absDest = path.resolve(__dirname, destPath);
  // Ensure the destination directory exists
  try {
    fs.mkdirSync(path.dirname(absDest), { recursive: true });
  } catch (e) {
    logWithTime("red", "response: 500 - Failed to create directory - " + e.message);
    return res.status(500).json({ error: "Failed to create directory: " + e.message });
  }
  fs.rename(req.file.path, absDest, (err) => {
    if (err) {
      logWithTime("red", "response: 500 - " + err.message);
      return res.status(500).json({ error: err.message });
    }
    logWithTime("green", "ok 404");
    res.json({ success: true, path: destPath });
  });
});

app.get("/api/list-files", (req, res) => {
  const dir = req.query.path || ".";
  logWithTime("blue", "-- Server received /api/list-files request path= " + dir);
  const absPath = path.resolve(__dirname, dir);
  function walk(dirPath, prefix = "") {
    let results = [];
    const list = fs.readdirSync(dirPath);
    list.forEach((file) => {
      const filePath = path.join(dirPath, file);
      const relPath = path.join(prefix, file);
      const stat = fs.statSync(filePath);
      if (stat && stat.isDirectory()) {
        results = results.concat(walk(filePath, relPath));
      } else {
        results.push(relPath);
      }
    });
    return results;
  }
  try {
    const files = walk(absPath);
    res.json(files);
    logWithTime("green", "ok 404");
  } catch (err) {
    logWithTime("red", "response: 500 " + err.message);
    res.status(500).json({ error: err.message });
  }
});

app.use("/userAudioLibrary", (req, res, next) => {
  logWithTime("blue", "-- Server received /userAudioLibrary request - path= " + req.path);

  const filePath = path.join(__dirname, "storage/user/audio-library", req.path);

  const type = mimeTypes.lookup(filePath);
  if (type) res.type(type);
  express.static(path.join(__dirname, "storage/user/audio-library"))(req, res, next);
  logWithTime("green", "ok 404");
});

app.use("/projects", (req, res, next) => {
  logWithTime("blue", "-- Server received /projects request - path= " + req.path);
  const filePath = path.join(__dirname, "storage/user/projects", req.path);
  const type = mimeTypes.lookup(filePath);
  if (type) res.type(type);
  express.static(path.join(__dirname, "storage/user/projects"))(req, res, next);
  logWithTime("green", "ok 404");
});

app.delete("/projects", (req, res) => {
  const relPath = req.path.replace(/^\//, "");
  const absPath = path.join(__dirname, "storage/user/projects", relPath);

  logWithTime("blue", "-- Server received DELETE /projects request - absPath= " + absPath);

  if (!absPath.startsWith(path.join(__dirname, "storage/user/projects"))) {
    logWithTime("red", "response:  400 Invalid path");
    return res.status(400).json({ error: "Invalid path" });
  }
  fs.stat(absPath, (err, stats) => {
    if (err) {
      logWithTime("red", "response:  404 File or folder not found");
      return res.status(404).json({ error: "File or folder not found" });
    }
    if (stats.isDirectory()) {
      fs.rm(absPath, { recursive: true, force: true }, (err) => {
        if (err) {
          logWithTime("red", "response: 500 - " + err.message);
          return res.status(500).json({ error: err.message });
        }
        res.json({ success: true, deleted: relPath });
        logWithTime("green", "ok 200");
      });
    } else {
      fs.unlink(absPath, (err) => {
        if (err) {
          logWithTime("red", "response: 500 - " + err.message);
          return res.status(500).json({ error: err.message });
        }
        logWithTime("green", "ok 200");
        res.json({ success: true, deleted: relPath });
      });
    }
  });
});

app.post("/rename", express.json(), (req, res) => {
  const { oldPath, newPath } = req.body;
  logWithTime("blue", "-- Server received /api/rename request - prevPath= " + oldPath + " newPath= " + newPath);

  if (!oldPath || !newPath) {
    logWithTime("red", "response: 400 - Missing oldPath or newPath");
    return res.status(400).json({ error: "Missing oldPath or newPath" });
  }
  const projectsRoot = path.join(__dirname, "storage/user/projects");
  const absOldPath = path.join(projectsRoot, oldPath);
  const absNewPath = path.join(projectsRoot, newPath);
  if (!absOldPath.startsWith(projectsRoot) || !absNewPath.startsWith(projectsRoot)) {
    logWithTime("red", "response: 400 - Invalid path");
    return res.status(400).json({ error: "Invalid path" });
  }
  fs.rename(absOldPath, absNewPath, (err) => {
    if (err) {
      logWithTime("red", "response: 500 - " + err.message);
      return res.status(500).json({ error: err.message });
    }
    logWithTime("green", "response: 404 ok");
    res.json({ success: true, oldPath, newPath });
  });
});

app.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
});
