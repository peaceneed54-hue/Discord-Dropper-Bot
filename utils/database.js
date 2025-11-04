const { QuickDB } = require('quick.db');
const db = new QuickDB();

class PlanDatabase {
    constructor() {
        this.plansKey = 'pterodactyl_plans';
    }

    async getAllPlans() {
        const plans = await db.get(this.plansKey);
        return plans || {};
    }

    async getPlan(planName) {
        const plans = await this.getAllPlans();
        return plans[planName.toLowerCase()] || null;
    }

    async createPlan(planName, ram, disk, cpu, databases = 1, backups = 1, allocations = 1) {
        const plans = await this.getAllPlans();
        const normalizedName = planName.toLowerCase();

        if (plans[normalizedName]) {
            return { success: false, error: 'Plan already exists' };
        }

        plans[normalizedName] = {
            name: planName,
            ram: parseInt(ram),
            disk: parseInt(disk),
            cpu: parseInt(cpu),
            databases: parseInt(databases),
            backups: parseInt(backups),
            allocations: parseInt(allocations),
            createdAt: new Date().toISOString()
        };

        await db.set(this.plansKey, plans);
        return { success: true, plan: plans[normalizedName] };
    }

    async deletePlan(planName) {
        const plans = await this.getAllPlans();
        const normalizedName = planName.toLowerCase();

        if (!plans[normalizedName]) {
            return { success: false, error: 'Plan not found' };
        }

        delete plans[normalizedName];
        await db.set(this.plansKey, plans);
        return { success: true };
    }

    async updatePlan(planName, updates) {
        const plans = await this.getAllPlans();
        const normalizedName = planName.toLowerCase();

        if (!plans[normalizedName]) {
            return { success: false, error: 'Plan not found' };
        }

        plans[normalizedName] = {
            ...plans[normalizedName],
            ...updates,
            updatedAt: new Date().toISOString()
        };

        await db.set(this.plansKey, plans);
        return { success: true, plan: plans[normalizedName] };
    }

    async planExists(planName) {
        const plan = await this.getPlan(planName);
        return plan !== null;
    }
}

module.exports = new PlanDatabase();
