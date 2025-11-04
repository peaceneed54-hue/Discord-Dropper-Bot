# Complete Setup Guide

Step-by-step guide to set up your Pterodactyl Discord Bot from scratch.

## 📋 Prerequisites Checklist

Before you begin, make sure you have:

- [ ] Node.js v16.11.0 or higher installed
- [ ] A Discord account with server admin permissions
- [ ] A Pterodactyl panel with admin access
- [ ] Basic knowledge of Discord and command line

## 🔧 Step-by-Step Setup

### Step 1: Verify Node.js Installation

```bash
node --version
```

Should show v16.11.0 or higher. If not, download from [nodejs.org](https://nodejs.org/)

### Step 2: Install Dependencies

Dependencies are already installed, but if needed:

```bash
npm install
```

This installs:
- `discord.js` - Discord API wrapper
- `axios` - HTTP client for Pterodactyl API
- `quick.db` - Local database for plans
- `dotenv` - Environment variable management

### Step 3: Create Discord Bot

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Click "New Application"
3. Give it a name (e.g., "Pterodactyl Manager")
4. Go to "Bot" section in the left sidebar
5. Click "Add Bot" → "Yes, do it!"
6. Under "Token", click "Copy" to copy your bot token
7. **Save this token** - you'll need it for the `.env` file

**Important Bot Settings:**
- Under "Privileged Gateway Intents":
  - ✅ Server Members Intent (optional, for role checking)
  - ✅ Message Content Intent (optional)

### Step 4: Invite Bot to Your Server

1. In Discord Developer Portal, go to "OAuth2" → "URL Generator"
2. Select scopes:
   - ✅ `bot`
   - ✅ `applications.commands`
3. Select bot permissions:
   - ✅ Send Messages
   - ✅ Embed Links
   - ✅ Read Message History
   - ✅ Use Slash Commands
4. Copy the generated URL at the bottom
5. Open the URL in your browser
6. Select your server and authorize

### Step 5: Get Pterodactyl API Key

1. Log in to your Pterodactyl panel as an administrator
2. Click your username in the top right
3. Go to "Account" → "API Credentials"
4. Click "Create API Key"
5. **Important:** Select "Application API Key" (NOT Client API Key)
6. Give it a description (e.g., "Discord Bot")
7. Click "Create"
8. **Copy the key immediately** - it won't be shown again!

### Step 6: Configure Environment Variables

Edit the `.env` file in the project root:

```env
# Discord Bot Configuration
DISCORD_BOT_TOKEN=YOUR_BOT_TOKEN_HERE

# Pterodactyl Panel Configuration
PTERODACTYL_URL=https://panel.example.com
PTERODACTYL_API_KEY=YOUR_API_KEY_HERE

# Role-based Permissions (optional)
ALLOWED_ROLE_IDS=

# Default Pterodactyl Settings
DEFAULT_EGG_ID=1
DEFAULT_NEST_ID=1
DEFAULT_LOCATION_ID=1
```

**Replace:**
- `YOUR_BOT_TOKEN_HERE` with your Discord bot token from Step 3
- `https://panel.example.com` with your actual panel URL (no trailing slash!)
- `YOUR_API_KEY_HERE` with your Pterodactyl API key from Step 5

### Step 7: Configure Role Permissions (Optional)

To restrict commands to specific roles:

1. In Discord, enable Developer Mode:
   - User Settings → Advanced → Developer Mode (toggle ON)
2. Right-click on a role in Server Settings → Roles
3. Click "Copy ID"
4. Add the role ID to `.env`:

```env
# Single role
ALLOWED_ROLE_IDS=123456789012345678

# Multiple roles (comma-separated, no spaces)
ALLOWED_ROLE_IDS=123456789012345678,987654321098765432
```

**Leave empty to allow all users:**
```env
ALLOWED_ROLE_IDS=
```

### Step 8: Configure Pterodactyl Defaults

Find your default IDs in the Pterodactyl panel:

**Egg ID:**
1. Admin → Nests
2. Click on a nest (e.g., "Minecraft")
3. Click on an egg (e.g., "Vanilla Minecraft")
4. Look at the URL: `/admin/nests/egg/1` - the number is the Egg ID

**Nest ID:**
1. Admin → Nests
2. Look at the URL when viewing a nest: `/admin/nests/view/1` - the number is the Nest ID

**Location ID:**
1. Admin → Locations
2. The ID is shown in the locations list

Update `.env`:
```env
DEFAULT_EGG_ID=1
DEFAULT_NEST_ID=1
DEFAULT_LOCATION_ID=1
```

### Step 9: Start the Bot

```bash
npm start
```

Or:
```bash
node index.js
```

**Expected Output:**
```
✅ Bot is ready! Logged in as YourBot#1234
🤖 Bot is in 1 servers
🔄 Registering slash commands...
✅ Successfully registered slash commands!

📋 Available Commands:
  User Management:
    /createuser - Create a new Pterodactyl user
    /deleteuser - Delete a Pterodactyl user
    /listusers - List all users
  ...
```

### Step 10: Test the Bot

In your Discord server, try these commands:

1. **Create a plan:**
   ```
   /makeplan name:test ram:1024 disk:5120 cpu:200
   ```

2. **List plans:**
   ```
   /listplans
   ```

3. **List nodes:**
   ```
   /listnodes
   ```

If these work, your bot is fully operational! 🎉

## 🔍 Troubleshooting

### Problem: "DISCORD_BOT_TOKEN environment variable is not set!"

**Solution:**
- Check that `.env` file exists in the project root
- Verify the token is on the line: `DISCORD_BOT_TOKEN=your_token_here`
- No spaces around the `=` sign
- No quotes around the token

### Problem: "Invalid Token" error

**Solution:**
- Regenerate your bot token in Discord Developer Portal
- Copy the new token to `.env`
- Restart the bot

### Problem: Commands don't appear in Discord

**Solution:**
- Wait up to 1 hour for global commands to sync
- Try kicking and re-inviting the bot
- Check bot has "Use Slash Commands" permission
- Restart the bot

### Problem: "Unauthorized" or "403" errors when using commands

**Solution:**
- Verify you're using an **Application API Key**, not a Client API Key
- Check the API key is correct in `.env`
- Ensure the panel URL is correct (no trailing slash)
- Verify the API key has admin permissions

### Problem: "You do not have permission to use this command"

**Solution:**
- Check your Discord role ID is in `ALLOWED_ROLE_IDS`
- Verify role IDs are comma-separated with no spaces
- Leave `ALLOWED_ROLE_IDS` empty to allow all users
- Restart the bot after changing `.env`

### Problem: Server creation fails

**Solution:**
- Verify `DEFAULT_EGG_ID`, `DEFAULT_NEST_ID`, and `DEFAULT_LOCATION_ID` are correct
- Check that the user ID exists in Pterodactyl
- Ensure the panel has available resources
- Check Pterodactyl panel logs for detailed errors

### Problem: Plan selection doesn't work

**Solution:**
- Create at least one plan with `/makeplan`
- Use `/listplans` to verify plans exist
- Don't provide manual RAM/disk/CPU when you want plan selection

## 🎯 First Steps After Setup

### 1. Create Your Plans

Create plans for different server tiers:

```bash
# Starter plan
/makeplan name:starter ram:1024 disk:5120 cpu:200

# Standard plan
/makeplan name:2gb ram:2048 disk:10240 cpu:300

# Premium plan
/makeplan name:premium ram:4096 disk:20480 cpu:400 databases:3 backups:5
```

### 2. Test User Creation

```bash
/createuser email:test@example.com username:testuser firstname:Test lastname:User
```

Note the User ID from the response!

### 3. Test Server Creation

```bash
/createserver name:TestServer userid:1
```

Select a plan from the dropdown menu.

### 4. Verify in Pterodactyl Panel

1. Log in to your Pterodactyl panel
2. Check that the user was created
3. Check that the server was created
4. Verify the server has the correct resources

### 5. Clean Up Test Resources

```bash
/deleteserver serverid:1
/deleteuser userid:1
```

## 📚 Next Steps

Now that your bot is set up:

1. **Read the documentation:**
   - [README.md](README.md) - Complete feature documentation
   - [QUICKSTART.md](QUICKSTART.md) - Quick reference guide
   - [FEATURES.md](FEATURES.md) - Detailed feature list
   - [TESTING.md](TESTING.md) - Testing guide

2. **Configure for production:**
   - Set up proper role restrictions
   - Create your plan library
   - Configure default settings
   - Set up monitoring

3. **Deploy to production:**
   - Use a process manager (PM2)
   - Set up automatic restarts
   - Configure logging
   - Back up your database

## 🚀 Production Deployment

### Using PM2 (Recommended)

```bash
# Install PM2 globally
npm install -g pm2

# Start the bot
pm2 start index.js --name pterodactyl-bot

# Save the process list
pm2 save

# Set up auto-start on system boot
pm2 startup
```

**PM2 Commands:**
```bash
pm2 status              # Check bot status
pm2 logs pterodactyl-bot  # View logs
pm2 restart pterodactyl-bot  # Restart bot
pm2 stop pterodactyl-bot     # Stop bot
```

### Using systemd (Linux)

Create `/etc/systemd/system/pterodactyl-bot.service`:

```ini
[Unit]
Description=Pterodactyl Discord Bot
After=network.target

[Service]
Type=simple
User=your-user
WorkingDirectory=/path/to/bot
ExecStart=/usr/bin/node index.js
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

Enable and start:
```bash
sudo systemctl enable pterodactyl-bot
sudo systemctl start pterodactyl-bot
sudo systemctl status pterodactyl-bot
```

### Using Docker

Create `Dockerfile`:

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
CMD ["node", "index.js"]
```

Build and run:
```bash
docker build -t pterodactyl-bot .
docker run -d --name pterodactyl-bot --env-file .env pterodactyl-bot
```

## 🔐 Security Best Practices

1. **Never commit `.env` file to version control**
   - Add `.env` to `.gitignore`
   - Use `.env.example` as a template

2. **Rotate API keys regularly**
   - Change Pterodactyl API key every 3-6 months
   - Update `.env` and restart bot

3. **Use role restrictions**
   - Limit commands to trusted roles
   - Regularly audit role members

4. **Keep dependencies updated**
   ```bash
   npm update
   npm audit fix
   ```

5. **Monitor bot activity**
   - Check logs regularly
   - Watch for suspicious commands
   - Set up alerts for errors

6. **Back up your database**
   ```bash
   cp json.sqlite json.sqlite.backup
   ```

## 📊 Monitoring

### Check Bot Status

```bash
# If using PM2
pm2 status

# If using systemd
sudo systemctl status pterodactyl-bot

# If running directly
ps aux | grep node
```

### View Logs

```bash
# If using PM2
pm2 logs pterodactyl-bot

# If using systemd
sudo journalctl -u pterodactyl-bot -f

# If running directly
# Logs appear in the terminal
```

## 🎉 Setup Complete!

Your Pterodactyl Discord Bot is now fully configured and ready to use!

**Quick Reference:**
- Configuration: `.env` file
- Start bot: `npm start` or `node index.js`
- View commands: Type `/` in Discord
- Documentation: See README.md

**Need Help?**
- Check [TROUBLESHOOTING](#-troubleshooting) section above
- Review [README.md](README.md) for detailed documentation
- Check [TESTING.md](TESTING.md) for test cases

**Enjoy managing your Pterodactyl panel from Discord! 🚀**
