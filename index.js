const { Client, GatewayIntentBits, Events, ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } = require('discord.js');
const config = require('./config.json');
require('dotenv').config();

// Create a new client instance
const client = new Client({ 
  intents: [
    GatewayIntentBits.Guilds
  ] 
});

// Get a random response from an array
function getRandomResponse(responseArray) {
  return responseArray[Math.floor(Math.random() * responseArray.length)];
}

// Determine response type based on roll result
function getResponseType(roll, max) {
  if (roll === 1) {
    return 'loss';
  }
  
  const percentage = (roll / max) * 100;
  
  if (percentage <= 5) {
    return 'close_call';
  } else if (percentage > 5 && percentage <= 20) {
    return 'low_roll';
  } else if (percentage > 20 && percentage <= 50) {
    return 'medium_roll';
  } else {
    return 'high_roll';
  }
}

// Create an embed for the game state
function createGameEmbed(roll, max, user, isLoss, flavorText, rollHistory = []) {
  const embed = new EmbedBuilder()
    .setColor(isLoss ? '#FF0000' : '#00FF00')
    .setTitle(isLoss ? '💀 DEATHROLL - GAME OVER 💀' : '🎲 DEATHROLL')
    .setTimestamp();

  if (isLoss) {
    embed.setDescription(`${flavorText}\n\n🎲 **${user} rolled: ${roll}**\n\n💀 **${user} LOSES!** 💀`);
    
    // Add roll history for loss
    if (rollHistory.length > 0) {
      let historyText = rollHistory.map(h => `${h.user}: **${h.roll}**`).join('\n');
      historyText += `\n${user.username}: **${roll}** 💀`;
      embed.addFields({ name: '📜 Roll History', value: historyText, inline: false });
    }
  } else {
    let description = `${flavorText}\n\n🎲 **${user} rolled: ${roll}** (max was ${max})`;
    description += `\n\n✨ **Next roll:** 1-${roll}`;
    embed.setDescription(description);
    
    // Add roll history
    let historyText = rollHistory.map(h => `${h.user}: **${h.roll}**`).join('\n');
    if (historyText) historyText += '\n';
    historyText += `${user.username}: **${roll}**`;
    embed.addFields({ name: '📜 Roll History', value: historyText, inline: false });
  }

  embed.setFooter({ text: `Current player: ${user.username}` });
  
  return embed;
}

// Create button for rolling
function createRollButton(currentMax, disabled = false) {
  const button = new ButtonBuilder()
    .setCustomId(`roll_${currentMax}`)
    .setLabel(`🎲 Roll (1-${currentMax})`)
    .setStyle(disabled ? ButtonStyle.Secondary : ButtonStyle.Primary)
    .setDisabled(disabled);

  const row = new ActionRowBuilder().addComponents(button);
  return row;
}

// Handle the deathroll command
async function handleDeathroll(interaction) {
  const maxRoll = interaction.options.getInteger('max') || config.defaultMaxRoll;
  
  // Validation
  if (maxRoll < 1) {
    await interaction.reply({
      content: '❌ The maximum must be at least 1!',
      ephemeral: true
    });
    return;
  }

  // Roll the dice
  const roll = Math.floor(Math.random() * maxRoll) + 1;
  
  // Get appropriate response
  const responseType = getResponseType(roll, maxRoll);
  let flavorText = '';
  
  if (roll === 1) {
    flavorText = getRandomResponse(config.responses.loss);
  } else {
    flavorText = getRandomResponse(config.responses.standard);
    
    // Add a contextual follow-up
    const contextResponse = getRandomResponse(config.responses[responseType]);
    flavorText += '\n' + contextResponse;
  }
  
  // Initialize roll history with the first roll
  const rollHistory = [];
  
  // Create embed and button
  const embed = createGameEmbed(roll, maxRoll, interaction.user, roll === 1, flavorText, rollHistory);
  
  const components = roll === 1 ? [] : [createRollButton(roll)];
  
  await interaction.reply({
    embeds: [embed],
    components: components
  });
}

// Handle button interactions
async function handleButtonInteraction(interaction) {
  // Parse the custom ID to get the max roll
  const customId = interaction.customId;
  if (!customId.startsWith('roll_')) return;
  
  const maxRoll = parseInt(customId.split('_')[1]);
  
  // Roll the dice
  const roll = Math.floor(Math.random() * maxRoll) + 1;
  
  // Get appropriate response
  const responseType = getResponseType(roll, maxRoll);
  let flavorText = '';
  
  if (roll === 1) {
    flavorText = getRandomResponse(config.responses.loss);
  } else {
    flavorText = getRandomResponse(config.responses.standard);
    
    // Add a contextual follow-up
    const contextResponse = getRandomResponse(config.responses[responseType]);
    flavorText += '\n' + contextResponse;
  }

  // Extract roll history from the previous embed
  let rollHistory = [];
  if (interaction.message.embeds[0] && interaction.message.embeds[0].fields) {
    const historyField = interaction.message.embeds[0].fields.find(f => f.name === '📜 Roll History');
    if (historyField) {
      // Parse the history field
      const lines = historyField.value.split('\n');
      rollHistory = lines.map(line => {
        const match = line.match(/^(.+?): \*\*(\d+)\*\*/);
        if (match) {
          return { user: match[1], roll: match[2] };
        }
        return null;
      }).filter(h => h !== null);
    }
  }
  
  // Create embed and button
  const embed = createGameEmbed(roll, maxRoll, interaction.user, roll === 1, flavorText, rollHistory);
  
  const components = roll === 1 ? [] : [createRollButton(roll)];
  
  // Update the same message
  await interaction.update({
    embeds: [embed],
    components: components
  });
}

// When the client is ready
client.once(Events.ClientReady, async (c) => {
  console.log(`✅ Ready! Logged in as ${c.user.tag}`);
  
  // Delete all previous messages from the bot
  console.log('🗑️ Deleting previous bot messages...');
  let deletedCount = 0;
  
  try {
    // Iterate through all guilds the bot is in
    for (const guild of c.guilds.cache.values()) {
      // Iterate through all text channels in the guild
      for (const channel of guild.channels.cache.values()) {
        // Check if it's a text-based channel where we can fetch messages
        if (channel.isTextBased() && channel.viewable) {
          try {
            // Fetch recent messages (limit 100 per channel)
            const messages = await channel.messages.fetch({ limit: 100 });
            
            // Filter messages sent by this bot
            const botMessages = messages.filter(msg => msg.author.id === c.user.id);
            
            // Delete each bot message
            for (const message of botMessages.values()) {
              try {
                await message.delete();
                deletedCount++;
                console.log(`  Deleted message in #${channel.name} (${guild.name})`);
              } catch (err) {
                console.error(`  Failed to delete message in #${channel.name}: ${err.message}`);
              }
            }
          } catch (err) {
            // Skip channels where we can't fetch messages (permissions, etc.)
            console.log(`  Skipped channel #${channel.name}: ${err.message}`);
          }
        }
      }
    }
    
    console.log(`✅ Deleted ${deletedCount} previous bot messages`);
  } catch (err) {
    console.error(`❌ Error during message cleanup: ${err.message}`);
  }
});

// Handle slash commands
client.on(Events.InteractionCreate, async (interaction) => {
  if (interaction.isChatInputCommand()) {
    if (interaction.commandName === 'dr') {
      await handleDeathroll(interaction);
    }
  } else if (interaction.isButton()) {
    await handleButtonInteraction(interaction);
  }
});

// Login to Discord
client.login(process.env.DISCORD_TOKEN);
