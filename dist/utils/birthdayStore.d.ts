import { Client } from "discord.js";
interface BirthdayUser {
    id: string;
    name: string;
    birthday: string;
}
export declare function getBirthdaysToday(): BirthdayUser[];
export declare function sendBirthdayMessages(client: Client): Promise<void>;
export {};
//# sourceMappingURL=birthdayStore.d.ts.map