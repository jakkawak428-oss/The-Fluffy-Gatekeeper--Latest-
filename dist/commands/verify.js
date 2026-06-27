"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.command = void 0;
exports.execute = execute;
const discord_js_1 = require("discord.js");
const serverConfig_1 = require("../config/serverConfig");
const VERIFY_MODAL_ID = "verify_application_modal";
const VERIFY_BUTTON_PREFIX = "verify_application";
function isUsersApplicationMessage(userId, title, description) {
    if (title !== "New Verification Application") {
        return false;
    }
    return Boolean(description?.includes(`(\`${userId}\`)`));
}
async function getLatestApplicationAcceptedState(interaction) {
    const pendingChannel = await interaction.guild?.channels.fetch(serverConfig_1.PENDING_APPLICATIONS);
    if (!pendingChannel?.isTextBased()) {
        return null;
    }
    let before;
    for (let page = 0; page < 5; page++) {
        const messages = before
            ? await pendingChannel.messages.fetch({ limit: 100, before })
            : await pendingChannel.messages.fetch({ limit: 100 });
        if (!messages.size) {
            return null;
        }
        for (const message of messages.values()) {
            if (message.author.id !== interaction.client.user?.id) {
                continue;
            }
            const applicationEmbed = message.embeds[0];
            if (!applicationEmbed) {
                continue;
            }
            if (!isUsersApplicationMessage(interaction.user.id, applicationEmbed.title, applicationEmbed.description)) {
                continue;
            }
            return message.content.startsWith("Application Accepted");
        }
        before = messages.last()?.id;
        if (!before) {
            break;
        }
    }
    return null;
}
// shortened labels to accomodate for Discord's character limit. (45 i believe..)
const APPLICATION_FIELDS = [
    { id: "application_q1", label: "Restate at least two of the rules.", style: discord_js_1.TextInputStyle.Short },
    { id: "application_q2", label: "Will you respect others?", style: discord_js_1.TextInputStyle.Short },
    { id: "application_q3", label: "How did you find FFF?", style: discord_js_1.TextInputStyle.Paragraph },
    { id: "application_q4", label: "Do you agree to follow all of our rules?", style: discord_js_1.TextInputStyle.Paragraph },
    { id: "application_q5", label: "What are your intentions?", style: discord_js_1.TextInputStyle.Paragraph }
];
exports.command = new discord_js_1.SlashCommandBuilder()
    .setName("verify")
    .setDescription("Submit a verification application");
async function execute(interaction) {
    if (!interaction.inCachedGuild()) {
        await interaction.reply({ content: "This command can only be used in a server.", ephemeral: true });
        return;
    }
    const member = await interaction.guild.members.fetch(interaction.user.id).catch(() => null);
    if (member?.roles.cache.has(serverConfig_1.VERIFIED_ROLE)) {
        await interaction.reply({ content: "You are already verified!", ephemeral: true });
        return;
    }
    const latestApplicationAccepted = await getLatestApplicationAcceptedState(interaction);
    if (latestApplicationAccepted === false) {
        await interaction.reply({
            content: "You cannot start another application until your most recent one has been reviewed!",
            ephemeral: true
        });
        return;
    }
    const modal = new discord_js_1.ModalBuilder()
        .setCustomId(VERIFY_MODAL_ID)
        .setTitle("Verification Application");
    const rows = APPLICATION_FIELDS.map((field) => {
        const input = new discord_js_1.TextInputBuilder()
            .setCustomId(field.id)
            .setLabel(field.label)
            .setStyle(field.style)
            .setRequired(true)
            .setMaxLength(1024);
        return new discord_js_1.ActionRowBuilder().addComponents(input);
    });
    modal.addComponents(...rows);
    await interaction.showModal(modal);
    const modalSubmit = await interaction.awaitModalSubmit({
        filter: (submitted) => submitted.customId === VERIFY_MODAL_ID && submitted.user.id === interaction.user.id,
        time: 300_000
    }).catch(() => null);
    if (!modalSubmit) {
        await interaction.followUp({
            content: "Verification form timed out. Run `/verify` again when you're ready.",
            ephemeral: true
        });
        return;
    }
    const answers = APPLICATION_FIELDS.map((field) => ({
        label: field.label,
        value: modalSubmit.fields.getTextInputValue(field.id)
    }));
    const pendingChannel = await interaction.guild.channels.fetch(serverConfig_1.PENDING_APPLICATIONS);
    if (!pendingChannel?.isTextBased()) {
        await modalSubmit.reply({
            content: "Could not find the pending applications channel. Please contact a moderator.",
            ephemeral: true
        });
        return;
    }
    const summaryEmbed = new discord_js_1.EmbedBuilder()
        .setColor(0x2f3136)
        .setTitle("New Verification Application")
        .setDescription(`Applicant: <@${interaction.user.id}> (\`${interaction.user.id}\`)`)
        .addFields(answers.map((answer) => ({
        name: answer.label,
        value: answer.value.length > 1024 ? `${answer.value.slice(0, 1021)}...` : answer.value
    })))
        .setTimestamp();
    const acceptButton = new discord_js_1.ButtonBuilder()
        .setCustomId(`${VERIFY_BUTTON_PREFIX}:accept:${interaction.user.id}`)
        .setLabel("Accept")
        .setStyle(discord_js_1.ButtonStyle.Success);
    const rejectButton = new discord_js_1.ButtonBuilder()
        .setCustomId(`${VERIFY_BUTTON_PREFIX}:reject:${interaction.user.id}`)
        .setLabel("Reject")
        .setStyle(discord_js_1.ButtonStyle.Danger);
    const actionRow = new discord_js_1.ActionRowBuilder().addComponents(acceptButton, rejectButton);
    await pendingChannel.send({
        content: "<@&1353092380575924255> A new verification application has been submitted. Please review and take action.",
        embeds: [summaryEmbed],
        components: [actionRow]
    });
    await modalSubmit.reply({
        content: "Your application was submitted and is now pending moderator review.",
        ephemeral: true
    });
}
//# sourceMappingURL=verify.js.map