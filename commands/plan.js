const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const planDB = require('../utils/database');
const { checkPermission } = require('../utils/permissions');

module.exports = {
    makePlan: new SlashCommandBuilder()
        .setName('makeplan')
        .setDescription('Create a new server plan preset')
        .addStringOption(option =>
            option.setName('name')
                .setDescription('Plan name (e.g., "2gb", "starter", "premium")')
                .setRequired(true))
        .addIntegerOption(option =>
            option.setName('ram')
                .setDescription('RAM in MB (e.g., 2048 for 2GB)')
                .setRequired(true)
                .setMinValue(128))
        .addIntegerOption(option =>
            option.setName('disk')
                .setDescription('Disk space in MB (e.g., 10240 for 10GB)')
                .setRequired(true)
                .setMinValue(512))
        .addIntegerOption(option =>
            option.setName('cpu')
                .setDescription('CPU limit in % (e.g., 300 for 300%)')
                .setRequired(true)
                .setMinValue(50))
        .addIntegerOption(option =>
            option.setName('databases')
                .setDescription('Number of databases (default: 1)')
                .setRequired(false)
                .setMinValue(0))
        .addIntegerOption(option =>
            option.setName('backups')
                .setDescription('Number of backups (default: 1)')
                .setRequired(false)
                .setMinValue(0))
        .addIntegerOption(option =>
            option.setName('allocations')
                .setDescription('Number of allocations (default: 1)')
                .setRequired(false)
                .setMinValue(1)),

    listPlans: new SlashCommandBuilder()
        .setName('listplans')
        .setDescription('List all available server plans'),

    deletePlan: new SlashCommandBuilder()
        .setName('deleteplan')
        .setDescription('Delete a server plan')
        .addStringOption(option =>
            option.setName('name')
                .setDescription('Plan name to delete')
                .setRequired(true)),

    async handleMakePlan(interaction) {
        if (!checkPermission(interaction)) return;

        await interaction.deferReply();

        const name = interaction.options.getString('name');
        const ram = interaction.options.getInteger('ram');
        const disk = interaction.options.getInteger('disk');
        const cpu = interaction.options.getInteger('cpu');
        const databases = interaction.options.getInteger('databases') || 1;
        const backups = interaction.options.getInteger('backups') || 1;
        const allocations = interaction.options.getInteger('allocations') || 1;

        const result = await planDB.createPlan(name, ram, disk, cpu, databases, backups, allocations);

        if (result.success) {
            const plan = result.plan;
            const embed = new EmbedBuilder()
                .setColor('#00FF00')
                .setTitle('✅ Plan Created Successfully')
                .addFields(
                    { name: 'Plan Name', value: plan.name, inline: true },
                    { name: 'RAM', value: `${plan.ram} MB`, inline: true },
                    { name: 'Disk', value: `${plan.disk} MB`, inline: true },
                    { name: 'CPU', value: `${plan.cpu}%`, inline: true },
                    { name: 'Databases', value: `${plan.databases}`, inline: true },
                    { name: 'Backups', value: `${plan.backups}`, inline: true },
                    { name: 'Allocations', value: `${plan.allocations}`, inline: true }
                )
                .setTimestamp();

            await interaction.editReply({ embeds: [embed] });
        } else {
            await interaction.editReply({
                content: `❌ Failed to create plan: ${result.error}`
            });
        }
    },

    async handleListPlans(interaction) {
        if (!checkPermission(interaction)) return;

        await interaction.deferReply();

        const plans = await planDB.getAllPlans();
        const planList = Object.values(plans);

        if (planList.length === 0) {
            await interaction.editReply({ content: '📭 No plans found. Create one with `/makeplan`!' });
            return;
        }

        const embed = new EmbedBuilder()
            .setColor('#0099FF')
            .setTitle('📋 Available Server Plans')
            .setDescription(`Total Plans: ${planList.length}`)
            .setTimestamp();

        planList.forEach(plan => {
            embed.addFields({
                name: `📦 ${plan.name}`,
                value: `RAM: ${plan.ram} MB | Disk: ${plan.disk} MB | CPU: ${plan.cpu}%\nDatabases: ${plan.databases} | Backups: ${plan.backups} | Allocations: ${plan.allocations}`,
                inline: false
            });
        });

        await interaction.editReply({ embeds: [embed] });
    },

    async handleDeletePlan(interaction) {
        if (!checkPermission(interaction)) return;

        await interaction.deferReply();

        const name = interaction.options.getString('name');

        const result = await planDB.deletePlan(name);

        if (result.success) {
            const embed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle('✅ Plan Deleted Successfully')
                .setDescription(`Plan "${name}" has been deleted.`)
                .setTimestamp();

            await interaction.editReply({ embeds: [embed] });
        } else {
            await interaction.editReply({
                content: `❌ Failed to delete plan: ${result.error}`
            });
        }
    }
};
