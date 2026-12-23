const { EmbedBuilder, ButtonStyle } = require("discord.js");
const Pagination = require("customizable-discordjs-pagination");
const { getUser } = require("./user-util");
const { shopItems } = require("../constants/shop-items");

const footerPointsSummary = (userPts) => { 
    return {
        name: "━━━━━━━━━━━━━━━━━━━━━",
        value: `*:coin: Your available points to spend: ${userPts}*`
    }
}

const buildShopEmbed = async (interaction) => {
    const user = await getUser(interaction.user);
    const userPts = user[0]?.pointsAvail;

    let shopEmbed = new EmbedBuilder()
            .setColor("Yellow")
            .setTitle(":shopping_bags: Lemon Art Shop :shopping_bags:")
            .setDescription("Spend the points you've earned!")
            .setThumbnail("https://cdn.discordapp.com/icons/1009021744473972736/870efe4f86b036281adcbe0f00071a53.webp");
    let shopFields = [];

    if(shopItems.length < 10) {
        shopItems.forEach((item, index) => {
            console.log(`Item ${item.name} at index ${index}`);
            shopFields.push({ 
                name: `**${item.emoji} ${item.name}** - :coin: ${item.price}`, 
                value: `${item.description}`
            });
        });

        shopEmbed.addFields(
            ...shopFields,
            footerPointsSummary(userPts),
        );
        return shopEmbed;
    } else {
        // Pagination logic for too many shop items
        if(shopItems.length > 10) {
            let pages = [];
            pages.push(shopEmbed);

            const buttons = [
                { label: "", emoji: '⬅', style: ButtonStyle.Primary },
                { label: "", emoji: '➡', style: ButtonStyle.Primary }
            ];

            const pagedShopEmbed = new Pagination()
                .setCommand(interaction)
                .setPages(pages)
                .setButtons(buttons)
                .setPaginationCollector({ timeout: 120000 })
                .setFooter({ enable: true });

            return pagedShopEmbed
        }
    }
}

module.exports = { buildShopEmbed };