"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.command = void 0;
exports.execute = execute;
const discord_js_1 = require("discord.js");
exports.command = new discord_js_1.SlashCommandBuilder()
    .setName('rng')
    .setDescription('Generate a random number')
    .addIntegerOption(option => option
    .setName('min')
    .setDescription('Minimum value (default: 0)')
    .setRequired(false))
    .addIntegerOption(option => option
    .setName('max')
    .setDescription('Maximum value (default: 100)')
    .setRequired(false));
async function execute(interaction) {
    const min = interaction.options.getInteger('min') ?? 0;
    const max = interaction.options.getInteger('max') ?? 100;
    if (min > max) {
        return interaction.reply({
            content: '❌ Minimum value must be less than or equal to maximum value.',
            ephemeral: true,
        });
    }
    const randomNumber = Math.floor(Math.random() * (max - min + 1)) + min;
    return interaction.reply({
        content: `🎲 Random number between ${min} and ${max}: **${randomNumber}**`,
    });
}
//# sourceMappingURL=rng.js.map