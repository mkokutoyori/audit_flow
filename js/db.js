/**
 * SGA-SE Database Layer
 * IndexDB wrapper for local data persistence
 */

const DB_NAME = 'AuditDB';
const DB_VERSION = 1;

const STORES = {
    AUDITS: 'audits',
    EXCEPTIONS: 'exceptions',
    SETTINGS: 'settings'
};

class AuditDatabase {
    constructor() {
        this.db = null;
        this.ready = this.init();
    }

    /**
     * Initialize the database
     */
    async init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, DB_VERSION);

            request.onerror = () => {
                console.error('Failed to open database:', request.error);
                reject(request.error);
            };

            request.onsuccess = () => {
                this.db = request.result;
                console.log('Database opened successfully');
                resolve(this.db);
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                this.createStores(db);
            };
        });
    }

    /**
     * Create object stores
     */
    createStores(db) {
        // Audits store
        if (!db.objectStoreNames.contains(STORES.AUDITS)) {
            const auditsStore = db.createObjectStore(STORES.AUDITS, { keyPath: 'id' });
            auditsStore.createIndex('cycle_year', 'cycle_year', { unique: false });
            auditsStore.createIndex('planned_quarter', 'planned_quarter', { unique: false });
            auditsStore.createIndex('status', 'status', { unique: false });
            auditsStore.createIndex('type', 'type', { unique: false });
        }

        // Exceptions store
        if (!db.objectStoreNames.contains(STORES.EXCEPTIONS)) {
            const exceptionsStore = db.createObjectStore(STORES.EXCEPTIONS, { keyPath: 'id' });
            exceptionsStore.createIndex('audit_id', 'audit_id', { unique: false });
            exceptionsStore.createIndex('status', 'status', { unique: false });
            exceptionsStore.createIndex('risk_rating', 'risk_rating', { unique: false });
            exceptionsStore.createIndex('target_date', 'target_date', { unique: false });
        }

        // Settings store
        if (!db.objectStoreNames.contains(STORES.SETTINGS)) {
            db.createObjectStore(STORES.SETTINGS, { keyPath: 'key' });
        }
    }

    /**
     * Generate UUID
     */
    generateId() {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
            const r = Math.random() * 16 | 0;
            const v = c === 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    }

    // ==========================================
    // Generic CRUD Operations
    // ==========================================

    async getAll(storeName) {
        await this.ready;
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(storeName, 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.getAll();

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async getById(storeName, id) {
        await this.ready;
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(storeName, 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.get(id);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async add(storeName, data) {
        await this.ready;
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(storeName, 'readwrite');
            const store = transaction.objectStore(storeName);

            if (!data.id) {
                data.id = this.generateId();
            }
            data.created_at = data.created_at || new Date().toISOString();
            data.updated_at = new Date().toISOString();

            const request = store.add(data);

            request.onsuccess = () => resolve(data);
            request.onerror = () => reject(request.error);
        });
    }

    async update(storeName, data) {
        await this.ready;
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(storeName, 'readwrite');
            const store = transaction.objectStore(storeName);

            data.updated_at = new Date().toISOString();
            const request = store.put(data);

            request.onsuccess = () => resolve(data);
            request.onerror = () => reject(request.error);
        });
    }

    async delete(storeName, id) {
        await this.ready;
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(storeName, 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.delete(id);

            request.onsuccess = () => resolve(true);
            request.onerror = () => reject(request.error);
        });
    }

    async getByIndex(storeName, indexName, value) {
        await this.ready;
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(storeName, 'readonly');
            const store = transaction.objectStore(storeName);
            const index = store.index(indexName);
            const request = index.getAll(value);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async clear(storeName) {
        await this.ready;
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(storeName, 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.clear();

            request.onsuccess = () => resolve(true);
            request.onerror = () => reject(request.error);
        });
    }

    // ==========================================
    // Audit Operations
    // ==========================================

    async getAllAudits() {
        return this.getAll(STORES.AUDITS);
    }

    async getAuditById(id) {
        return this.getById(STORES.AUDITS, id);
    }

    async createAudit(audit) {
        const newAudit = {
            ...audit,
            status: audit.status || 'planned',
            team: audit.team || [],
            focal_points: audit.focal_points || []
        };
        return this.add(STORES.AUDITS, newAudit);
    }

    async updateAudit(audit) {
        return this.update(STORES.AUDITS, audit);
    }

    async deleteAudit(id) {
        // Also delete all exceptions for this audit
        const exceptions = await this.getExceptionsByAudit(id);
        for (const exc of exceptions) {
            await this.deleteException(exc.id);
        }
        return this.delete(STORES.AUDITS, id);
    }

    async getAuditsByYear(year) {
        return this.getByIndex(STORES.AUDITS, 'cycle_year', year);
    }

    async getAuditsByStatus(status) {
        return this.getByIndex(STORES.AUDITS, 'status', status);
    }

    async getAuditsByQuarter(quarter) {
        return this.getByIndex(STORES.AUDITS, 'planned_quarter', quarter);
    }

    // ==========================================
    // Exception Operations
    // ==========================================

    async getAllExceptions() {
        return this.getAll(STORES.EXCEPTIONS);
    }

    async getExceptionById(id) {
        return this.getById(STORES.EXCEPTIONS, id);
    }

    async createException(exception) {
        const newException = {
            ...exception,
            status: exception.status || 'Open',
            comments: exception.comments || []
        };
        return this.add(STORES.EXCEPTIONS, newException);
    }

    async updateException(exception) {
        return this.update(STORES.EXCEPTIONS, exception);
    }

    async deleteException(id) {
        return this.delete(STORES.EXCEPTIONS, id);
    }

    async getExceptionsByAudit(auditId) {
        return this.getByIndex(STORES.EXCEPTIONS, 'audit_id', auditId);
    }

    async getExceptionsByStatus(status) {
        return this.getByIndex(STORES.EXCEPTIONS, 'status', status);
    }

    async getOpenExceptions() {
        return this.getByIndex(STORES.EXCEPTIONS, 'status', 'Open');
    }

    async getOverdueExceptions() {
        const openExceptions = await this.getOpenExceptions();
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        return openExceptions.filter(exc => {
            if (!exc.target_date) return false;
            const targetDate = new Date(exc.target_date);
            return targetDate < today;
        });
    }

    async getUpcomingExceptions(days = 14) {
        const openExceptions = await this.getOpenExceptions();
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const futureDate = new Date(today);
        futureDate.setDate(futureDate.getDate() + days);

        return openExceptions.filter(exc => {
            if (!exc.target_date) return false;
            const targetDate = new Date(exc.target_date);
            return targetDate >= today && targetDate <= futureDate;
        });
    }

    // ==========================================
    // Settings Operations
    // ==========================================

    async getSettings() {
        const settings = await this.getById(STORES.SETTINGS, 'app_config');
        return settings || {
            key: 'app_config',
            lang: 'en',
            alert_days: 14
        };
    }

    async saveSettings(settings) {
        settings.key = 'app_config';
        const existing = await this.getById(STORES.SETTINGS, 'app_config');
        if (existing) {
            return this.update(STORES.SETTINGS, settings);
        }
        return this.add(STORES.SETTINGS, settings);
    }

    // ==========================================
    // Import/Export Operations
    // ==========================================

    async exportFullBackup() {
        const audits = await this.getAllAudits();
        const exceptions = await this.getAllExceptions();
        const settings = await this.getSettings();

        return {
            version: DB_VERSION,
            exportDate: new Date().toISOString(),
            data: {
                audits,
                exceptions,
                settings
            }
        };
    }

    async importFullBackup(backup) {
        if (!backup.data) {
            throw new Error('Invalid backup format');
        }

        // Clear existing data
        await this.clear(STORES.AUDITS);
        await this.clear(STORES.EXCEPTIONS);
        await this.clear(STORES.SETTINGS);

        // Import audits
        if (backup.data.audits) {
            for (const audit of backup.data.audits) {
                await this.add(STORES.AUDITS, audit);
            }
        }

        // Import exceptions
        if (backup.data.exceptions) {
            for (const exception of backup.data.exceptions) {
                await this.add(STORES.EXCEPTIONS, exception);
            }
        }

        // Import settings
        if (backup.data.settings) {
            await this.saveSettings(backup.data.settings);
        }

        return true;
    }

    async exportAudit(auditId) {
        const audit = await this.getAuditById(auditId);
        if (!audit) {
            throw new Error('Audit not found');
        }

        const exceptions = await this.getExceptionsByAudit(auditId);

        return {
            version: DB_VERSION,
            exportDate: new Date().toISOString(),
            audit,
            exceptions
        };
    }

    async importAudit(data) {
        if (!data.audit) {
            throw new Error('Invalid audit data format');
        }

        // Check if audit exists (update) or create new
        const existing = await this.getAuditById(data.audit.id);
        if (existing) {
            await this.updateAudit(data.audit);
        } else {
            await this.add(STORES.AUDITS, data.audit);
        }

        // Import exceptions
        if (data.exceptions) {
            for (const exception of data.exceptions) {
                const existingExc = await this.getExceptionById(exception.id);
                if (existingExc) {
                    await this.updateException(exception);
                } else {
                    await this.add(STORES.EXCEPTIONS, exception);
                }
            }
        }

        return true;
    }

    async clearAllData() {
        await this.clear(STORES.AUDITS);
        await this.clear(STORES.EXCEPTIONS);
        // Keep settings
        return true;
    }

    // ==========================================
    // Statistics
    // ==========================================

    async getAuditStats(year = null, quarter = null) {
        let audits = await this.getAllAudits();

        if (year) {
            audits = audits.filter(a => a.cycle_year === year);
        }
        if (quarter && quarter !== 'all') {
            audits = audits.filter(a => a.planned_quarter === quarter);
        }

        const planned = audits.filter(a => a.status === 'planned').length;
        const inProgress = audits.filter(a => a.status === 'in_progress').length;
        const completed = audits.filter(a => a.status === 'completed').length;

        return {
            total: audits.length,
            planned,
            inProgress,
            completed
        };
    }

    async getExceptionStats(year = null) {
        let exceptions = await this.getAllExceptions();

        if (year) {
            const audits = await this.getAuditsByYear(year);
            const auditIds = audits.map(a => a.id);
            exceptions = exceptions.filter(e => auditIds.includes(e.audit_id));
        }

        const open = exceptions.filter(e => e.status === 'Open').length;
        const closed = exceptions.filter(e => e.status === 'Closed').length;

        return {
            total: exceptions.length,
            open,
            closed
        };
    }

    async getRiskDistribution(year = null, quarter = null) {
        let audits = await this.getAllAudits();

        if (year) {
            audits = audits.filter(a => a.cycle_year === year);
        }
        if (quarter && quarter !== 'all') {
            audits = audits.filter(a => a.planned_quarter === quarter);
        }

        const allExceptions = await this.getAllExceptions();
        const auditIds = audits.map(a => a.id);
        const exceptions = allExceptions.filter(e => auditIds.includes(e.audit_id));

        // Group by department
        const distribution = {};

        for (const audit of audits) {
            const dept = audit.department || 'Unknown';
            if (!distribution[dept]) {
                distribution[dept] = {
                    Observation: 0,
                    Housekeeping: 0,
                    Concern: 0,
                    Exposure: 0
                };
            }
        }

        for (const exc of exceptions) {
            const audit = audits.find(a => a.id === exc.audit_id);
            if (audit) {
                const dept = audit.department || 'Unknown';
                if (distribution[dept] && exc.risk_rating) {
                    distribution[dept][exc.risk_rating]++;
                }
            }
        }

        return distribution;
    }
}

// Export singleton instance
const db = new AuditDatabase();
