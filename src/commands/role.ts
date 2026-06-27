// add or remove roles from a member

import { SlashCommandBuilder, PermissionFlagsBits, ChatInputCommandInteraction } from "discord.js";
import { MODERATOR_ROLE } from "../config/serverConfig";

export const command = new SlashCommandBuilder()
    .setName("role")
    .setDescription("Add or remove a role from a member")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .addSubcommand(subcommand =>
        subcommand
            .setName("add")
            .setDescription("Add a role to a user")
            .addRoleOption(option =>
                option
                    .setName("role")
                    .setDescription("The role to add")
                    .setRequired(true)
            )
            .addUserOption(option =>
                option
                    .setName("user")
                    .setDescription("The user to give the role to")
                    .setRequired(true)
            )
    )
    .addSubcommand(subcommand =>
        subcommand
            .setName("remove")
            .setDescription("Remove a role from a user")
            .addRoleOption(option =>
                option
                    .setName("role")
                    .setDescription("The role to remove")
                    .setRequired(true)
            )
            .addUserOption(option =>
                option
                    .setName("user")
                    .setDescription("The user to remove the role from")
                    .setRequired(true)
            )
    );

export async function execute(interaction: ChatInputCommandInteraction) {
    if (!interaction.guild) {
        await interaction.reply("This command can only be used in a guild.");
        return;
    }

    const member = await interaction.guild.members.fetch(interaction.user.id);
    if (!member.roles.cache.has(MODERATOR_ROLE)) {
        await interaction.reply("You can't use that command!");
        return;
    }

    const action = interaction.options.getSubcommand();
    const role = interaction.options.getRole("role", true);
    const user = interaction.options.getUser("user", true);

    try {
        const targetMember = await interaction.guild.members.fetch(user.id);

        if (action === "add") {
            if (targetMember.roles.cache.has(role.id)) {
                await interaction.reply(`ℹ️ ${user} already has the ${role} role.`);
                return;
            }

            await targetMember.roles.add(role.id);
            await interaction.reply(`✅ Added the ${role} role to ${user}.`);
            return;
        }

        if (!targetMember.roles.cache.has(role.id)) {
            await interaction.reply(`ℹ️ ${user} does not have the ${role} role.`);
            return;
        }

        await targetMember.roles.remove(role.id);
        await interaction.reply(`✅ Removed the ${role} role from ${user}.`);
    } catch (error) {
        console.error("Error in role command:", error);
        await interaction.reply("❌ An error occurred while trying to update this user's roles.");
    }

}