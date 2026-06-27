"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.command = void 0;
exports.execute = execute;
const discord_js_1 = require("discord.js");
const promptStore_1 = require("../utils/promptStore");
exports.command = new discord_js_1.SlashCommandBuilder()
    .setName("suggest")
    .setDescription("Suggest a new prompt for Truth, Dare, Would You Rather, or Paranoia")
    .addStringOption(option => option
    .setName("prompt")
    .setDescription("The prompt text to suggest")
    .setRequired(true))
    .addStringOption(option => option
    .setName("category")
    .setDescription("The category for this prompt")
    .setRequired(true)
    .addChoices({ name: "Truth", value: "truth" }, { name: "Dare", value: "dare" }, { name: "Would You Rather", value: "wyr" }, { name: "Paranoia", value: "paranoia" }));
async function execute(interaction) {
    const prompt = interaction.options.getString("prompt", true);
    const category = interaction.options.getString("category", true);
    try {
        (0, promptStore_1.addPrompt)(category, prompt);
        const categoryNames = {
            truth: "Truth",
            dare: "Dare",
            wyr: "Would You Rather",
            paranoia: "Paranoia"
        };
        await interaction.reply({
            content: `✅ Thank you for your suggestion! Your **${categoryNames[category]}** prompt has been added:\n\n*"${prompt}"*`,
            ephemeral: false,
        });
    }
    catch (error) {
        console.error("Error adding prompt:", error);
        await interaction.reply({
            content: "❌ Sorry, there was an error adding your prompt. Please try again later.",
            ephemeral: true,
        });
    }
}
//# sourceMappingURL=suggest.js.map