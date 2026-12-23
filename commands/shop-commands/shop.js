const { SlashCommandBuilder } = require("discord.js");
const { buildShopEmbed } = require("../../utility");
require("dotenv").config();

module.exports = {
	data: new SlashCommandBuilder()
		.setName('shop')
		.setDescription("Browse the Lemon Art Shop selection!"),

	async execute(interaction) {
        console.log("interaction", interaction);
        const shopEmbed = await buildShopEmbed(interaction);

		if(shopEmbed) {
			await interaction.reply({ embeds: [ shopEmbed ]});
		}
	}
};