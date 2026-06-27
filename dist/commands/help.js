"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.command = void 0;
exports.execute = execute;
const discord_js_1 = require("discord.js");
const fs_1 = __importDefault(require("fs"));
exports.command = new discord_js_1.SlashCommandBuilder()
    .setName("help")
    .setDescription("Shows the available commands");
// rather than hardcoding every command, reads the command files and generates the list dynamically.
async function getCommandList() {
    const commandList = [];
    fs_1.default.readdirSync("./src/commands").forEach(file => {
        if (file.endsWith(".ts")) {
            const command = require(`./${file}`).command;
            commandList.push(`/${command.name} - ${command.description}`);
        }
    });
    return commandList;
}
async function execute(interaction) {
    const embed = new discord_js_1.EmbedBuilder()
        .setColor(0x0099ff)
        .setTitle("📚 Help - Available Commands")
        .addFields({ name: "Commands", value: await getCommandList().then(commands => commands.join("\n")) || "No commands found." })
        .setFooter({ text: "Want more stuff added? DM @jakkawak428 for suggestions!" });
    await interaction.reply({ embeds: [embed] });
}
//# sourceMappingURL=help.js.map