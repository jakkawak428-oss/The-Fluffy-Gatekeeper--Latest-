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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.command = void 0;
exports.execute = execute;
const discord_js_1 = require("discord.js");
const config = __importStar(require("../config/serverConfig"));
const axios_1 = __importDefault(require("axios"));
exports.command = new discord_js_1.SlashCommandBuilder()
    .setName('r34')
    .setDescription(`Retrieves a random post off Rule 34. (NSFW)`);
async function execute(interaction) {
    if (!interaction.guild)
        return;
    if (interaction.guild.id !== config.FFF_SERVER)
        return;
    if (interaction.channelId !== "1448010429287764049") {
        await interaction.reply({ content: "You can't use this command outside of <#1448010429287764049>.", ephemeral: true });
        return;
    }
    await interaction.deferReply();
    const R34_USERID = process.env.R34_USERID;
    const R34_API_KEY = process.env.R34_API_KEY;
    if (!R34_USERID || !R34_API_KEY) {
        await interaction.editReply("Rule34 API requires credentials. Set `R34_USERID` and `R34_API_KEY` in your environment.");
        return;
    }
    try {
        const resp = await axios_1.default.get("https://api.rule34.xxx/index.php", {
            params: {
                page: "dapi",
                s: "post",
                q: "index",
                json: 1,
                limit: 100,
                userid: R34_USERID,
                api_key: R34_API_KEY
            },
            timeout: 10000
        });
        const posts = Array.isArray(resp.data) ? resp.data : [];
        if (!posts.length) {
            await interaction.editReply("No posts found.");
            return;
        }
        const post = posts[Math.floor(Math.random() * posts.length)];
        const url = post.file_url || post.sample_url || post.preview_url || post.jpeg_url || post.image;
        if (!url) {
            await interaction.editReply("Found a post but no image URL was available.");
            return;
        }
        await interaction.editReply(url);
    }
    catch (error) {
        console.error("r34 command error:", error);
        await interaction.editReply("Failed to retrieve a post. Try again later.");
    }
}
//# sourceMappingURL=r34.js.map