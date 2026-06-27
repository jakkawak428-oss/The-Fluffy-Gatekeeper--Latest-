"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleCommandExecution = exports.registerCommands = exports.loadCommands = void 0;
const discord_js_1 = require("discord.js");
const fs_1 = require("fs");
const path_1 = __importDefault(require("path"));
const loadCommands = async (client) => {
    const commands = new discord_js_1.Collection();
    const commandsPath = path_1.default.join(__dirname, "../commands");
    // only .ts/.js files are loaded as commands; .d.ts files are excluded
    const files = (0, fs_1.readdirSync)(commandsPath).filter(file => (file.endsWith(".ts") || file.endsWith(".js")) && !file.endsWith(".d.ts"));
    for (const file of files) {
        try {
            const filePath = path_1.default.join(commandsPath, file);
            const commandModule = require(filePath);
            const { command, execute } = commandModule;
            if (command && execute) {
                const commandName = command.name;
                commands.set(commandName, { command, execute });
                console.log(`Loaded command: ${commandName}`);
            }
        }
        catch (error) {
            console.error(`Failed to load command from file ${file}:`, error);
        }
    }
    return commands;
};
exports.loadCommands = loadCommands;
const registerCommands = async (client, commands) => {
    const commandData = Array.from(commands.values()).map(cmd => cmd.command.toJSON());
    try {
        const rest = new discord_js_1.REST({ version: "10" }).setToken(process.env.TOKEN);
        await rest.put(discord_js_1.Routes.applicationCommands(client.user.id), { body: commandData });
        console.log(`Successfully registered ${commandData.length} command(s). Fluffy Gatekeeper is now fully operational and ready for use.`);
    }
    catch (error) {
        console.error("Failed to register commands:", error);
    }
};
exports.registerCommands = registerCommands;
const handleCommandExecution = async (interaction, commands) => {
    const command = commands.get(interaction.commandName);
    if (!command) {
        console.warn(`Command not found: ${interaction.commandName}`);
        return;
    }
    try {
        console.log(`Executing command: ${interaction.commandName}`);
        await command.execute(interaction);
    }
    catch (error) {
        console.error(`Error executing command ${interaction.commandName}:`, error);
    }
};
exports.handleCommandExecution = handleCommandExecution;
//# sourceMappingURL=commandHandler.js.map