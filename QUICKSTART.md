# Quick Start Guide

Get your Pterodactyl Discord Bot up and running in 5 minutes!

## 🚀 Quick Setup

### 1. Install Dependencies (Already Done)
```bash
npm install
```

### 2. Configure Your Bot

Edit the `.env` file with your credentials:

```env
DISCORD_BOT_TOKEN=your_discord_bot_token
PTERODACTYL_URL=https://panel.example.com
PTERODACTYL_API_KEY=your_api_key
ALLOWED_ROLE_IDS=
```

**Where to get these:**

- **Discord Bot Token**: [Discord Developer Portal](https://discord.com/developers/applications) → Your App → Bot → Token
- **Pterodactyl URL**: Your panel's URL (e.g., `https://panel.example.com`)
- **Pterodactyl API Key**: Panel → Account → API Credentials → Create Application API Key
- **Allowed Role IDs**: Right-click role in Discord → Copy ID (optional, leave empty for no restrictions)

### 3. Start the Bot
```bash
npm start
```

You should see:
```
✅ Bot is ready! Logged in as YourBot#1234
✅ Successfully registered slash commands!
```

## 📝 First Commands

### Create Your First Plan
```
/makeplan name:starter ram:2048 disk:10240 cpu:300
```

This creates a "starter" plan with 2GB RAM, 10GB disk, and 300% CPU.

### Create a User
```
/createuser email:user@example.com username:testuser firstname:Test lastname:User
```

Note the User ID from the response!

### Create a Server
```
/createserver name:MyFirstServer userid:1
```

A dropdown will appear - select your "starter" plan!

## 🎯 Common Commands

| What You Want | Command |
|---------------|---------|
| See all plans | `/listplans` |
| See all users | `/listusers` |
| See all servers | `/listservers` |
| See all nodes | `/listnodes` |
| Delete a plan | `/deleteplan name:starter` |
| Delete a user | `/deleteuser userid:1` |
| Delete a server | `/deleteserver serverid:1` |

## 🔧 Troubleshooting

### Bot not responding?
1. Check bot is online in Discord
2. Verify bot has "Use Slash Commands" permission
3. Wait up to 1 hour for commands to sync

### "Unauthorized" errors?
1. Make sure you're using an **Application API Key** (not Client API Key)
2. Verify the API key in `.env` is correct
3. Check panel URL has no trailing slash

### Commands not showing?
1. Kick and re-invite the bot
2. Check bot permissions in server settings
3. Restart the bot

## 📚 Next Steps

1. Read the full [README.md](README.md) for detailed documentation
2. Check [TESTING.md](TESTING.md) for comprehensive testing guide
3. Create multiple plans for different server tiers
4. Set up role restrictions for security

## 🎉 You're Ready!

Your Pterodactyl Discord Bot is now fully operational. Start managing your game servers directly from Discord!

**Need help?** Check the README.md for detailed documentation and troubleshooting.
