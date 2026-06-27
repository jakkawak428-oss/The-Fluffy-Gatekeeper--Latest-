"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.command = void 0;
exports.execute = execute;
const discord_js_1 = require("discord.js");
const levelHandler_1 = require("../handlers/levelHandler");
exports.command = new discord_js_1.SlashCommandBuilder()
    .setName("rank")
    .setDescription("Show your or another user's level and rank")
    .addUserOption(option => option.setName("user")
    .setDescription("The user to check (optional)")
    .setRequired(false));
async function execute(interaction) {
    const user = interaction.options.getUser("user") || interaction.user;
    const data = (0, levelHandler_1.getUserLevel)(user.id);
    const leaderboard = (0, levelHandler_1.getLeaderboard)(1000); // get all for ranking
    const rank = leaderboard.findIndex(entry => entry.id === user.id) + 1;
    await interaction.reply({
        content: `🏅 **${user.username}**\nLevel: **${data.level}**\nXP: **${data.xp}**\nRank: **#${rank > 0 ? rank : 'Unranked'}**`,
        allowedMentions: { users: [] }
    });
}
//# sourceMappingURL=rank.js.map