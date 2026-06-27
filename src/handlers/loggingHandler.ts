import { AuditLogEvent, Client, EmbedBuilder, Guild, GuildChannel, GuildMember, Message, Role, VoiceState } from "discord.js";
import { ARCHIVE_CATEGORY, ARCHIVE_CATEGORY_2, FFF_SERVER, LOG_CHANNEL } from "../config/serverConfig";

type RemovalType = "leave" | "kick" | "ban";
type ChannelChangeType = "created" | "updated" | "deleted" | "archived";

async function sendLog(client: Client, guild: Guild, embed: EmbedBuilder): Promise<void> {
	const channel = await guild.channels.fetch(LOG_CHANNEL).catch(() => null);

	if (!channel?.isTextBased()) {
		return;
	}

	await channel.send({ embeds: [embed] }).catch(() => null);
}

function baseEmbed(title: string, color: number): EmbedBuilder {
	return new EmbedBuilder()
		.setTitle(title)
		.setColor(color)
		.setTimestamp();
}

function formatContent(content?: string | null): string {
	const text = content?.trim();
	if (!text) {
		return "*(no content available)*";
	}

	return text.length > 1024 ? `${text.slice(0, 1021)}...` : text;
}

function getRoleLabel(role: Role): string {
	return `${role.name} (${role.id})`;
}

function getChannelLabel(channel: GuildChannel | { id: string; name?: string | null }): string {
	return channel.name ? `#${channel.name} (${channel.id})` : `(${channel.id})`;
}

function isArchiveCategory(channelId?: string | null): boolean {
	return Boolean(channelId && [ARCHIVE_CATEGORY, ARCHIVE_CATEGORY_2].includes(channelId));
}

async function getRemovalType(guild: Guild, member: GuildMember): Promise<{ type: RemovalType; moderatorTag?: string }> {
	try {
		const [kickLogs, banLogs] = await Promise.all([
			guild.fetchAuditLogs({ type: AuditLogEvent.MemberKick, limit: 10 }),
			guild.fetchAuditLogs({ type: AuditLogEvent.MemberBanAdd, limit: 10 })
		]);

		const now = Date.now();
		const timeWindow = 30_000;

		const recentKick = kickLogs.entries.find((entry) => {
			if (entry.target?.id !== member.id) return false;
			const timeDiff = now - entry.createdTimestamp;
			return timeDiff >= 0 && timeDiff < timeWindow;
		});

		if (recentKick) {
			const removal: { type: RemovalType; moderatorTag?: string } = { type: "kick" };
			if (recentKick.executor) {
				removal.moderatorTag = `<@${recentKick.executor.id}>`;
			}
			return removal;
		}

		const recentBan = banLogs.entries.find((entry) => {
			if (entry.target?.id !== member.id) return false;
			const timeDiff = now - entry.createdTimestamp;
			return timeDiff >= 0 && timeDiff < timeWindow;
		});

		if (recentBan) {
			const removal: { type: RemovalType; moderatorTag?: string } = { type: "ban" };
			if (recentBan.executor) {
				removal.moderatorTag = `<@${recentBan.executor.id}>`;
			}
			return removal;
		}
	} catch {
		// fall back to a normal leave if the audit log cannot be read
	}

	return { type: "leave" };
}

export async function logMemberJoin(client: Client, member: GuildMember): Promise<void> {
	if (member.guild.id !== FFF_SERVER) return;

	const embed = baseEmbed("Member Joined", 0x2ecc71)
		.setDescription(`${member} joined the server.`)
		.addFields(
			{ name: "User", value: `${member.user.tag} (${member.id})`, inline: true },
			{ name: "Account Created", value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>`, inline: true }
		);

	await sendLog(client, member.guild, embed);
}

export async function logMemberRoleUpdate(client: Client, oldMember: GuildMember, newMember: GuildMember): Promise<void> {
	if (newMember.guild.id !== FFF_SERVER) return;

	const addedRoles = newMember.roles.cache.filter((role) => !oldMember.roles.cache.has(role.id) && role.id !== newMember.guild.id);
	const removedRoles = oldMember.roles.cache.filter((role) => !newMember.roles.cache.has(role.id) && role.id !== oldMember.guild.id);

	if (!addedRoles.size && !removedRoles.size) {
		return;
	}

	const embed = baseEmbed("Member Roles Updated", 0x9b59b6)
		.setDescription(`${newMember} had their roles updated.`)
		.addFields({
			name: "Added",
			value: addedRoles.size ? Array.from(addedRoles.values()).map(getRoleLabel).join("\n") : "None"
		}, {
			name: "Removed",
			value: removedRoles.size ? Array.from(removedRoles.values()).map(getRoleLabel).join("\n") : "None"
		});

	await sendLog(client, newMember.guild, embed);
}

export async function logMemberRemove(client: Client, member: GuildMember): Promise<void> {
	if (member.guild.id !== FFF_SERVER || member.user.bot) return;

	const removal = await getRemovalType(member.guild, member);
	const titles: Record<RemovalType, string> = {
		leave: "Member Left",
		kick: "Member Kicked",
		ban: "Member Banned"
	};
	const colors: Record<RemovalType, number> = {
		leave: 0xf1c40f,
		kick: 0xe67e22,
		ban: 0xe74c3c
	};

	const embed = baseEmbed(titles[removal.type], colors[removal.type])
		.setDescription(
			removal.type === "leave"
				? `${member} left the server.`
				: `${member} was ${removal.type === "kick" ? "kicked" : "banned"} from the server${removal.moderatorTag ? ` by ${removal.moderatorTag}` : ""}.`
		)
		.addFields(
			{ name: "User", value: `${member.user.tag} (${member.id})`, inline: true },
			{ name: "Joined Server", value: member.joinedTimestamp ? `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>` : "Unknown", inline: true }
		);

	await sendLog(client, member.guild, embed);
}

export async function logVoiceStateUpdate(client: Client, oldState: VoiceState, newState: VoiceState): Promise<void> {
	if (newState.guild.id !== FFF_SERVER) return;
	if (oldState.channelId === newState.channelId) return;

	const member = newState.member ?? oldState.member;
	if (!member) return;

	if (!oldState.channelId && newState.channelId) {
		const embed = baseEmbed("Voice Joined", 0x3498db)
			.setDescription(`${member} joined <#${newState.channelId}>.`)
			.addFields({ name: "Channel", value: newState.channel?.name ?? newState.channelId, inline: true });

		await sendLog(client, newState.guild, embed);
		return;
	}

	if (oldState.channelId && !newState.channelId) {
		const embed = baseEmbed("Voice Left", 0x95a5a6)
			.setDescription(`${member} left <#${oldState.channelId}>.`)
			.addFields({ name: "Channel", value: oldState.channel?.name ?? oldState.channelId, inline: true });

		await sendLog(client, newState.guild, embed);
	}
}

export async function logMessageDelete(client: Client, message: Message): Promise<void> {
	if (!message.guild || message.guild.id !== FFF_SERVER) return;
	if (!message.author) return;

	const embed = baseEmbed("Message Deleted", 0xe74c3c)
		.setDescription(`A message from ${message.author} was deleted in <#${message.channel.id}>.`)
		.addFields(
			{ name: "Author", value: `${message.author.tag} (${message.author.id})`, inline: true },
			{ name: "Channel", value: `<#${message.channel.id}>`, inline: true },
			{ name: "Content", value: formatContent(message.content) }
		);

	await sendLog(client, message.guild, embed);
}

export async function logMessageEdit(client: Client, oldMessage: Message, newMessage: Message): Promise<void> {
	if (!newMessage.guild || newMessage.guild.id !== FFF_SERVER) return;
	if (!newMessage.author || oldMessage.content === newMessage.content) return;

	const embed = baseEmbed("Message Edited", 0xf39c12)
		.setDescription(`A message from ${newMessage.author} was edited in <#${newMessage.channel.id}>.`)
		.addFields(
			{ name: "Author", value: `${newMessage.author.tag} (${newMessage.author.id})`, inline: true },
			{ name: "Channel", value: `<#${newMessage.channel.id}>`, inline: true },
			{ name: "Before", value: formatContent(oldMessage.content) },
			{ name: "After", value: formatContent(newMessage.content) }
		);

	await sendLog(client, newMessage.guild, embed);
}

export async function logRoleCreate(client: Client, role: Role): Promise<void> {
	if (role.guild.id !== FFF_SERVER) return;

	const embed = baseEmbed("Role Created", 0x2ecc71)
		.setDescription(`A new role was created: ${getRoleLabel(role)}.`)
		.addFields(
			{ name: "Name", value: role.name, inline: true },
			{ name: "Mentionable", value: role.mentionable ? "Yes" : "No", inline: true },
			{ name: "Hoisted", value: role.hoist ? "Yes" : "No", inline: true }
		);

	await sendLog(client, role.guild, embed);
}

export async function logRoleDelete(client: Client, role: Role): Promise<void> {
	if (role.guild.id !== FFF_SERVER) return;

	const embed = baseEmbed("Role Deleted", 0xe74c3c)
		.setDescription(`A role was deleted: ${role.name} (${role.id}).`)
		.addFields({ name: "Role Name", value: role.name, inline: true });

	await sendLog(client, role.guild, embed);
}

export async function logRoleUpdate(client: Client, oldRole: Role, newRole: Role): Promise<void> {
	if (newRole.guild.id !== FFF_SERVER) return;

	const changes: Array<{ name: string; before: string; after: string }> = [];
	if (oldRole.name !== newRole.name) changes.push({ name: "Name", before: oldRole.name, after: newRole.name });
	if (oldRole.color !== newRole.color) changes.push({ name: "Color", before: `#${oldRole.color.toString(16).padStart(6, "0")}`, after: `#${newRole.color.toString(16).padStart(6, "0")}` });
	if (oldRole.mentionable !== newRole.mentionable) changes.push({ name: "Mentionable", before: oldRole.mentionable ? "Yes" : "No", after: newRole.mentionable ? "Yes" : "No" });
	if (oldRole.hoist !== newRole.hoist) changes.push({ name: "Hoisted", before: oldRole.hoist ? "Yes" : "No", after: newRole.hoist ? "Yes" : "No" });

	if (!changes.length) {
		return;
	}

	const embed = baseEmbed("Role Updated", 0xf39c12)
		.setDescription(`A role was updated: ${getRoleLabel(newRole)}.`)
		.addFields(
			...changes.flatMap((change) => [
				{ name: `${change.name} Before`, value: change.before, inline: true },
				{ name: `${change.name} After`, value: change.after, inline: true }
			])
		);

	await sendLog(client, newRole.guild, embed);
}

export async function logChannelCreate(client: Client, channel: GuildChannel): Promise<void> {
	if (channel.guild.id !== FFF_SERVER) return;

	const embed = baseEmbed("Channel Created", 0x2ecc71)
		.setDescription(`A channel was created: ${getChannelLabel(channel)}.`)
		.addFields({ name: "Type", value: channel.type.toString(), inline: true });

	await sendLog(client, channel.guild, embed);
}

export async function logChannelDelete(client: Client, channel: GuildChannel): Promise<void> {
	if (channel.guild.id !== FFF_SERVER) return;

	const embed = baseEmbed("Channel Deleted", 0xe74c3c)
		.setDescription(`A channel was deleted: ${getChannelLabel(channel)}.`)
		.addFields({ name: "Type", value: channel.type.toString(), inline: true });

	await sendLog(client, channel.guild, embed);
}

export async function logChannelUpdate(client: Client, oldChannel: GuildChannel, newChannel: GuildChannel): Promise<void> {
	if (newChannel.guild.id !== FFF_SERVER) return;

	const changes: Array<{ name: string; before: string; after: string }> = [];
	const oldName = oldChannel.name;
	const newName = newChannel.name;
	if (oldName !== newName) changes.push({ name: "Name", before: oldName, after: newName });
	if (oldChannel.parentId !== newChannel.parentId) changes.push({ name: "Category", before: oldChannel.parentId ?? "None", after: newChannel.parentId ?? "None" });
	if (oldChannel.position !== newChannel.position) changes.push({ name: "Position", before: String(oldChannel.position), after: String(newChannel.position) });
	if (oldChannel.type !== newChannel.type) changes.push({ name: "Type", before: oldChannel.type.toString(), after: newChannel.type.toString() });

	if (!changes.length) {
		return;
	}

	const wasArchived = isArchiveCategory(newChannel.parentId) && !isArchiveCategory(oldChannel.parentId);
	const title: ChannelChangeType = wasArchived ? "archived" : "updated";
	const embedTitle = wasArchived ? "Channel Archived" : "Channel Updated";
	const color = wasArchived ? 0x95a5a6 : 0xf39c12;

	const embed = baseEmbed(embedTitle, color)
		.setDescription(`${getChannelLabel(newChannel)} was ${title}.`)
		.addFields(
			...changes.flatMap((change) => [
				{ name: `${change.name} Before`, value: change.before || "None", inline: true },
				{ name: `${change.name} After`, value: change.after || "None", inline: true }
			])
		);

	await sendLog(client, newChannel.guild, embed);
}

export async function logGuildUpdate(client: Client, oldGuild: Guild, newGuild: Guild): Promise<void> {
	if (newGuild.id !== FFF_SERVER) return;

	const changes: Array<{ name: string; before: string; after: string }> = [];
	if (oldGuild.name !== newGuild.name) changes.push({ name: "Name", before: oldGuild.name, after: newGuild.name });
	if (oldGuild.description !== newGuild.description) changes.push({ name: "Description", before: oldGuild.description ?? "None", after: newGuild.description ?? "None" });
	if (oldGuild.preferredLocale !== newGuild.preferredLocale) changes.push({ name: "Locale", before: oldGuild.preferredLocale, after: newGuild.preferredLocale });
	if (oldGuild.banner !== newGuild.banner) changes.push({ name: "Banner", before: oldGuild.banner ?? "None", after: newGuild.banner ?? "None" });
	if (oldGuild.icon !== newGuild.icon) changes.push({ name: "Icon", before: oldGuild.icon ?? "None", after: newGuild.icon ?? "None" });

	if (!changes.length) {
		return;
	}

	const embed = baseEmbed("Server Updated", 0x3498db)
		.setDescription("The server settings were updated.")
		.addFields(
			...changes.flatMap((change) => [
				{ name: `${change.name} Before`, value: formatContent(change.before), inline: true },
				{ name: `${change.name} After`, value: formatContent(change.after), inline: true }
			])
		);

	await sendLog(client, newGuild, embed);
}

export async function logVerification(client: Client, guild: Guild, user: { id: string; tag: string }, moderatorId: string): Promise<void> {
	if (guild.id !== FFF_SERVER) return;

	const embed = baseEmbed("Member Verified", 0x2ecc71)
		.setDescription(`${user.tag} was verified by <@${moderatorId}>.`)
		.addFields(
			{ name: "User", value: `${user.tag} (${user.id})`, inline: true },
			{ name: "Moderator", value: `<@${moderatorId}>`, inline: true }
		);

	await sendLog(client, guild, embed);
}