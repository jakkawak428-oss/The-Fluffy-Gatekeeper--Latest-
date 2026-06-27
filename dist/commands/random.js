"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.command = void 0;
exports.execute = execute;
const discord_js_1 = require("discord.js");
const promptStore_1 = require("../utils/promptStore");
exports.command = new discord_js_1.SlashCommandBuilder()
    .setName("random")
    .setDescription("Get a random prompt from any prompt category");
async function execute(interaction) {
    const selected = (0, promptStore_1.getRandomPrompt)();
    await interaction.reply(`🎯 **${selected.category}:** ${selected.prompt}`);
}
//# sourceMappingURL=random.js.map