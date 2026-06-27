"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.command = void 0;
exports.execute = execute;
const discord_js_1 = require("discord.js");
const SUITS = ["♠", "♥", "♦", "♣"];
const RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
function createShuffledDeck() {
    const deck = [];
    for (const suit of SUITS) {
        for (const rank of RANKS) {
            deck.push({ rank, suit });
        }
    }
    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck;
}
function handValue(hand) {
    let total = 0;
    let aces = 0;
    for (const card of hand) {
        if (card.rank === "A") {
            total += 11;
            aces++;
        }
        else if (["J", "Q", "K"].includes(card.rank)) {
            total += 10;
        }
        else {
            total += parseInt(card.rank);
        }
    }
    while (total > 21 && aces > 0) {
        total -= 10;
        aces--;
    }
    return total;
}
function formatHand(hand) {
    return hand.map(c => `**${c.rank}${c.suit}**`).join("  ");
}
function buildMessage(playerHand, dealerHand, hideDealerHole, status) {
    const dealerDisplay = hideDealerHole
        ? `${formatHand([dealerHand[0]])}  🂠  - *${handValue([dealerHand[0]])}*`
        : `${formatHand(dealerHand)} - *${handValue(dealerHand)}*`;
    let msg = `🃏 **Blackjack**\n\n`;
    msg += `**Dealer:** ${dealerDisplay}\n`;
    msg += `**You:** ${formatHand(playerHand)} - *${handValue(playerHand)}*`;
    if (status)
        msg += `\n\n${status}`;
    return msg;
}
function buildButtons(showDoubleDown, disabled = false) {
    const row = new discord_js_1.ActionRowBuilder().addComponents(new discord_js_1.ButtonBuilder()
        .setCustomId("bj_hit")
        .setLabel("Hit")
        .setStyle(discord_js_1.ButtonStyle.Primary)
        .setDisabled(disabled), new discord_js_1.ButtonBuilder()
        .setCustomId("bj_stand")
        .setLabel("Stand")
        .setStyle(discord_js_1.ButtonStyle.Secondary)
        .setDisabled(disabled));
    if (showDoubleDown) {
        row.addComponents(new discord_js_1.ButtonBuilder()
            .setCustomId("bj_double")
            .setLabel("Double Down")
            .setStyle(discord_js_1.ButtonStyle.Danger)
            .setDisabled(disabled));
    }
    return row;
}
function resolveResult(playerVal, dealerVal, doubled) {
    const suffix = doubled ? " *(Double Down)*" : "";
    if (dealerVal > 21)
        return `🎉 **Dealer busts - You win!**${suffix}`;
    if (playerVal > dealerVal)
        return `🎉 **You win!**${suffix}`;
    if (dealerVal > playerVal)
        return `😔 **Dealer wins.**${suffix}`;
    return "🤝 **Push - it's a tie!**";
}
async function standAndReveal(btn, playerHand, dealerHand, deck, doubled) {
    while (handValue(dealerHand) < 17) {
        dealerHand.push(deck.pop());
    }
    const status = resolveResult(handValue(playerHand), handValue(dealerHand), doubled);
    await btn.update({
        content: buildMessage(playerHand, dealerHand, false, status),
        components: [],
    });
}
exports.command = new discord_js_1.SlashCommandBuilder()
    .setName("blackjack")
    .setDescription("Play a game of Blackjack (against the bot)");
async function execute(interaction) {
    const deck = createShuffledDeck();
    const playerHand = [deck.pop(), deck.pop()];
    const dealerHand = [deck.pop(), deck.pop()];
    // Natural blackjack check
    if (handValue(playerHand) === 21) {
        const dealerVal = handValue(dealerHand);
        const status = dealerVal === 21
            ? "🤝 **Both have Blackjack - Push!**"
            : "🎉 **Blackjack! You win!**";
        await interaction.reply({
            content: buildMessage(playerHand, dealerHand, false, status),
            components: [],
        });
        return;
    }
    const response = await interaction.reply({
        content: buildMessage(playerHand, dealerHand, true),
        components: [buildButtons(true)],
        fetchReply: true,
    });
    const collector = response.createMessageComponentCollector({
        componentType: discord_js_1.ComponentType.Button,
        time: 5 * 60 * 1000,
    });
    collector.on("collect", async (btn) => {
        if (btn.user.id !== interaction.user.id) {
            await btn.reply({ content: "This isn't your game!", ephemeral: true });
            return;
        }
        if (btn.customId === "bj_hit") {
            playerHand.push(deck.pop());
            const pv = handValue(playerHand);
            if (pv > 21) {
                collector.stop("bust");
                await btn.update({
                    content: buildMessage(playerHand, dealerHand, false, "💥 **Bust! You lose.**"),
                    components: [],
                });
                return;
            }
            if (pv === 21) {
                // Auto-stand at exactly 21
                collector.stop("stand");
                await standAndReveal(btn, playerHand, dealerHand, deck, false);
                return;
            }
            await btn.update({
                content: buildMessage(playerHand, dealerHand, true),
                components: [buildButtons(false)],
            });
        }
        else if (btn.customId === "bj_stand") {
            collector.stop("stand");
            await standAndReveal(btn, playerHand, dealerHand, deck, false);
        }
        else if (btn.customId === "bj_double") {
            playerHand.push(deck.pop());
            collector.stop("double");
            if (handValue(playerHand) > 21) {
                await btn.update({
                    content: buildMessage(playerHand, dealerHand, false, "💥 **Bust on Double Down! You lose.**"),
                    components: [],
                });
                return;
            }
            await standAndReveal(btn, playerHand, dealerHand, deck, true);
        }
    });
    collector.on("end", async (_, reason) => {
        if (reason === "time") {
            await response.edit({
                content: buildMessage(playerHand, dealerHand, true, "⏰ **Game timed out.**"),
                components: [],
            });
        }
    });
}
//# sourceMappingURL=blackjack.js.map