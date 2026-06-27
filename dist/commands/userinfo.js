"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.command = void 0;
exports.execute = execute;
const discord_js_1 = require("discord.js");
exports.command = new discord_js_1.SlashCommandBuilder()
    .setName("userinfo")
    .setDescription("Displays information about a user")
    .addUserOption(option => option
    .setName("user")
    .setDescription("The user to get info about")
    .setRequired(false));
async function execute(interaction) {
    const user = interaction.options.getUser("user") || interaction.user;
    const member = await interaction.guild?.members.fetch(user.id);
    const embed = new discord_js_1.EmbedBuilder()
        .setColor(0x0099ff)
        .setThumbnail(user.displayAvatarURL())
        .setTitle(`User Info - ${user.username}`)
        .addFields({ name: "Username", value: user.username, inline: true }, { name: "User ID", value: user.id, inline: true }, { name: "Account Created", value: `<t:${Math.floor(user.createdTimestamp / 1000)}:R>`, inline: true }, { name: "Bot", value: user.bot ? "Yes" : "No", inline: true });
    if (member) {
        embed.addFields({ name: "Joined Server", value: `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>`, inline: true }, { name: "Roles", value: member.roles.cache.size > 1 ? `${member.roles.cache.size - 1} roles` : "No roles", inline: true });
    }
    await interaction.reply({ embeds: [embed] });
}
//# sourceMappingURL=userinfo.js.map