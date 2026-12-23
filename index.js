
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

// SLASH COMMAND HANDLING
client.on("interactionCreate", async interaction => {
    if (!interaction.isChatInputCommand()) return;

    console.log(`[INTERACTION RECEIVED] /${interaction.commandName}`);

    const command = client.commands.get(interaction.commandName);

    if (!command) {
        console.error(
            `[COMMAND NOT FOUND] /${interaction.commandName}`,
            "Loaded commands:",
            [...client.commands.keys()]
        );

        await interaction.reply({
            content: "I received this command, but could not find its handler.",
            ephemeral: true
        }).catch(error => {
            console.error("[MISSING COMMAND REPLY ERROR]", error);
        });

        return;
    }

    console.log(`[COMMAND FOUND] /${interaction.commandName}`);

    try {
        await command.execute(interaction);

        console.log(`[COMMAND COMPLETED] /${interaction.commandName}`);
    } catch (error) {
        console.error(`[COMMAND ERROR] /${interaction.commandName}`, error);

        const response = {
            content: "There was an error while executing this command.",
            ephemeral: true
        };

        if (interaction.replied || interaction.deferred) {
            await interaction.followUp(response).catch(console.error);
        } else {
            await interaction.reply(response).catch(console.error);
        }
    }
});

// client.on("interactionCreate", async interaction => {
//     if (!interaction.isChatInputCommand()) return;

//     const command = client.commands.get(interaction.commandName);

//     if (!command) return;

//     try {
//         await command.execute(interaction);
//     } catch (error) {
//         console.error("[COMMAND ERROR]", error);

//         if (interaction.replied || interaction.deferred) {
//             await interaction.followUp({
//                 content: "There was an error while executing this command.",
//                 ephemeral: true
//             });
//         } else {
//             await interaction.reply({
//                 content: "There was an error while executing this command.",
//                 ephemeral: true
//             });
//         }
//     }
// });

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

// STARTUP
console.log("Attempting Discord login...");
console.log("TOKEN environment variable exists:", !!process.env.TOKEN);

client.login(process.env.TOKEN).catch(error => {
    console.error("[DISCORD] Login failed:", error);
});