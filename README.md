# Pterodactyl Panel Management Discord Bot

A comprehensive Discord bot for managing Pterodactyl game server panels with user management, server creation with node selection, and customizable plan presets.

## 🌟 Features

### 👥 User Management
- **Create Users**: Add new users to your Pterodactyl panel
- **Delete Users**: Remove users from the panel
- **List Users**: View all registered users with pagination

### 🖥️ Server Management
- **Create Servers**: Deploy new game servers with:
  - Interactive plan selection menu
  - Custom resource allocation (RAM, Disk, CPU)
  - Node selection support
  - Egg and nest configuration
- **Delete Servers**: Remove servers from the panel
- **List Servers**: View all servers with detailed information
- **List Nodes**: Display all available nodes

### 📦 Plan System
- **Create Plans**: Define reusable server presets
  - Example: `/makeplan 2gb 2048 10240 300` creates a "2gb" plan
  - Includes RAM, disk, CPU, databases, backups, and allocations
- **List Plans**: View all available plans
- **Delete Plans**: Remove outdated plans
- **Interactive Selection**: When creating a server without specifying resources, users get a dropdown menu to choose from available plans

### 🔒 Role-Based Permissions
- Restrict commands to specific Discord roles
- Configurable via environment variables
- Graceful permission denied messages

## 📋 Commands

### User Management
| Command | Description | Options |
|---------|-------------|---------|
| `/createuser` | Create a new Pterodactyl user | `email`, `username`, `firstname`, `lastname` |
| `/deleteuser` | Delete a Pterodactyl user | `userid` |
| `/listusers` | List all users | `page` (optional) |

### Server Management
| Command | Description | Options |
|---------|-------------|---------|
| `/createserver` | Create a new server | `name`, `userid`, `plan` (optional), `ram`, `disk`, `cpu`, `eggid`, `nestid` |
| `/deleteserver` | Delete a server | `serverid` |
| `/listservers` | List all servers | `page` (optional) |
| `/listnodes` | List all available nodes | None |

### Plan Management
| Command | Description | Options |
|---------|-------------|---------|
| `/makeplan` | Create a server plan preset | `name`, `ram`, `disk`, `cpu`, `databases`, `backups`, `allocations` |
| `/listplans` | List all available plans | None |
| `/deleteplan` | Delete a plan | `name` |

## 🚀 Installation & Setup

### Prerequisites
- Node.js v16.11.0 or higher
- A Discord Bot Token
- Pterodactyl Panel with Application API access

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Configure Environment Variables
Edit the `.env` file with your credentials:

```env
# Discord Bot Configuration
DISCORD_BOT_TOKEN=your_discord_bot_token_here

# Pterodactyl Panel Configuration
PTERODACTYL_URL=https://your-panel.example.com
PTERODACTYL_API_KEY=your_pterodactyl_api_key_here

# Role-based Permissions (comma-separated Discord role IDs)
# Leave empty to allow all users
ALLOWED_ROLE_IDS=123456789012345678,987654321098765432

# Default Pterodactyl Settings
DEFAULT_EGG_ID=1
DEFAULT_NEST_ID=1
DEFAULT_LOCATION_ID=1
```

### Step 3: Get Discord Bot Token
1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Create a new application or select existing one
3. Go to "Bot" section
4. Copy the token and paste it in `.env`
5. Enable these Privileged Gateway Intents:
   - Server Members Intent (if needed)
   - Message Content Intent (if needed)

### Step 4: Get Pterodactyl API Key
1. Log in to your Pterodactyl panel as an administrator
2. Go to Account Settings → API Credentials
3. Create a new **Application API Key**
4. Copy the key and paste it in `.env`

**Important**: You need an **Application API Key**, not a Client API Key!

### Step 5: Configure Role Permissions (Optional)
1. Right-click on a role in Discord (with Developer Mode enabled)
2. Click "Copy ID"
3. Add the role ID(s) to `ALLOWED_ROLE_IDS` in `.env`
4. Multiple roles: separate with commas (no spaces)
5. Leave empty to allow all users

### Step 6: Invite Bot to Your Server
Generate an invite link with these permissions:
- Send Messages
- Use Slash Commands
- Embed Links
- Read Message History

Invite URL format:
```
https://discord.com/api/oauth2/authorize?client_id=YOUR_CLIENT_ID&permissions=277025508352&scope=bot%20applications.commands
```

Replace `YOUR_CLIENT_ID` with your bot's client ID from the Discord Developer Portal.

### Step 7: Run the Bot
```bash
node index.js
```

You should see:
```
✅ Bot is ready! Logged in as YourBotName#1234
🤖 Bot is in X servers
✅ Successfully registered slash commands!
```

## 📖 Usage Examples

### Creating a Plan
```
/makeplan name:2gb ram:2048 disk:10240 cpu:300 databases:1 backups:1 allocations:1
```

This creates a plan named "2gb" with:
- 2GB RAM (2048 MB)
- 10GB Disk (10240 MB)
- 300% CPU
- 1 Database
- 1 Backup slot
- 1 Allocation

### Creating a Server with Plan Selection
```
/createserver name:MyGameServer userid:1
```

The bot will show a dropdown menu with all available plans. Select one, and the server will be created with those specifications.

### Creating a Server with Specific Plan
```
/createserver name:MyGameServer userid:1 plan:2gb
```

### Creating a Server with Custom Resources
```
/createserver name:MyGameServer userid:1 ram:4096 disk:20480 cpu:400
```

### Creating a User
```
/createuser email:user@example.com username:johndoe firstname:John lastname:Doe
```

### Listing Resources
```
/listusers
/listservers
/listplans
/listnodes
```

## 🗂️ Project Structure

```
/vercel/sandbox/
├── index.js                    # Main bot file
├── config/
│   └── pterodactyl.js         # Configuration loader
├── commands/
│   ├── user.js                # User management commands
│   ├── server.js              # Server management commands
│   └── plan.js                # Plan management commands
├── utils/
│   ├── pterodactyl-api.js     # Pterodactyl API wrapper
│   ├── database.js            # Plan storage (quick.db)
│   └── permissions.js         # Role-based permission checker
├── package.json
├── .env                       # Environment variables
└── README.md
```

## 🔧 Configuration Details

### Pterodactyl API Settings

**DEFAULT_EGG_ID**: The default egg to use when creating servers
- Find egg IDs in your panel: Admin → Nests → Select Nest → View Eggs
- Common examples: Minecraft Java (1), Node.js (15), Python (18)

**DEFAULT_NEST_ID**: The default nest (game type category)
- Find nest IDs in your panel: Admin → Nests
- Common examples: Minecraft (1), Source Engine (2), Voice Servers (3)

**DEFAULT_LOCATION_ID**: The default location for server deployment
- Find location IDs in your panel: Admin → Locations
- Usually starts at 1

### Role Permissions

To find Discord role IDs:
1. Enable Developer Mode in Discord (User Settings → Advanced → Developer Mode)
2. Right-click on a role in Server Settings → Roles
3. Click "Copy ID"

Example configuration:
```env
# Allow only "Admin" and "Moderator" roles
ALLOWED_ROLE_IDS=123456789012345678,987654321098765432

# Allow all users (leave empty)
ALLOWED_ROLE_IDS=
```

## 🛠️ Troubleshooting

### "Invalid Token" Error
- Verify your Discord bot token in `.env`
- Ensure no spaces around the `=` sign
- Don't use quotes around the token

### "Unauthorized" or "403" Errors
- Check that you're using an **Application API Key**, not a Client API Key
- Verify the API key has admin permissions
- Ensure the panel URL is correct (no trailing slash)

### Commands Not Appearing
- Wait up to 1 hour for global commands to sync
- Try kicking and re-inviting the bot
- Check bot has "Use Slash Commands" permission

### "No Permission" Messages
- Verify your Discord role ID is in `ALLOWED_ROLE_IDS`
- Check that role IDs are comma-separated with no spaces
- Leave `ALLOWED_ROLE_IDS` empty to allow all users

### Server Creation Fails
- Verify `DEFAULT_EGG_ID`, `DEFAULT_NEST_ID`, and `DEFAULT_LOCATION_ID` are correct
- Check that the user ID exists in Pterodactyl
- Ensure the panel has available resources
- Check Pterodactyl panel logs for detailed errors

### Plan Selection Not Working
- Create at least one plan with `/makeplan`
- Use `/listplans` to verify plans exist
- Ensure you're not providing manual RAM/disk/CPU when you want plan selection

## 🔐 Security Best Practices

1. **Never share your `.env` file** - It contains sensitive credentials
2. **Use role restrictions** - Limit who can manage your panel
3. **Regularly rotate API keys** - Change your Pterodactyl API key periodically
4. **Monitor bot activity** - Check logs for suspicious commands
5. **Keep dependencies updated** - Run `npm update` regularly

## 📊 Database

Plans are stored locally using `quick.db` in a SQLite database file (`json.sqlite`). This file is automatically created when you run the bot for the first time.

**Backup your plans**: Copy the `json.sqlite` file to back up your plan configurations.

## 🚀 Hosting Options

### Local Hosting
```bash
node index.js
```
Requires your computer to stay online.

### VPS/Cloud Hosting
1. Upload files to your server
2. Install Node.js and dependencies
3. Set up environment variables
4. Use a process manager like PM2:
```bash
npm install -g pm2
pm2 start index.js --name pterodactyl-bot
pm2 save
pm2 startup
```

### Docker (Optional)
Create a `Dockerfile`:
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
CMD ["node", "index.js"]
```

Build and run:
```bash
docker build -t pterodactyl-bot .
docker run -d --env-file .env pterodactyl-bot
```

## 📝 License

This project is open source and available under the MIT License.

## 🤝 Support

If you encounter issues:
1. Check the console for error messages
2. Verify your `.env` configuration
3. Ensure all dependencies are installed
4. Check Pterodactyl panel API status
5. Review Discord bot permissions

## 🎯 Roadmap

Future features planned:
- [ ] Server suspension/unsuspension
- [ ] Resource usage monitoring
- [ ] Backup management
- [ ] Database management
- [ ] Allocation management
- [ ] Bulk operations
- [ ] Scheduled tasks
- [ ] Webhook notifications

## 🙏 Credits

Built with:
- [discord.js](https://discord.js.org/) - Discord API wrapper
- [axios](https://axios-http.com/) - HTTP client
- [quick.db](https://www.npmjs.com/package/quick.db) - Simple database
- [dotenv](https://www.npmjs.com/package/dotenv) - Environment variable management
