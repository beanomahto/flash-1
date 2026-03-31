const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const { SerialPort } = require("serialport");
const { ReadlineParser } = require("@serialport/parser-readline");

const app = express();
const server = http.createServer(app);

const cors = require("cors");
app.use(cors());

const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});

// 🔌 Connect Arduino
const port = new SerialPort({
  path: "COM3", // change this
  baudRate: 9600,
});

const parser = port.pipe(new ReadlineParser({ delimiter: "\n" }));

// 📡 Receive data from Arduino
parser.on("data", (data) => {
  console.log("Arduino:", data);
  io.emit("data", data); // send to frontend
});

// 🎮 Receive command from frontend
io.on("connection", (socket) => {
  console.log("User connected");

  socket.on("command", (cmd) => {
    console.log("Send:", cmd);
    port.write(cmd + "\n");
  });
});

server.listen(5000, () => {
  console.log("Server running on port 5000");
});
