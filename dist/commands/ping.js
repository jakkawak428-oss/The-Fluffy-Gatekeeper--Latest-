"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.command = void 0;
exports.execute = execute;
const discord_js_1 = require("discord.js");
exports.command = new discord_js_1.SlashCommandBuilder()
    .setName("ping")
    .setDescription("Responds with the bot's ping");
async function execute(interaction) {
    const latency = interaction.client.ws.ping;
    await interaction.reply(`🏓 Pong! Latency: ${latency}ms`);
}
//# sourceMappingURL=ping.js.map