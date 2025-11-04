const config = require('../config/pterodactyl');

function hasPermission(interaction) {
    // If no roles are configured, allow all
    if (!config.allowedRoles || config.allowedRoles.length === 0) {
        return true;
    }

    // Check if user has any of the allowed roles
    const memberRoles = interaction.member.roles.cache.map(role => role.id);
    return config.allowedRoles.some(roleId => memberRoles.includes(roleId.trim()));
}

function checkPermission(interaction) {
    if (!hasPermission(interaction)) {
        interaction.reply({
            content: '❌ You do not have permission to use this command.',
            ephemeral: true
        });
        return false;
    }
    return true;
}

module.exports = {
    hasPermission,
    checkPermission
};
