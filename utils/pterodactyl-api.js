const axios = require('axios');
const config = require('../config/pterodactyl');

class PterodactylAPI {
    constructor() {
        this.baseURL = config.panelUrl;
        this.apiKey = config.apiKey;
        
        this.client = axios.create({
            baseURL: `${this.baseURL}/api/application`,
            headers: {
                'Authorization': `Bearer ${this.apiKey}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
    }

    // User Management
    async createUser(email, username, firstName, lastName) {
        try {
            const response = await this.client.post('/users', {
                email,
                username,
                first_name: firstName,
                last_name: lastName
            });
            return { success: true, data: response.data };
        } catch (error) {
            return { 
                success: false, 
                error: error.response?.data?.errors || error.message 
            };
        }
    }

    async deleteUser(userId) {
        try {
            await this.client.delete(`/users/${userId}`);
            return { success: true };
        } catch (error) {
            return { 
                success: false, 
                error: error.response?.data?.errors || error.message 
            };
        }
    }

    async getUser(userId) {
        try {
            const response = await this.client.get(`/users/${userId}`);
            return { success: true, data: response.data };
        } catch (error) {
            return { 
                success: false, 
                error: error.response?.data?.errors || error.message 
            };
        }
    }

    async listUsers(page = 1) {
        try {
            const response = await this.client.get(`/users?page=${page}`);
            return { success: true, data: response.data };
        } catch (error) {
            return { 
                success: false, 
                error: error.response?.data?.errors || error.message 
            };
        }
    }

    // Server Management
    async createServer(name, userId, memory, disk, cpu, eggId, nestId, locationId, allocation = null) {
        try {
            const serverData = {
                name,
                user: parseInt(userId),
                egg: parseInt(eggId),
                docker_image: 'ghcr.io/pterodactyl/yolks:nodejs_18',
                startup: 'npm start',
                environment: {},
                limits: {
                    memory: parseInt(memory),
                    swap: 0,
                    disk: parseInt(disk),
                    io: 500,
                    cpu: parseInt(cpu)
                },
                feature_limits: {
                    databases: 1,
                    allocations: 1,
                    backups: 1
                },
                allocation: {
                    default: allocation ? parseInt(allocation) : undefined
                }
            };

            // If no allocation specified, let Pterodactyl auto-assign
            if (!allocation) {
                delete serverData.allocation;
            }

            const response = await this.client.post('/servers', serverData);
            return { success: true, data: response.data };
        } catch (error) {
            return { 
                success: false, 
                error: error.response?.data?.errors || error.message 
            };
        }
    }

    async deleteServer(serverId) {
        try {
            await this.client.delete(`/servers/${serverId}`);
            return { success: true };
        } catch (error) {
            return { 
                success: false, 
                error: error.response?.data?.errors || error.message 
            };
        }
    }

    async getServer(serverId) {
        try {
            const response = await this.client.get(`/servers/${serverId}`);
            return { success: true, data: response.data };
        } catch (error) {
            return { 
                success: false, 
                error: error.response?.data?.errors || error.message 
            };
        }
    }

    async listServers(page = 1) {
        try {
            const response = await this.client.get(`/servers?page=${page}`);
            return { success: true, data: response.data };
        } catch (error) {
            return { 
                success: false, 
                error: error.response?.data?.errors || error.message 
            };
        }
    }

    // Node Management
    async listNodes() {
        try {
            const response = await this.client.get('/nodes');
            return { success: true, data: response.data };
        } catch (error) {
            return { 
                success: false, 
                error: error.response?.data?.errors || error.message 
            };
        }
    }

    async getNode(nodeId) {
        try {
            const response = await this.client.get(`/nodes/${nodeId}`);
            return { success: true, data: response.data };
        } catch (error) {
            return { 
                success: false, 
                error: error.response?.data?.errors || error.message 
            };
        }
    }

    // Location Management
    async listLocations() {
        try {
            const response = await this.client.get('/locations');
            return { success: true, data: response.data };
        } catch (error) {
            return { 
                success: false, 
                error: error.response?.data?.errors || error.message 
            };
        }
    }
}

module.exports = new PterodactylAPI();
