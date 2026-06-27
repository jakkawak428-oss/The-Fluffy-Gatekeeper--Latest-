"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRandomWelcomeMessage = getRandomWelcomeMessage;
const fs_1 = require("fs");
const path_1 = __importDefault(require("path"));
const WELCOME_MESSAGES_PATH = path_1.default.join(__dirname, "..", "..", "src", "welcomeMessages.json");
let welcomeCache = null;
function loadWelcomeMessages() {
    if (welcomeCache)
        return welcomeCache;
    const raw = (0, fs_1.readFileSync)(WELCOME_MESSAGES_PATH, "utf-8");
    welcomeCache = JSON.parse(raw);
    return welcomeCache;
}
function getRandomWelcomeMessage(userMention) {
    const messages = loadWelcomeMessages().messages;
    if (!messages.length) {
        return `Welcome to FFF, ${userMention}!`;
    }
    const template = messages[Math.floor(Math.random() * messages.length)];
    return template.replaceAll("{user}", userMention);
}
//# sourceMappingURL=welcomeStore.js.map