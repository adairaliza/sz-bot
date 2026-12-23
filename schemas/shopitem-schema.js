const { Schema, model } = require("mongoose");

const ShopItemSchema = new Schema({
    id: {
        type: String,
        required: true,
        unique: true
    },
    name: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        required: true,
    },
    price: {
        type: Number,
        required: true,
    },
    emoji: {
        type: String,
    }
});

const ShopItem = model("ShopItem", ShopItemSchema);

module.exports = ShopItem;