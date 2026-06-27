"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.client = void 0;
const discord_js_1 = require("discord.js");
const Discord = __importStar(require("discord.js"));
const dotenv_1 = require("dotenv");
const commandHandler_1 = require("./handlers/commandHandler");
const levelHandler = __importStar(require("./handlers/levelHandler"));
const welcomeStore_1 = require("./utils/welcomeStore");
const leaveStore_1 = require("./utils/leaveStore");
const pingStore_1 = require("./utils/pingStore");
const birthdayStore_1 = require("./utils/birthdayStore");
const serverConfig_1 = require("./config/serverConfig");
const serverConfig_2 = require("./config/serverConfig");
(0, dotenv_1.config)({ quiet: true });
const djs = Discord;
const Events = djs.Events ?? {
    ClientReady: "ready",
    InteractionCreate: "interactionCreate",
    MessageCreate: "messageCreate",
    VoiceStateUpdate: "voiceStateUpdate",
    GuildMemberAdd: "guildMemberAdd",
    GuildMemberRemove: "guildMemberRemove",
    Error: "error",
    Warn: "warn",
    ShardError: "shardError",
    ShardDisconnect: "shardDisconnect",
    ShardReconnecting: "shardReconnecting"
};
const intentFlags = djs.GatewayIntentBits ?? djs.Intents?.FLAGS;
if (!intentFlags) {
    throw new Error("Discord intent flags are unavailable. Check your discord.js installation.");
}
const getIntent = (camelCase, upperCase) => intentFlags[camelCase] ?? intentFlags[upperCase];
const ManageRolesFlag = djs.PermissionFlagsBits?.ManageRoles ?? djs.Permissions?.FLAGS?.MANAGE_ROLES;
const AuditEvents = djs.AuditLogEvent ?? {
    MemberKick: "MEMBER_KICK",
    MemberBanAdd: "MEMBER_BAN_ADD"
};
const WatchingType = djs.ActivityType?.Watching ?? "WATCHING";
exports.client = new discord_js_1.Client({
    intents: [
        getIntent("GuildMembers", "GUILD_MEMBERS"),
        getIntent("Guilds", "GUILDS"),
        getIntent("GuildMessages", "GUILD_MESSAGES"),
        getIntent("MessageContent", "GUILD_MESSAGE_CONTENT"),
        getIntent("GuildVoiceStates", "GUILD_VOICE_STATES")
    ]
});
const VERIFY_BUTTON_PREFIX = "verify_application";
// Store commands
let commands = new discord_js_1.Collection();
function createDisabledVerificationRow(applicantId) {
    if (djs.ActionRowBuilder && djs.ButtonBuilder && djs.ButtonStyle) {
        return new djs.ActionRowBuilder().addComponents(new djs.ButtonBuilder()
            .setCustomId(`${VERIFY_BUTTON_PREFIX}:accept:${applicantId}:done`)
            .setLabel("Accept")
            .setStyle(djs.ButtonStyle.Success)
            .setDisabled(true), new djs.ButtonBuilder()
            .setCustomId(`${VERIFY_BUTTON_PREFIX}:reject:${applicantId}:done`)
            .setLabel("Reject")
            .setStyle(djs.ButtonStyle.Danger)
            .setDisabled(true));
    }
    if (djs.MessageActionRow && djs.MessageButton) {
        return new djs.MessageActionRow().addComponents(new djs.MessageButton()
            .setCustomId(`${VERIFY_BUTTON_PREFIX}:accept:${applicantId}:done`)
            .setLabel("Accept")
            .setStyle("SUCCESS")
            .setDisabled(true), new djs.MessageButton()
            .setCustomId(`${VERIFY_BUTTON_PREFIX}:reject:${applicantId}:done`)
            .setLabel("Reject")
            .setStyle("DANGER")
            .setDisabled(true));
    }
    return null;
}
exports.client.once(Events.ClientReady, async () => {
    console.log("Initial startup successful. Registering commands.");
    // Load and register commands
    commands = await (0, commandHandler_1.loadCommands)(exports.client);
    await (0, commandHandler_1.registerCommands)(exports.client, commands);
    // Set custom status
    exports.client.user?.setPresence({
        activities: [{ name: "Watching over FFF", type: WatchingType }],
        status: "online"
    });
    // Schedule birthday message checker to run daily at midnight
    function scheduleBirthdayCheck() {
        const now = new Date();
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(0, 0, 0, 0);
        const timeUntilMidnight = tomorrow.getTime() - now.getTime();
        setTimeout(() => {
            (0, birthdayStore_1.sendBirthdayMessages)(exports.client);
            // After first check, run every 24 hours
            setInterval(() => {
                (0, birthdayStore_1.sendBirthdayMessages)(exports.client);
            }, 24 * 60 * 60 * 1000);
        }, timeUntilMidnight);
    }
    scheduleBirthdayCheck();
    console.log("Birthday checker scheduled");
    console.log(`Fluffy Gatekeeper is running! (Version ${serverConfig_2.version})`);
});
exports.client.on(Events.InteractionCreate, async (interaction) => {
    if (interaction.isButton() && interaction.customId.startsWith(`${VERIFY_BUTTON_PREFIX}:`)) {
        if (!interaction.inCachedGuild()) {
            await interaction.reply({ content: "This action can only be used in a server.", ephemeral: true });
            return;
        }
        if (interaction.channelId !== serverConfig_1.PENDING_APPLICATIONS) {
            await interaction.reply({ content: "This button can only be used in the pending applications channel.", ephemeral: true });
            return;
        }
        const moderator = interaction.member;
        if (ManageRolesFlag && !moderator.permissions.has(ManageRolesFlag)) {
            await interaction.reply({ content: "Only moderators can process verification applications.", ephemeral: true });
            return;
        }
        const [, decision, applicantId] = interaction.customId.split(":");
        if (!decision || !applicantId) {
            await interaction.reply({ content: "This application button is invalid.", ephemeral: true });
            return;
        }
        let applicantMember = null;
        try {
            applicantMember = await interaction.guild.members.fetch(applicantId);
        }
        catch {
            applicantMember = null;
        }
        if (decision === "accept" && applicantMember) {
            if (!applicantMember.roles.cache.has(serverConfig_1.VERIFIED_ROLE)) {
                await applicantMember.roles.add(serverConfig_1.VERIFIED_ROLE);
            }
        }
        const resultText = decision === "accept" ? "Accepted" : "Rejected";
        const dmMessage = decision === "accept"
            ? "Your verification request was approved! Thank you for joining FFF, and have fun!"
            : "Sorry, your verification request was denied. Contact a moderator if you have questions.";
        if (applicantMember) {
            await applicantMember.send(dmMessage).catch(() => null);
        }
        const disabledRow = createDisabledVerificationRow(applicantId);
        await interaction.update({
            content: `Application ${resultText} by <@${interaction.user.id}> for <@${applicantId}>.`,
            components: disabledRow ? [disabledRow] : []
        });
        return;
    }
    if (!interaction.isChatInputCommand())
        return;
    // Only allow command execution from FFF_SERVER
    if (interaction.guildId !== serverConfig_1.FFF_SERVER) {
        await interaction.reply({ content: "You can't use commands outside of FFF!", ephemeral: true });
        return;
    }
    // Prevent users with the restricted role from executing commands
    if (interaction.member && 'roles' in interaction.member) {
        const hasRole = interaction.member.roles.cache?.has(serverConfig_1.SJCSD_ROLE) || (Array.isArray(interaction.member.roles) && interaction.member.roles.includes(serverConfig_1.SJCSD_ROLE));
        if (hasRole && interaction.commandName !== "verify") {
            await interaction.reply({ content: "You can't use commands as an unverified member! Use /verify to apply for verification and we'll take care of you shortly!", ephemeral: true });
            return;
        }
    }
    const command = commands.get(interaction.commandName);
    if (!command) {
        console.error(`No command matching ${interaction.commandName} was found.`);
        return;
    }
    try {
        await command.execute(interaction);
    }
    catch (error) {
        console.error(`Error executing command ${interaction.commandName}:`, error);
        await interaction.reply({ content: "There was an error while executing this command!", ephemeral: true });
    }
});
// leveling hooks and ping responses
exports.client.on(Events.MessageCreate, async (message) => {
    if (message.author.bot)
        return;
    if (!message.guild)
        return;
    if (message.guild.id !== serverConfig_1.FFF_SERVER)
        return;
    if (message.channel.id === serverConfig_1.WELCOME_CHANNEL)
        return;
    if (message.channel.id === serverConfig_1.PENDING_APPLICATIONS)
        return;
    // Check if the bot was mentioned
    if (message.mentions.has(exports.client.user?.id || "")) {
        if (message.author.id === serverConfig_1.ALEX_USER_ID) {
            const messages = [
                `Shut up, Alex.`,
                `What do you want, Alex?`,
                `Go back to reading yuri.`,
                `Go clean your room, Alex.`,
                `No, Alex, I don't have yuri stories for you.`
            ];
            const integer = Math.random();
            if (integer > 0.5) {
                const msg = messages[Math.floor(Math.random() * messages.length)];
                await message.reply(msg);
                return;
            }
            if (integer < 0.5) {
                await message.reply((0, pingStore_1.getRandomPingMessage)()).catch(() => null);
                return;
            }
        }
        if (message.author.id === serverConfig_1.KARLY_USER_ID) {
            const messages = [
                `Shut up, Karly.`,
                `Shut up, Daph.`,
                `What do you want, Karly?`,
                `What do you want, Daph?`,
                `Go back to simping about Jacob..`,
                `<@${serverConfig_1.PAINT_USER_ID}> Your girlfriend's annoying me.`,
                `Shut up, local horny grandma.`
            ];
            const integer = Math.random();
            if (integer > 0.5) {
                const msg = messages[Math.floor(Math.random() * messages.length)];
                await message.reply(msg);
                return;
            }
            if (integer < 0.5) {
                await message.reply((0, pingStore_1.getRandomPingMessage)()).catch(() => null);
                return;
            }
        }
        if (message.author.id === serverConfig_1.PAINT_USER_ID) {
            const messages = [
                `Shut up, paint.`,
                `Don't you have a girlfriend you should be gooning to?`,
                `Name five planes.`,
                `Name five guns.`,
                `Name five dinosaurs.`,
                `Why is this autistic twink bothering me?`,
                `<@${serverConfig_1.KARLY_USER_ID}> Your boyfriend's annoying me.`
            ];
            const integer = Math.random();
            if (integer > 0.5) {
                const msg = messages[Math.floor(Math.random() * messages.length)];
                await message.reply(msg);
                return;
            }
            if (integer < 0.5) {
                await message.reply((0, pingStore_1.getRandomPingMessage)()).catch(() => null);
                return;
            }
        }
        if (message.author.id === serverConfig_1.LUCA_USER_ID) {
            const messages = [
                `If it isn't paint eater the horny one.`,
                `Go goon to Jack.`,
                `Why are you of all people pinging me?`,
                `Leave me alone. Go play Adopt Me.`,
                `Shouldn't you be on Adopt Me?`,
            ];
            const integer = Math.random();
            if (integer > 0.5) {
                const msg = messages[Math.floor(Math.random() * messages.length)];
                await message.reply(msg);
                return;
            }
            if (integer < 0.5) {
                await message.reply((0, pingStore_1.getRandomPingMessage)()).catch(() => null);
                return;
            }
        }
        if (message.author.id === serverConfig_1.WAARD_USER_ID) {
            const messages = [
                `Shut up, Waard.`,
                `Don't you have buildings you should be exploding?`,
                `Go buy Jack more Monsters.`,
                `What do you want, money boy?`,
            ];
            const integer = Math.random();
            if (integer > 0.5) {
                const msg = messages[Math.floor(Math.random() * messages.length)];
                await message.reply(msg);
                return;
            }
            if (integer < 0.5) {
                await message.reply((0, pingStore_1.getRandomPingMessage)()).catch(() => null);
                return;
            }
        }
        if (message.author.id === serverConfig_1.THINGY_USER_ID) {
            const messages = [
                `Go bother Alex.`,
                `I don't speak California.`,
                `Go bother Hamfil.`,
                `Don't you have work to do?`,
                `Shut up, "Ballooniplier".`,
                `Hi there, uhh... I forgot your pronouns.`
            ];
            const integer = Math.random();
            if (integer > 0.5) {
                const msg = messages[Math.floor(Math.random() * messages.length)];
                await message.reply(msg);
                return;
            }
            if (integer < 0.5) {
                await message.reply((0, pingStore_1.getRandomPingMessage)()).catch(() => null);
                return;
            }
        }
        // Don't send random message if replying to a Truth/Dare/WYR/Paranoia prompt
        const isReplyToPrompt = message.reference &&
            message.reference.messageId &&
            await message.channel.messages.fetch(message.reference.messageId)
                .then((refMsg) => refMsg.author.id === exports.client.user?.id &&
                (/\*\*(Truth|Dare|Would You Rather|Paranoia):\*\*/.test(refMsg.content) ||
                    refMsg.embeds.some((embed) => embed.title?.includes("Birthday"))))
                .catch(() => false);
        // also dont send if replying to a js eval command prompt
        if (message.reference &&
            message.reference.messageId)
            await message.channel.messages.fetch(message.reference.messageId)
                .then((refMsg) => refMsg.author.id === exports.client.user?.id && refMsg.content.includes("```"))
                .catch(() => false);
        if (!isReplyToPrompt) {
            await message.reply((0, pingStore_1.getRandomPingMessage)()).catch(() => null);
        }
    }
    levelHandler.recordMessage(exports.client, message);
});
exports.client.on(Events.MessageCreate, async (message, args) => {
    if (message.author.bot)
        return;
    if (!message.guild)
        return;
    if (message.guild.id !== serverConfig_1.FFF_SERVER)
        return;
    if (!message.content.startsWith("!"))
        return;
    if (message.author.id !== serverConfig_1.JACK_USER_ID)
        return;
    if (!message.content.includes(`send`))
        return;
    const msg = args.join(" ").split("send")[1].trim();
    await message.reply(`What channel do you want this in? Reply with the channel ID or a mention of the channel.`);
    const filter = (m) => m.author.id === serverConfig_1.JACK_USER_ID;
    const collector = message.channel.createMessageCollector({ filter, time: 15000, max: 1 });
    collector.on("collect", async (m) => {
        const channelId = m.content.replace(/[^0-9]/g, "");
        const channel = await message.guild?.channels.fetch(channelId);
        if (!channel || !channel.isTextBased()) {
            await message.reply(`Invalid channel. Please make sure to provide a valid channel ID or mention.`);
            return;
        }
        await channel.send(msg);
        await message.reply(`Message sent to ${channel.toString()}`);
    });
    collector.on("end", async (collected) => {
        if (collected.size === 0) {
            await message.reply(`Timed out. Command cancelled.`);
        }
    });
});
exports.client.on(Events.VoiceStateUpdate, (oldState, newState) => {
    if (newState.guild?.id !== serverConfig_1.FFF_SERVER)
        return;
    levelHandler.handleVoiceState(exports.client, oldState, newState);
});
exports.client.on(Events.GuildMemberAdd, async (member) => {
    if (member.guild.id !== serverConfig_1.FFF_SERVER)
        return;
    if (member.user.bot)
        return;
    const server = await exports.client.guilds.fetch(serverConfig_1.SJCSD_SERVER || serverConfig_1.NEW_SJCSD_SERVER);
    if (!server) {
        console.error("❌ | SJCSD server not found");
        return;
    }
    let isInSJCSD = false;
    try {
        await server.members.fetch(member.user.id);
        isInSJCSD = true;
    }
    catch {
        isInSJCSD = false;
    }
    if (isInSJCSD) {
        member.roles.add(serverConfig_1.SJCSD_ROLE);
        console.log(`${member.user.username} is in SJCSD, role has been granted.`);
        return;
    }
    const channel = await member.guild.channels.fetch(serverConfig_1.WELCOME_CHANNEL);
    if (!channel?.isTextBased()) {
        console.error("An error occured sending welcome message: channel not found or not text-based");
        return;
    }
    if (member.user.id === serverConfig_1.ELIJAHS_USER_ID) {
        const messages = [
            `Welcome back, <@${serverConfig_1.ELIJAHS_USER_ID}>. Enjoy your visit.`,
            `<@${serverConfig_1.ELIJAHS_USER_ID} is stopping by.`,
            `Welcome back to FFF, <@${serverConfig_1.ELIJAHS_USER_ID}>. Have fun.`,
            `Welcome back, Eli! Enjoy your visit!`
        ];
        const message = messages[Math.floor(Math.random() * messages.length)];
        await channel.send(message);
        return;
    }
    await channel.send((0, welcomeStore_1.getRandomWelcomeMessage)(member.toString()));
});
exports.client.on(Events.GuildMemberRemove, async (member) => {
    if (member.guild.id !== serverConfig_1.FFF_SERVER)
        return;
    if (member.user.bot)
        return;
    const channel = await member.guild.channels.fetch(serverConfig_1.WELCOME_CHANNEL);
    if (!channel?.isTextBased()) {
        console.error("An error occured sending leave message: channel not found or not text-based");
        return;
    }
    let wasKickedOrBanned = false;
    try {
        const [kickLogs, banLogs] = await Promise.all([
            member.guild.fetchAuditLogs({ type: AuditEvents.MemberKick, limit: 10 }),
            member.guild.fetchAuditLogs({ type: AuditEvents.MemberBanAdd, limit: 10 })
        ]);
        const now = Date.now();
        const timeWindow = 30_000; // 30 second window
        const recentKick = kickLogs.entries.find((entry) => {
            if (entry.target?.id !== member.id)
                return false;
            const timeDiff = now - entry.createdTimestamp;
            console.log(`Checking kick for ${member.user.username}: ${timeDiff}ms ago`);
            return timeDiff >= 0 && timeDiff < timeWindow;
        });
        const recentBan = banLogs.entries.find((entry) => {
            if (entry.target?.id !== member.id)
                return false;
            const timeDiff = now - entry.createdTimestamp;
            console.log(`Checking ban for ${member.user.username}: ${timeDiff}ms ago`);
            return timeDiff >= 0 && timeDiff < timeWindow;
        });
        wasKickedOrBanned = Boolean(recentKick || recentBan);
        console.log(`${member.user.username} was kicked or banned: ${wasKickedOrBanned}`);
    }
    catch (error) {
        console.error("Unable to read audit logs for leave event:", error);
    }
    if (wasKickedOrBanned) {
        await channel.send((0, leaveStore_1.getRandomMockingLeaveMessage)(member.toString()));
        return;
    }
    if (member.user.id === serverConfig_1.ELIJAHS_USER_ID) {
        const messages = [
            `Thanks for stopping by, <@${serverConfig_1.ELIJAHS_USER_ID}>. We'll see you later.`,
            `Hope you enjoyed your visit, <@${serverConfig_1.ELIJAHS_USER_ID}>. See you in a few weeks.`,
            `Thanks for another great time, <@${serverConfig_1.ELIJAHS_USER_ID}>! See you soon!`
        ];
        const message = messages[Math.floor(Math.random() * messages.length)];
        await channel.send(message);
        return;
    }
    await channel.send((0, leaveStore_1.getRandomCasualGoodbyeMessage)(member.toString()));
});
// Add error event handlers before login
exports.client.on(Events.Error, (error) => {
    console.error("Discord client error:", error);
});
exports.client.on(Events.Warn, (warning) => {
    console.warn("Discord client warning:", warning);
});
exports.client.on(Events.ShardError, (error) => {
    console.error("WebSocket connection error:", error);
});
exports.client.on(Events.ShardDisconnect, (event, shardId) => {
    console.warn(`Shard ${shardId} disconnected:`, event);
});
exports.client.on(Events.ShardReconnecting, (shardId) => {
    console.log(`Shard ${shardId} reconnecting...`);
});
// Verify token exists before attempting login
if (!process.env.TOKEN) {
    console.error("❌ | ERROR: Bot token not found in environment variables!");
    console.error("Please check your .env file and ensure TOKEN is set.");
    process.exit(1);
}
console.log("Initializing Fluffy Gatekeeper...");
exports.client.login(process.env.TOKEN).catch((error) => {
    console.error("❌ | Failed to log in:", error);
    console.error("\nPossible solutions:");
    console.error("1. Verify your bot token is correct in the .env file; did you reset it recently? If so, update the .env with the new token.");
    console.error("2. Check if your firewall/antivirus is blocking the connection; if you're on a corporate or school network, they may have restrictions in place.");
    console.error("3. Ensure you have internet connectivity. Run a few tests on the local machine to ensure it can reach Discord's servers (e.g., ping discord.com, try accessing https://discord.com in a browser).");
    console.error("4. Check Discord API status at https://discordstatus.com");
    console.error("5. Check the dependencies and ensure discord.js is properly installed. Try deleting node_modules and reinstalling with npm install. Ensure they're all up-to-date.");
    console.error("6. Was the source code recently modified or updated? If so, review recent changes for any potential issues.");
    process.exit(1);
});
//# sourceMappingURL=index.js.map