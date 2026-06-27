"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRandomPingMessage = getRandomPingMessage;
const fs_1 = require("fs");
const path_1 = __importDefault(require("path"));
const PING_MESSAGES_PATH = path_1.default.join(__dirname, "..", "..", "src", "pingMessages.json");
let pingCache = null;
function loadPingMessages() {
    if (pingCache)
        return pingCache;
    const raw = (0, fs_1.readFileSync)(PING_MESSAGES_PATH, "utf-8");
    pingCache = JSON.parse(raw);
    return pingCache;
}
function getRandomPingMessage() {
    const messages = loadPingMessages().messages;
    if (!messages.length) {
        return "Pong! 🏓";
    }
    return messages[Math.floor(Math.random() * messages.length)];
}
//# sourceMappingURL=pingStore.js.map