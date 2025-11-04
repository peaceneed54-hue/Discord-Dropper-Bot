require('dotenv').config();

module.exports = {
    panelUrl: process.env.PTERODACTYL_URL,
    apiKey: process.env.PTERODACTYL_API_KEY,
    allowedRoles: process.env.ALLOWED_ROLE_IDS ? process.env.ALLOWED_ROLE_IDS.split(',') : [],
    defaultEgg: process.env.DEFAULT_EGG_ID || '1',
    defaultNest: process.env.DEFAULT_NEST_ID || '1',
    defaultLocation: process.env.DEFAULT_LOCATION_ID || '1'
};
