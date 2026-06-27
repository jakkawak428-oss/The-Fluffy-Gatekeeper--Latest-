"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.command = void 0;
exports.execute = execute;
const discord_js_1 = require("discord.js");
const levelHandler_1 = require("../handlers/levelHandler");
exports.command = new discord_js_1.SlashCommandBuilder()
    .setName("leaderboard")
    .setDescription("Show top users by level")
    .addIntegerOption(option => option.setName("count")
    .setDescription("Number of users to display (default: 10)")
    .setMinValue(1)
    .setMaxValue(100)
    .setRequired(false));
async function execute(interaction) {
    const count = interaction.options.getInteger("count") ?? 10;
    const top = (0, levelHandler_1.getLeaderboard)(count);
    if (top.length === 0) {
        return interaction.reply("No data available.");
    }
    const description = top
        .map((rec, idx) => `${idx + 1}. <@${rec.id}> - level ${rec.level} (${rec.xp} XP)`)
        .join("\n");
    const embed = new discord_js_1.EmbedBuilder()
        .setTitle("🏆 Levels Leaderboard")
        .setDescription(description)
        .setColor(0x00FF00);
    await interaction.reply({ embeds: [embed] });
}
//# sourceMappingURL=leaderboard.js.map