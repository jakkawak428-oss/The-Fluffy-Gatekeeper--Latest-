import { Client, Collection, SlashCommandBuilder } from "discord.js";
interface Command {
    command: SlashCommandBuilder;
    execute: (interaction: any) => Promise<void>;
}
export declare const loadCommands: (client: Client) => Promise<Collection<string, Command>>;
export declare const registerCommands: (client: Client, commands: Collection<string, Command>) => Promise<void>;
export declare const handleCommandExecution: (interaction: any, commands: Collection<string, Command>) => Promise<void>;
export {};
//# sourceMappingURL=commandHandler.d.ts.map