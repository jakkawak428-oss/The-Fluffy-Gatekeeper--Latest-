"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRandomCasualGoodbyeMessage = getRandomCasualGoodbyeMessage;
exports.getRandomMockingLeaveMessage = getRandomMockingLeaveMessage;
const fs_1 = require("fs");
const path_1 = __importDefault(require("path"));
const LEAVE_MESSAGES_PATH = path_1.default.join(__dirname, "..", "..", "src", "leaveMessages.json");
let leaveCache = null;
function loadLeaveMessages() {
    if (leaveCache)
        return leaveCache;
    const raw = (0, fs_1.readFileSync)(LEAVE_MESSAGES_PATH, "utf-8");
    leaveCache = JSON.parse(raw);
    return leaveCache;
}
function getRandomCasualGoodbyeMessage(userMention) {
    const messages = loadLeaveMessages().casualGoodbye;
    if (!messages.length) {
        return `See you around, ${userMention}.`;
    }
    const template = messages[Math.floor(Math.random() * messages.length)];
    return template.replaceAll("{user}", userMention);
}
function getRandomMockingLeaveMessage(userMention) {
    const messages = loadLeaveMessages().mockingLeave;
    if (!messages.length) {
        return `${userMention} took an L and left.`;
    }
    const template = messages[Math.floor(Math.random() * messages.length)];
    return template.replaceAll("{user}", userMention);
}
//# sourceMappingURL=leaveStore.js.map