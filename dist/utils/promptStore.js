"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRandomTruth = getRandomTruth;
exports.getRandomDare = getRandomDare;
exports.getRandomWyr = getRandomWyr;
exports.getRandomParanoia = getRandomParanoia;
exports.getRandomTod = getRandomTod;
exports.getRandomPrompt = getRandomPrompt;
exports.addPrompt = addPrompt;
const fs_1 = require("fs");
const path_1 = __importDefault(require("path"));
const PROMPTS_PATH = path_1.default.join(__dirname, "..", "..", "src", "prompts.json");
let promptCache = null;
function loadPrompts() {
    if (promptCache)
        return promptCache;
    const raw = (0, fs_1.readFileSync)(PROMPTS_PATH, "utf-8");
    promptCache = JSON.parse(raw);
    return promptCache;
}
function getRandomTruth() {
    const prompts = loadPrompts().truthOrDare.truth;
    return prompts[Math.floor(Math.random() * prompts.length)];
}
function getRandomDare() {
    const prompts = loadPrompts().truthOrDare.dare;
    return prompts[Math.floor(Math.random() * prompts.length)];
}
function getRandomWyr() {
    const prompts = loadPrompts().wouldYouRather;
    return prompts[Math.floor(Math.random() * prompts.length)];
}
function getRandomParanoia() {
    const prompts = loadPrompts().paranoia;
    return prompts[Math.floor(Math.random() * prompts.length)];
}
function getRandomTod() {
    const isTruth = Math.random() < 0.5;
    return isTruth
        ? { kind: "Truth", prompt: getRandomTruth() }
        : { kind: "Dare", prompt: getRandomDare() };
}
function getRandomPrompt() {
    const roll = Math.floor(Math.random() * 4);
    if (roll === 0)
        return { category: "Truth", prompt: getRandomTruth() };
    if (roll === 1)
        return { category: "Dare", prompt: getRandomDare() };
    if (roll === 2)
        return { category: "Would You Rather", prompt: getRandomWyr() };
    return { category: "Paranoia", prompt: getRandomParanoia() };
}
function addPrompt(category, prompt) {
    const prompts = loadPrompts();
    if (category === "truth") {
        prompts.truthOrDare.truth.push(prompt);
    }
    else if (category === "dare") {
        prompts.truthOrDare.dare.push(prompt);
    }
    else if (category === "wyr") {
        prompts.wouldYouRather.push(prompt);
    }
    else if (category === "paranoia") {
        prompts.paranoia.push(prompt);
    }
    (0, fs_1.writeFileSync)(PROMPTS_PATH, JSON.stringify(prompts, null, 4), "utf-8");
    promptCache = prompts; // Update cache
}
//# sourceMappingURL=promptStore.js.map