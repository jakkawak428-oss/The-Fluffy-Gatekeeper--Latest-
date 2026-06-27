"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.command = void 0;
exports.execute = execute;
const discord_js_1 = require("discord.js");
const levelHandler_1 = require("../handlers/levelHandler");
exports.command = new discord_js_1.SlashCommandBuilder()
    .setName("level")
    .setDescription("Show your current level and XP");
async function execute(interaction) {
    const data = (0, levelHandler_1.getUserLevel)(interaction.user.id);
    const xpToNext = 100 * data.level * data.level - data.xp; // same formula as handler
    const embed = new discord_js_1.EmbedBuilder()
        .setColor(0xFFD700)
        .setTitle(`${interaction.user.username}'s Level`)
        .addFields({ name: "Level", value: data.level.toString(), inline: true }, { name: "XP", value: `${data.xp} / ${100 * data.level * data.level}`, inline: true }, { name: "To next level", value: xpToNext.toString(), inline: true });
    await interaction.reply({ embeds: [embed] });
}
//# sourceMappingURL=level.js.map