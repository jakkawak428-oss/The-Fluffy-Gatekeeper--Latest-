"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.command = void 0;
exports.execute = execute;
const discord_js_1 = require("discord.js");
const serverConfig_1 = require("../config/serverConfig");
exports.command = new discord_js_1.SlashCommandBuilder()
    .setName("info")
    .setDescription("Developer information about the bot.");
async function execute(interaction) {
    const embed = new discord_js_1.EmbedBuilder()
        .setColor(0x00ff00)
        .setTitle("🤖 Bot Information")
        .setDescription("Basic utility and info bot, specifically made for the FFF server.")
        .addFields({ name: "Developer", value: "@jakkawak428" }, { name: "Current Version:", value: `${serverConfig_1.version}` }, { name: "Host Info:", value: "Running on Windows 10, version 1903." })
        .setFooter({ text: `Written in TypeScript. Runtime: Node.js ${process.version}. ts-node-dev version 10.9.2, typescript version 5.9.3.` });
    await interaction.reply({ embeds: [embed] });
}
//# sourceMappingURL=info.js.map