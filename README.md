# Deathroll Discord Bot

A Discord bot for playing the classic Deathroll game! Roll the dice and try not to hit 1!

## 🎲 How to Play

Deathroll is a game of chance where:
1. Start a game with `/dr` or `/dr <number>`
2. The bot rolls and shows a button to continue
3. Click the button to roll again (using the previous roll as the new max)
4. Each roll can be anywhere from 1 to the previous number (inclusive)
5. The player who rolls a 1 loses!
6. All rolls update the same message for a clean experience

## 🤖 Bot Commands

- `/dr` - Start a deathroll game (1-1000)
- `/dr <number>` - Start a deathroll game with a custom starting max
- Then click the 🎲 **Roll** button to continue playing!

## 🚀 Setup Instructions

### Prerequisites
- Node.js (v16.9.0 or higher)
- A Discord account
- A Discord server where you have admin permissions

### Step 1: Create a Discord Bot

1. Go to the [Discord Developer Portal](https://discord.com/developers/applications)
2. Click "New Application" and give it a name
3. Go to the "Bot" section and click "Add Bot"
4. Under "Privileged Gateway Intents", enable:
   - ✅ SERVER MEMBERS INTENT (optional)
   - ✅ MESSAGE CONTENT INTENT (optional)
5. Click "Reset Token" and copy your bot token (keep this secret!)
6. Go to the "OAuth2" section and copy your "CLIENT ID"

### Step 2: Invite the Bot to Your Server

1. In the Developer Portal, go to "OAuth2" → "URL Generator"
2. Select these scopes:
   - ✅ `bot`
   - ✅ `applications.commands`
3. Select these bot permissions:
   - ✅ Send Messages
   - ✅ Use Slash Commands
4. Copy the generated URL and open it in your browser
5. Select your server and authorize the bot

### Step 3: Configure the Bot

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and fill in your credentials:
   ```
   DISCORD_TOKEN=your_bot_token_here
   CLIENT_ID=your_client_id_here
   GUILD_ID=your_guild_id_here
   ```

   - `DISCORD_TOKEN`: The bot token from Step 1
   - `CLIENT_ID`: Your application's client ID from Step 1
   - `GUILD_ID`: Your server/guild ID (right-click your server → Copy ID)
     - Note: You need Developer Mode enabled in Discord (Settings → Advanced → Developer Mode)

### Step 4: Install Dependencies

```bash
npm install
```

### Step 5: Deploy Commands

Deploy the slash commands to your server:

```bash
npm run deploy
```

### Step 6: Start the Bot

```bash
npm start
```

You should see: `✅ Ready! Logged in as YourBotName#1234`

## 🎮 Usage

In your Discord server:
1. Type `/dr` to start a game (rolls 1-1000)
2. Or type `/dr 500` to start with a custom max (rolls 1-500)
3. Click the 🎲 **Roll** button to continue
4. Keep clicking until someone hits 1 and loses! 💀

The game stays on the same message and shows your roll history!

## ⚙️ Configuration

Edit `config.json` to customize:
- Default maximum roll value (1000)
- Custom response messages for different roll outcomes
- Loss messages

## 📝 Features

- ✅ Slash commands (`/dr`)
- ✅ Interactive button-based gameplay
- ✅ Game state persists in the same message (no spam!)
- ✅ Roll history tracking
- ✅ Optional maximum number parameter
- ✅ Variety of cheesy flavor text
- ✅ Special loss message when rolling 1
- ✅ Contextual responses based on roll results
- ✅ User mentions when they lose
- ✅ Rolls can equal the previous max (e.g., rolling 2 on max 2 is possible)

## 🛠️ Troubleshooting

**Commands not appearing?**
- Make sure you ran `npm run deploy`
- Wait a few minutes for Discord to sync the commands
- Try kicking and re-inviting the bot

**Bot not responding?**
- Check that the bot is online in your server
- Verify your `.env` file has the correct token
- Check the console for error messages

**Permission errors?**
- Ensure the bot has "Send Messages" and "Use Slash Commands" permissions
- Check that the bot's role is high enough in the role hierarchy

## 📄 License

ISC

## 🎉 Enjoy!

May the odds be ever in your favor! 🎲
