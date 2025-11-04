require('dotenv').config();
const { Client, GatewayIntentBits } = require('discord.js');
const userCommands = require('./commands/user');
const serverCommands = require('./commands/server');
const planCommands = require('./commands/plan');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages
    ]
});

client.once('ready', async () => {
    console.log(`✅ Bot is ready! Logged in as ${client.user.tag}`);
    console.log(`🤖 Bot is in ${client.guilds.cache.size} servers`);
    
    try {
        console.log('🔄 Registering slash commands...');
        
        const commands = [
            // User commands
            userCommands.createUser,
            userCommands.deleteUser,
            userCommands.listUsers,
            
            // Server commands
            serverCommands.createServer,
            serverCommands.deleteServer,
            serverCommands.listServers,
            serverCommands.listNodes,
            
            // Plan commands
            planCommands.makePlan,
            planCommands.listPlans,
            planCommands.deletePlan
        ];
        
        await client.application.commands.set(commands);
        
        console.log('✅ Successfully registered slash commands!');
        console.log('\n📋 Available Commands:');
        console.log('  User Management:');
        console.log('    /createuser - Create a new Pterodactyl user');
        console.log('    /deleteuser - Delete a Pterodactyl user');
        console.log('    /listusers - List all users');
        console.log('\n  Server Management:');
        console.log('    /createserver - Create a new server (with plan selection)');
        console.log('    /deleteserver - Delete a server');
        console.log('    /listservers - List all servers');
        console.log('    /listnodes - List all available nodes');
        console.log('\n  Plan Management:');
        console.log('    /makeplan - Create a server plan preset');
        console.log('    /listplans - List all available plans');
        console.log('    /deleteplan - Delete a plan');
        console.log('\n⚙️  Configuration:');
        console.log(`    Panel URL: ${process.env.PTERODACTYL_URL || 'NOT SET'}`);
        console.log(`    API Key: ${process.env.PTERODACTYL_API_KEY ? '✓ Set' : '✗ NOT SET'}`);
        console.log(`    Allowed Roles: ${process.env.ALLOWED_ROLE_IDS || 'ALL (No restrictions)'}`);
    } catch (error) {
        console.error('❌ Error registering slash commands:', error);
    }
});

client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand() && !interaction.isStringSelectMenu()) return;

    try {
        // Handle select menu interactions (for plan selection)
        if (interaction.isStringSelectMenu()) {
            // These are handled within the command handlers
            return;
        }

        // Handle slash commands
        switch (interaction.commandName) {
            // User commands
            case 'createuser':
                await userCommands.handleCreateUser(interaction);
                break;
            case 'deleteuser':
                await userCommands.handleDeleteUser(interaction);
                break;
            case 'listusers':
                await userCommands.handleListUsers(interaction);
                break;

            // Server commands
            case 'createserver':
                await serverCommands.handleCreateServer(interaction);
                break;
            case 'deleteserver':
                await serverCommands.handleDeleteServer(interaction);
                break;
            case 'listservers':
                await serverCommands.handleListServers(interaction);
                break;
            case 'listnodes':
                await serverCommands.handleListNodes(interaction);
                break;

            // Plan commands
            case 'makeplan':
                await planCommands.handleMakePlan(interaction);
                break;
            case 'listplans':
                await planCommands.handleListPlans(interaction);
                break;
            case 'deleteplan':
                await planCommands.handleDeletePlan(interaction);
                break;

            default:
                await interaction.reply({
                    content: '❌ Unknown command.',
                    ephemeral: true
                });
        }
    } catch (error) {
        console.error('Error handling interaction:', error);
        
        const errorMessage = {
            content: '❌ An error occurred while processing your command.',
            ephemeral: true
        };

        if (interaction.deferred || interaction.replied) {
            await interaction.editReply(errorMessage);
        } else {
            await interaction.reply(errorMessage);
        }
    }
});

// Login with bot token
const token = process.env.DISCORD_BOT_TOKEN;
if (!token) {
    console.error('❌ DISCORD_BOT_TOKEN environment variable is not set!');
    console.log('📝 Please add your Discord bot token to the .env file.');
    process.exit(1);
}

// Check Pterodactyl configuration
if (!process.env.PTERODACTYL_URL) {
    console.warn('⚠️  PTERODACTYL_URL is not set in .env file!');
}

if (!process.env.PTERODACTYL_API_KEY) {
    console.warn('⚠️  PTERODACTYL_API_KEY is not set in .env file!');
}

client.login(token);
