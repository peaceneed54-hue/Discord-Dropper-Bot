const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder } = require('discord.js');
const pterodactylAPI = require('../utils/pterodactyl-api');
const planDB = require('../utils/database');
const { checkPermission } = require('../utils/permissions');
const config = require('../config/pterodactyl');

module.exports = {
    createServer: new SlashCommandBuilder()
        .setName('createserver')
        .setDescription('Create a new Pterodactyl server')
        .addStringOption(option =>
            option.setName('name')
                .setDescription('Server name')
                .setRequired(true))
        .addIntegerOption(option =>
            option.setName('userid')
                .setDescription('User ID who will own the server')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('plan')
                .setDescription('Plan name (optional - will show selector if not provided)')
                .setRequired(false))
        .addIntegerOption(option =>
            option.setName('ram')
                .setDescription('RAM in MB (overrides plan)')
                .setRequired(false))
        .addIntegerOption(option =>
            option.setName('disk')
                .setDescription('Disk in MB (overrides plan)')
                .setRequired(false))
        .addIntegerOption(option =>
            option.setName('cpu')
                .setDescription('CPU in % (overrides plan)')
                .setRequired(false))
        .addIntegerOption(option =>
            option.setName('eggid')
                .setDescription('Egg ID (default from config)')
                .setRequired(false))
        .addIntegerOption(option =>
            option.setName('nestid')
                .setDescription('Nest ID (default from config)')
                .setRequired(false)),

    deleteServer: new SlashCommandBuilder()
        .setName('deleteserver')
        .setDescription('Delete a Pterodactyl server')
        .addIntegerOption(option =>
            option.setName('serverid')
                .setDescription('Server ID to delete')
                .setRequired(true)),

    listServers: new SlashCommandBuilder()
        .setName('listservers')
        .setDescription('List all Pterodactyl servers')
        .addIntegerOption(option =>
            option.setName('page')
                .setDescription('Page number')
                .setRequired(false)),

    listNodes: new SlashCommandBuilder()
        .setName('listnodes')
        .setDescription('List all available nodes'),

    async handleCreateServer(interaction) {
        if (!checkPermission(interaction)) return;

        const name = interaction.options.getString('name');
        const userId = interaction.options.getInteger('userid');
        const planName = interaction.options.getString('plan');
        let ram = interaction.options.getInteger('ram');
        let disk = interaction.options.getInteger('disk');
        let cpu = interaction.options.getInteger('cpu');
        const eggId = interaction.options.getInteger('eggid') || config.defaultEgg;
        const nestId = interaction.options.getInteger('nestid') || config.defaultNest;

        // If no plan and no manual specs, show plan selector
        if (!planName && !ram && !disk && !cpu) {
            const plans = await planDB.getAllPlans();
            const planList = Object.values(plans);

            if (planList.length === 0) {
                await interaction.reply({
                    content: '❌ No plans available and no manual specs provided. Create a plan with `/makeplan` or provide RAM, disk, and CPU values.',
                    ephemeral: true
                });
                return;
            }

            // Create select menu for plans
            const options = planList.map(plan => ({
                label: plan.name,
                description: `RAM: ${plan.ram}MB | Disk: ${plan.disk}MB | CPU: ${plan.cpu}%`,
                value: plan.name.toLowerCase()
            }));

            const selectMenu = new StringSelectMenuBuilder()
                .setCustomId(`select_plan_${interaction.id}`)
                .setPlaceholder('Choose a server plan')
                .addOptions(options);

            const row = new ActionRowBuilder().addComponents(selectMenu);

            await interaction.reply({
                content: '📦 Please select a plan for your server:',
                components: [row],
                ephemeral: true
            });

            // Wait for selection
            const filter = i => i.customId === `select_plan_${interaction.id}` && i.user.id === interaction.user.id;
            
            try {
                const selection = await interaction.channel.awaitMessageComponent({ 
                    filter, 
                    time: 60000 
                });

                const selectedPlanName = selection.values[0];
                const selectedPlan = await planDB.getPlan(selectedPlanName);

                if (!selectedPlan) {
                    await selection.update({
                        content: '❌ Selected plan not found.',
                        components: []
                    });
                    return;
                }

                ram = selectedPlan.ram;
                disk = selectedPlan.disk;
                cpu = selectedPlan.cpu;

                await selection.update({
                    content: `✅ Selected plan: **${selectedPlan.name}**\n⏳ Creating server...`,
                    components: []
                });

                // Create server with selected plan
                await this.createServerWithSpecs(selection, name, userId, ram, disk, cpu, eggId, nestId, config.defaultLocation);

            } catch (error) {
                await interaction.editReply({
                    content: '❌ Plan selection timed out.',
                    components: []
                });
            }

            return;
        }

        // If plan name provided, load plan specs
        if (planName && (!ram || !disk || !cpu)) {
            const plan = await planDB.getPlan(planName);
            
            if (!plan) {
                await interaction.reply({
                    content: `❌ Plan "${planName}" not found. Use \`/listplans\` to see available plans.`,
                    ephemeral: true
                });
                return;
            }

            // Use plan specs, but allow overrides
            ram = ram || plan.ram;
            disk = disk || plan.disk;
            cpu = cpu || plan.cpu;
        }

        // Validate we have all required specs
        if (!ram || !disk || !cpu) {
            await interaction.reply({
                content: '❌ Please provide either a plan name or all of: RAM, disk, and CPU.',
                ephemeral: true
            });
            return;
        }

        await interaction.deferReply();
        await this.createServerWithSpecs(interaction, name, userId, ram, disk, cpu, eggId, nestId, config.defaultLocation);
    },

    async createServerWithSpecs(interaction, name, userId, ram, disk, cpu, eggId, nestId, locationId) {
        const result = await pterodactylAPI.createServer(
            name, 
            userId, 
            ram, 
            disk, 
            cpu, 
            eggId, 
            nestId, 
            locationId
        );

        if (result.success) {
            const server = result.data.attributes;
            const embed = new EmbedBuilder()
                .setColor('#00FF00')
                .setTitle('✅ Server Created Successfully')
                .addFields(
                    { name: 'Server ID', value: `${server.id}`, inline: true },
                    { name: 'Name', value: server.name, inline: true },
                    { name: 'UUID', value: server.uuid, inline: false },
                    { name: 'RAM', value: `${server.limits.memory} MB`, inline: true },
                    { name: 'Disk', value: `${server.limits.disk} MB`, inline: true },
                    { name: 'CPU', value: `${server.limits.cpu}%`, inline: true }
                )
                .setTimestamp();

            await interaction.editReply({ embeds: [embed] });
        } else {
            const errorMsg = typeof result.error === 'object' 
                ? JSON.stringify(result.error, null, 2) 
                : result.error;

            await interaction.editReply({
                content: `❌ Failed to create server:\n\`\`\`${errorMsg}\`\`\``
            });
        }
    },

    async handleDeleteServer(interaction) {
        if (!checkPermission(interaction)) return;

        await interaction.deferReply();

        const serverId = interaction.options.getInteger('serverid');

        const result = await pterodactylAPI.deleteServer(serverId);

        if (result.success) {
            const embed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle('✅ Server Deleted Successfully')
                .setDescription(`Server ID: ${serverId} has been deleted.`)
                .setTimestamp();

            await interaction.editReply({ embeds: [embed] });
        } else {
            const errorMsg = typeof result.error === 'object' 
                ? JSON.stringify(result.error, null, 2) 
                : result.error;

            await interaction.editReply({
                content: `❌ Failed to delete server:\n\`\`\`${errorMsg}\`\`\``
            });
        }
    },

    async handleListServers(interaction) {
        if (!checkPermission(interaction)) return;

        await interaction.deferReply();

        const page = interaction.options.getInteger('page') || 1;

        const result = await pterodactylAPI.listServers(page);

        if (result.success) {
            const servers = result.data.data;
            const meta = result.data.meta.pagination;

            if (servers.length === 0) {
                await interaction.editReply({ content: '📭 No servers found.' });
                return;
            }

            const embed = new EmbedBuilder()
                .setColor('#0099FF')
                .setTitle('🖥️ Pterodactyl Servers')
                .setDescription(`Page ${meta.current_page} of ${meta.total_pages}`)
                .setFooter({ text: `Total Servers: ${meta.total}` })
                .setTimestamp();

            servers.slice(0, 10).forEach(server => {
                const s = server.attributes;
                embed.addFields({
                    name: `${s.name} (ID: ${s.id})`,
                    value: `UUID: ${s.uuid}\nRAM: ${s.limits.memory}MB | Disk: ${s.limits.disk}MB | CPU: ${s.limits.cpu}%`,
                    inline: false
                });
            });

            await interaction.editReply({ embeds: [embed] });
        } else {
            const errorMsg = typeof result.error === 'object' 
                ? JSON.stringify(result.error, null, 2) 
                : result.error;

            await interaction.editReply({
                content: `❌ Failed to list servers:\n\`\`\`${errorMsg}\`\`\``
            });
        }
    },

    async handleListNodes(interaction) {
        if (!checkPermission(interaction)) return;

        await interaction.deferReply();

        const result = await pterodactylAPI.listNodes();

        if (result.success) {
            const nodes = result.data.data;

            if (nodes.length === 0) {
                await interaction.editReply({ content: '📭 No nodes found.' });
                return;
            }

            const embed = new EmbedBuilder()
                .setColor('#0099FF')
                .setTitle('🌐 Available Nodes')
                .setDescription(`Total Nodes: ${nodes.length}`)
                .setTimestamp();

            nodes.forEach(node => {
                const n = node.attributes;
                embed.addFields({
                    name: `${n.name} (ID: ${n.id})`,
                    value: `Location: ${n.location_id}\nFQDN: ${n.fqdn}\nRAM: ${n.memory}MB | Disk: ${n.disk}MB`,
                    inline: false
                });
            });

            await interaction.editReply({ embeds: [embed] });
        } else {
            const errorMsg = typeof result.error === 'object' 
                ? JSON.stringify(result.error, null, 2) 
                : result.error;

            await interaction.editReply({
                content: `❌ Failed to list nodes:\n\`\`\`${errorMsg}\`\`\``
            });
        }
    }
};
