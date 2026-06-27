"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.command = void 0;
exports.execute = execute;
const discord_js_1 = require("discord.js");
const promptStore_1 = require("../utils/promptStore");
const promptStore_2 = require("../utils/promptStore");
exports.command = new discord_js_1.SlashCommandBuilder()
    .setName("tod")
    .setDescription("Get a random Truth or Dare prompt");
function createButtons() {
    return new discord_js_1.ActionRowBuilder().addComponents(new discord_js_1.ButtonBuilder().setCustomId("tod_truth").setLabel("Truth").setStyle(discord_js_1.ButtonStyle.Primary), new discord_js_1.ButtonBuilder().setCustomId("tod_dare").setLabel("Dare").setStyle(discord_js_1.ButtonStyle.Danger), new discord_js_1.ButtonBuilder().setCustomId("tod_random").setLabel("Random").setStyle(discord_js_1.ButtonStyle.Secondary));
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
        let content = "";
        if (buttonInteraction.customId === "tod_truth") {
            content = `🟣 **Truth:** ${(0, promptStore_2.getRandomTruth)()}`;
        }
        else if (buttonInteraction.customId === "tod_dare") {
            content = `🔴 **Dare:** ${(0, promptStore_2.getRandomDare)()}`;
        }
        else {
            const rolled = (0, promptStore_1.getRandomTod)();
            content = `🎲 **${rolled.kind}:** ${rolled.prompt}`;
        }
        const newMessage = await buttonInteraction.reply({ content, components: [row], fetchReply: true });
        attachCollector(newMessage, originUserId);
    });
}
async function execute(interaction) {
    const row = createButtons();
    const selected = (0, promptStore_1.getRandomTod)();
    const response = await interaction.reply({
        content: `🎲 **${selected.kind}:** ${selected.prompt}`,
        components: [row],
        fetchReply: true,
    });
    attachCollector(response, interaction.user.id);
}
//# sourceMappingURL=tod.js.map