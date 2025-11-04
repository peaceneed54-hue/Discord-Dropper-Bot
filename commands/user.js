const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const pterodactylAPI = require('../utils/pterodactyl-api');
const { checkPermission } = require('../utils/permissions');

module.exports = {
    createUser: new SlashCommandBuilder()
        .setName('createuser')
        .setDescription('Create a new Pterodactyl user')
        .addStringOption(option =>
            option.setName('email')
                .setDescription('User email address')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('username')
                .setDescription('Username')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('firstname')
                .setDescription('First name')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('lastname')
                .setDescription('Last name')
                .setRequired(true)),

    deleteUser: new SlashCommandBuilder()
        .setName('deleteuser')
        .setDescription('Delete a Pterodactyl user')
        .addIntegerOption(option =>
            option.setName('userid')
                .setDescription('User ID to delete')
                .setRequired(true)),

    listUsers: new SlashCommandBuilder()
        .setName('listusers')
        .setDescription('List all Pterodactyl users')
        .addIntegerOption(option =>
            option.setName('page')
                .setDescription('Page number')
                .setRequired(false)),

    async handleCreateUser(interaction) {
        if (!checkPermission(interaction)) return;

        await interaction.deferReply();

        const email = interaction.options.getString('email');
        const username = interaction.options.getString('username');
        const firstName = interaction.options.getString('firstname');
        const lastName = interaction.options.getString('lastname');

        const result = await pterodactylAPI.createUser(email, username, firstName, lastName);

        if (result.success) {
            const user = result.data.attributes;
            const embed = new EmbedBuilder()
                .setColor('#00FF00')
                .setTitle('✅ User Created Successfully')
                .addFields(
                    { name: 'User ID', value: `${user.id}`, inline: true },
                    { name: 'Username', value: user.username, inline: true },
                    { name: 'Email', value: user.email, inline: true },
                    { name: 'Name', value: `${user.first_name} ${user.last_name}`, inline: true }
                )
                .setTimestamp();

            await interaction.editReply({ embeds: [embed] });
        } else {
            const errorMsg = typeof result.error === 'object' 
                ? JSON.stringify(result.error, null, 2) 
                : result.error;

            await interaction.editReply({
                content: `❌ Failed to create user:\n\`\`\`${errorMsg}\`\`\``
            });
        }
    },

    async handleDeleteUser(interaction) {
        if (!checkPermission(interaction)) return;

        await interaction.deferReply();

        const userId = interaction.options.getInteger('userid');

        const result = await pterodactylAPI.deleteUser(userId);

        if (result.success) {
            const embed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle('✅ User Deleted Successfully')
                .setDescription(`User ID: ${userId} has been deleted.`)
                .setTimestamp();

            await interaction.editReply({ embeds: [embed] });
        } else {
            const errorMsg = typeof result.error === 'object' 
                ? JSON.stringify(result.error, null, 2) 
                : result.error;

            await interaction.editReply({
                content: `❌ Failed to delete user:\n\`\`\`${errorMsg}\`\`\``
            });
        }
    },

    async handleListUsers(interaction) {
        if (!checkPermission(interaction)) return;

        await interaction.deferReply();

        const page = interaction.options.getInteger('page') || 1;

        const result = await pterodactylAPI.listUsers(page);

        if (result.success) {
            const users = result.data.data;
            const meta = result.data.meta.pagination;

            if (users.length === 0) {
                await interaction.editReply({ content: '📭 No users found.' });
                return;
            }

            const embed = new EmbedBuilder()
                .setColor('#0099FF')
                .setTitle('📋 Pterodactyl Users')
                .setDescription(`Page ${meta.current_page} of ${meta.total_pages}`)
                .setFooter({ text: `Total Users: ${meta.total}` })
                .setTimestamp();

            users.slice(0, 10).forEach(user => {
                const u = user.attributes;
                embed.addFields({
                    name: `${u.username} (ID: ${u.id})`,
                    value: `Email: ${u.email}\nName: ${u.first_name} ${u.last_name}`,
                    inline: false
                });
            });

            await interaction.editReply({ embeds: [embed] });
        } else {
            const errorMsg = typeof result.error === 'object' 
                ? JSON.stringify(result.error, null, 2) 
                : result.error;

            await interaction.editReply({
                content: `❌ Failed to list users:\n\`\`\`${errorMsg}\`\`\``
            });
        }
    }
};
