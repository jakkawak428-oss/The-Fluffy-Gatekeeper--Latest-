"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.command = void 0;
exports.execute = execute;
const discord_js_1 = require("discord.js");
const promptStore_1 = require("../utils/promptStore");
exports.command = new discord_js_1.SlashCommandBuilder()
    .setName("wyr")
    .setDescription("Get a random Would You Rather prompt");
function createButtons() {
    return new discord_js_1.ActionRowBuilder().addComponents(new discord_js_1.ButtonBuilder().setCustomId("wyr_random").setLabel("Random").setStyle(discord_js_1.ButtonStyle.Secondary));
}
function attachCollector(message, originUserId) {
    const collector = message.createMessageComponentCollector({
        componentType: discord_js_1.ComponentType.Button,
        time: 15 * 60 * 1000,
    });
    collector.on("collect", async (buttonInteraction) => {
        if (buttonInteraction.user.id !== originUserId) {
            await buttonInteraction.reply({
                content: "Only the command user can use these buttons.",
                ephemeral: true,
            });
            return;
        }
        const row = createButtons();
        const content = `🟦 **Would You Rather:** ${(0, promptStore_1.getRandomWyr)()}`;
        const newMessage = await buttonInteraction.reply({ content, components: [row], fetchReply: true });
        attachCollector(newMessage, originUserId);
    });
}
async function execute(interaction) {
    const row = createButtons();
    const response = await interaction.reply({
        content: `🟦 **Would You Rather:** ${(0, promptStore_1.getRandomWyr)()}`,
        components: [row],
        fetchReply: true,
    });
    attachCollector(response, interaction.user.id);
}
//# sourceMappingURL=wyr.js.map