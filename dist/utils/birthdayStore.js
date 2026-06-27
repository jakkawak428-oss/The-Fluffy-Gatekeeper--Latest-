"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getBirthdaysToday = getBirthdaysToday;
exports.sendBirthdayMessages = sendBirthdayMessages;
const fs_1 = require("fs");
const path_1 = __importDefault(require("path"));
const serverConfig_1 = require("../config/serverConfig");
const BIRTHDAYS_PATH = path_1.default.join(__dirname, "..", "..", "src", "birthdays.json");
let birthdayCache = null;
function loadBirthdays() {
    if (birthdayCache)
        return birthdayCache;
    const raw = (0, fs_1.readFileSync)(BIRTHDAYS_PATH, "utf-8");
    birthdayCache = JSON.parse(raw);
    return birthdayCache;
}
function getTodayDateString() {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${month}-${day}`;
}
function getBirthdaysToday() {
    const today = getTodayDateString();
    const birthdays = loadBirthdays();
    return birthdays.users.filter((user) => user.birthday === today);
}
async function sendBirthdayMessages(client) {
    const birthdayUsers = getBirthdaysToday();
    if (birthdayUsers.length === 0) {
        return;
    }
    try {
        const guild = await client.guilds.fetch(serverConfig_1.FFF_SERVER);
        const channel = await guild.channels.fetch(serverConfig_1.GENERAL_CHANNEL);
        const textChannel = channel && "send" in channel ? channel : null;
        if (!textChannel) {
            console.error("❌ | General channel not found or not text-based for birthday wishes");
            return;
        }
        for (const user of birthdayUsers) {
            const messages = [
                `🎉 Happy Birthday, <@${user.id}>! 🎂`,
                `🥳 It's <@${user.id}>'s birthday! Have an amazing day! 🎈`,
                `🎊 Wishing the happiest of birthdays to <@${user.id}>! 🎁`,
                `Happy birthday, <@${user.id}>! Hope your day is as special as you! ✨`,
                `🎂 Cheers to you on your birthday, <@${user.id}>! May all your wishes come true! 🎉`,
                `🎈 Happy Birthday, <@${user.id}>! Enjoy your day to the fullest! 🥳`,
                `🎁 Wishing a fantastic birthday to <@${user.id}>! May your year ahead be filled with joy and success! 🎊`,
            ];
            const randomMessage = messages[Math.floor(Math.random() * messages.length)];
            await textChannel.send(randomMessage).catch((error) => {
                console.error(`❌ | Failed to send birthday message for ${user.name}:`, error);
            });
        }
    }
    catch (error) {
        console.error("❌ | Error sending birthday messages:", error);
    }
}
//# sourceMappingURL=birthdayStore.js.map