
const fs = require("node:fs");
const path = require("node:path");
const express = require("express");
const { Client, Collection, GatewayIntentBits } = require("discord.js");
require("dotenv").config();

// HEALTH SERVER
const app = express();

app.get("/health", (req, res) => {
    res.sendStatus(200);
});

const port = process.env.PORT || 10000;

app.listen(port, "0.0.0.0", () => {
    console.log(`Health server listening on port ${port}`);
});

// DISCORD CLIENT
const client = new Client({
    partials: ["MESSAGE", "CHANNEL", "REACTION"],
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

// COMMAND PATHING
client.commands = new Collection();

const commandsPath = path.join(__dirname, "commands");

const commandFolders = fs.readdirSync(commandsPath)
    .filter(file => fs.statSync(path.join(commandsPath, file)).isDirectory());

for (const folder of commandFolders) {
    const folderPath = path.join(__dirname, "commands", folder);

    const commandFiles = fs.readdirSync(folderPath)
        .filter(file => file.endsWith(".js"));

    commandFiles.forEach(file => {
        const filePath = path.join(__dirname, "commands", folder, file);
        const command = require(filePath);

        client.commands.set(command.data.name, command);
    });
}

// EVENT PATHING
const eventsPath = path.join(__dirname, "events");

const eventFiles = fs.readdirSync(eventsPath)
    .filter(file => file.endsWith(".js"));

for (const file of eventFiles) {
    const filePath = path.join(eventsPath, file);
    const event = require(filePath);

    if (event.once) {
        client.once(event.name, (...args) => event.execute(...args));
    } else {
        client.on(event.name, (...args) => event.execute(...args));
    }
}

// SLASH COMMAND HANDLING
client.on("interactionCreate", async interaction => {
    if (!interaction.isChatInputCommand()) return;

    const command = client.commands.get(interaction.commandName);

    if (!command) return;

    try {
        await command.execute(interaction);
    } catch (error) {
        console.error("[COMMAND ERROR]", error);

        if (interaction.replied || interaction.deferred) {
            await interaction.followUp({
                content: "There was an error while executing this command.",
                ephemeral: true
            });
        } else {
            await interaction.reply({
                content: "There was an error while executing this command.",
                ephemeral: true
            });
        }
    }
});

// DISCORD CONNECTION DIAGNOSTICS

client.on("warn", warning => {
    console.warn("[DISCORD WARNING]", warning);
});

client.on("error", error => {
    console.error("[DISCORD CLIENT ERROR]", error);
});

client.on("shardReady", id => {
    console.log(`[DISCORD] Shard ${id} is ready`);
});

client.on("shardReconnecting", id => {
    console.log(`[DISCORD] Shard ${id} is reconnecting`);
});

client.on("shardDisconnect", (event, id) => {
    console.error(`[DISCORD] Shard ${id} disconnected`, {
        code: event?.code,
        reason: event?.reason
    });
});

client.on("shardError", (error, id) => {
    console.error(`[DISCORD] Shard ${id} error:`, error);
});

client.on("invalidated", () => {
    console.error("[DISCORD] Discord session invalidated");
});

client.on("ready", () => {
    console.log("[DISCORD] READY EVENT FIRED");
    console.log(`[DISCORD] Logged in as ${client.user.tag}`);
});

// AUTHENTICATED DISCORD GATEWAY TEST

async function testDiscordConnection() {
    console.log("[NETWORK CHECK] Testing authenticated Discord Gateway endpoint...");

    try {
        const response = await fetch(
            "https://discord.com/api/v10/gateway/bot",
            {
                headers: {
                    Authorization: `Bot ${process.env.TOKEN}`
                },
                signal: AbortSignal.timeout(10000)
            }
        );

        console.log("[NETWORK CHECK] Status:", response.status);
        console.log("[NETWORK CHECK] Retry-After:", response.headers.get("retry-after"));
        console.log("[NETWORK CHECK] Rate limit scope:", response.headers.get("x-ratelimit-scope"));
        console.log("[NETWORK CHECK] Global rate limit:", response.headers.get("x-ratelimit-global"));

        const data = await response.json();

        console.log("[NETWORK CHECK] Response message:", data.message || "None");
        console.log("[NETWORK CHECK] Gateway URL received:", !!data.url);
        console.log("[NETWORK CHECK] Shard information received:", !!data.shards);

    } catch (error) {
        console.error("[NETWORK CHECK] Request failed:", error);
        console.error("[NETWORK CHECK] Error code:", error.cause?.code);
    }

    console.log("[DISCORD] Starting login...");

    client.login(process.env.TOKEN)
        .then(() => {
            console.log("[DISCORD] Login resolved");
        })
        .catch(error => {
            console.error("[DISCORD] Login failed:", error);
        });

    setTimeout(() => {
        if (!client.isReady()) {
            console.error("[DISCORD] Still not ready after 30 seconds");
            console.error("[DISCORD] WebSocket status:", client.ws.status);
        }
    }, 30000);
}

// STARTUP
console.log("Attempting Discord login...");
console.log("TOKEN environment variable exists:", !!process.env.TOKEN);

testDiscordConnection();
