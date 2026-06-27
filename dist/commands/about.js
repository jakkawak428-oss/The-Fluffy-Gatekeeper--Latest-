"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.command = void 0;
exports.execute = execute;
const discord_js_1 = require("discord.js");
const serverConfig_1 = require("../config/serverConfig");
exports.command = new discord_js_1.SlashCommandBuilder()
    .setName("about")
    .setDescription("Information about the bot and its purpose");
async function execute(interaction) {
    const embed = new discord_js_1.EmbedBuilder()
        .setColor(0x00ff00)
        .setTitle("🤖 About The Fluffy Gatekeeper")
        .setDescription("A small utility & entertainment bot for FFF, developed by @jakkawak428.")
        .addFields({ name: "Purpose", value: "Leveling, entertainment, and community engagement." }, { name: "Server", value: "This bot runs exclusively in the FFF server where friends gather to chat and have fun." }, { name: "Usage", value: "Use /help for a list of commands! Please, give @jakkawak428 any feedback on the bot!" }, { name: "Web", value: "If you would like to visit our website, please feel free to check it out at [Fun Fan Fanatics.com](https://funfanfanatics.com)!" })
        .setFooter({ text: `Version ${serverConfig_1.version}` });
    await interaction.reply({ embeds: [embed] });
}
//# sourceMappingURL=about.js.map