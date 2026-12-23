const mongoose = require("mongoose");

module.exports = {
	name: 'ready',
	once: true,
	async execute(client) {
		console.log(`Logged in as ${client.user.tag}! :-)`);

		try {
			await mongoose.connect(process.env.MONGO_URI, {
				keepAlive: true
			});

			console.log("MongoDB connected successfully!");
		} catch (error) {
			console.error("MongoDB connection failed:", error);
		}
	},
};