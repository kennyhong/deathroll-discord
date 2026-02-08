const { REST, Routes } = require('discord.js');
require('dotenv').config();

const commands = [
  {
    name: 'dr',
    description: 'Roll the dice of death!',
    options: [
      {
        name: 'max',
        description: 'Maximum number to roll (1 to max)',
        type: 4, // INTEGER type
        required: false,
        min_value: 2
      }
    ]
  }
];

const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

(async () => {
  try {
    console.log('Started refreshing application (/) commands.');

    // For guild-based commands (faster for testing)
    if (process.env.GUILD_ID) {
      await rest.put(
        Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
        { body: commands },
      );
      console.log('Successfully reloaded guild application (/) commands.');
    } else {
      // For global commands (takes up to 1 hour to propagate)
      await rest.put(
        Routes.applicationCommands(process.env.CLIENT_ID),
        { body: commands },
      );
      console.log('Successfully reloaded global application (/) commands.');
    }
  } catch (error) {
    console.error(error);
  }
})();
