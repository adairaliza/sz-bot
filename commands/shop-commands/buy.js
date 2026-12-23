const { SlashCommandBuilder } = require("discord.js");
const { shopItems } = require("../../constants/shop-items");
require("dotenv").config();

const buyCommand = new SlashCommandBuilder()
		.setName('buy')
		.setDescription("Buy an item from the Lemon Art Shop shop!")
        .addStringOption((option) => option.setName(`test`).setDescription(`test description`));
    
shopItems?.array?.forEach(item => {
    console.log("adding element ", item);
    buyCommand.addStringOption((option) => option.setName(`${item.name}`).setDescription(`${item.description}`));
});

module.exports = {
	data: buyCommand,

	async execute(interaction) {
        console.log("interaction", interaction);
        const user = await getUser(interaction.user);
        const userPts = user[0]?.pointsAvail;
        // check item price and validate that the user has enough points

        // if they can't afford, return error message

        // if they can, check method type and grant user as intended

        // return success message
	}
};