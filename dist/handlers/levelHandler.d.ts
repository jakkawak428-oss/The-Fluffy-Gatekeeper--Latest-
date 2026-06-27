import { Client, TextChannel, VoiceState } from "discord.js";
interface LevelRecord {
    xp: number;
    level: number;
}
export declare function getUserLevel(id: string): LevelRecord;
export declare function addXP(id: string, amount: number, client: Client, channel?: TextChannel): Promise<void>;
export declare function recordMessage(client: Client, message: any): void;
export declare function handleVoiceState(client: Client, oldState: VoiceState, newState: VoiceState): void;
export declare function getLeaderboard(topN?: number): {
    xp: number;
    level: number;
    id: string;
}[];
export {};
//# sourceMappingURL=levelHandler.d.ts.map