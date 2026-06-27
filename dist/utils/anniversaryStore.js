"use strict";
// gets anniversary dates for specific user pairs and congratulates them monthly and yearly
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendAnniversaryMessages = sendAnniversaryMessages;
const fs_1 = require("fs");
const path_1 = __importDefault(require("path"));
const serverConfig_1 = require("../config/serverConfig");
const ANNIVERSARIES_PATH = path_1.default.join(__dirname, "..", "anniversaries.json");
let anniversaryCache = null;
function loadAnniversaries() {
    if (anniversaryCache)
        return anniversaryCache;
    const raw = (0, fs_1.readFileSync)(ANNIVERSARIES_PATH, "utf-8");
    anniversaryCache = JSON.parse(raw);
    return anniversaryCache;
}
function getMonthsDifference(startDate, endDate) {
    let months = (endDate.getFullYear() - startDate.getFullYear()) * 12;
    months += endDate.getMonth() - startDate.getMonth();
    return months;
}
async function sendAnniversaryMessages(client) {
    const today = new Date();
    const todayMonth = today.getMonth();
    const todayDate = today.getDate();
    const anniversaries = loadAnniversaries();
    const todaysAnniversaries = anniversaries.anniversaries.filter((ann) => {
        const anniversaryDate = new Date(ann.date);
        return anniversaryDate.getDate() === todayDate && anniversaryDate.getMonth() === todayMonth;
    });
    if (todaysAnniversaries.length === 0) {
        return;
    }
    try {
        const guild = await client.guilds.fetch(serverConfig_1.FFF_SERVER);
        const channel = await guild.channels.fetch(serverConfig_1.GENERAL_CHANNEL);
        const textChannel = channel && "send" in channel ? channel : null;
        if (!textChannel) {
            console.error("❌ | General channel not found or not text-based for anniversary wishes");
            return;
        }
        for (const anniversary of todaysAnniversaries) {
            const anniversaryDate = new Date(anniversary.date);
            const monthsPassed = getMonthsDifference(anniversaryDate, today);
            const isYearlyAnniversary = monthsPassed > 0 && monthsPassed % 12 === 0;
            let message;
            if (isYearlyAnniversary) {
                const yearsPassed = monthsPassed / 12;
                const yearlyMessages = [
                    `🎉 Happy ${yearsPassed}-year anniversary to <@${anniversary.user1}> and <@${anniversary.user2}>! 🎉 ${yearsPassed} years of pure love!`,
                    `✨ It's been ${yearsPassed} amazing years for <@${anniversary.user1}> and <@${anniversary.user2}>! Happy anniversary! ✨`,
                    `💕 Congrats to <@${anniversary.user1}> and <@${anniversary.user2}> on ${yearsPassed} years together! What an incredible journey! 💕`,
                    `🥳 ${yearsPassed} years and still going strong! Happy anniversary to <@${anniversary.user1}> and <@${anniversary.user2}>! 🥳`,
                    `🌟 <@${anniversary.user1}> and <@${anniversary.user2}>, here's to ${yearsPassed} beautiful years! Happy anniversary! 🌟`,
                ];
                message = yearlyMessages[Math.floor(Math.random() * yearlyMessages.length)];
            }
            else {
                const monthlyMessages = [
                    `💕 Happy ${monthsPassed}-month anniversary to <@${anniversary.user1}> and <@${anniversary.user2}>! 💕`,
                    `🎊 Congrats on ${monthsPassed} months, <@${anniversary.user1}> and <@${anniversary.user2}>! 🎊`,
                    `✨ <@${anniversary.user1}> and <@${anniversary.user2}>, it's been ${monthsPassed} months of happiness! Keep it up! ✨`,
                    `🥳 ${monthsPassed} months together and they just keep getting better! Happy anniversary, <@${anniversary.user1}> and <@${anniversary.user2}>! 🥳`,
                    `💖 Another month down! Here's to <@${anniversary.user1}> and <@${anniversary.user2}> on their ${monthsPassed}-month anniversary! 💖`,
                    `🎉 <@${anniversary.user1}> and <@${anniversary.user2}>, celebrating ${monthsPassed} wonderful months! 🎉`,
                    `🌹 To the happy couple: it's been ${monthsPassed} months and counting! Happy anniversary, <@${anniversary.user1}> and <@${anniversary.user2}>! 🌹`,
                ];
                message = monthlyMessages[Math.floor(Math.random() * monthlyMessages.length)];
            }
            await textChannel.send(message).catch((error) => {
                console.error(`❌ | Failed to send anniversary message for ${anniversary.name1} and ${anniversary.name2}:`, error);
            });
        }
    }
    catch (error) {
        console.error("❌ | Error sending anniversary messages:", error);
    }
}
//# sourceMappingURL=anniversaryStore.js.map