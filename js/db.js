/**
 * SGA-SE Database Layer
 * IndexDB wrapper for local data persistence
 * Version 2.0 - With dynamic entities and audit trail
 */

const DB_NAME = 'AuditDB';
const DB_VERSION = 2;

const STORES = {
    AUDITS: 'audits',
    EXCEPTIONS: 'exceptions',
    SETTINGS: 'settings',
    DEPARTMENTS: 'departments',
    ACTIVITIES: 'activities',
    RISK_RATINGS: 'risk_ratings',
    AUDIT_RATINGS: 'audit_ratings',
    AUDIT_TRAIL: 'audit_trail',
    ATTACHMENTS: 'attachments'
};

// Default data for initial setup
const DEFAULT_DEPARTMENTS = [
    { id: 'dept-hr', name: 'HR', code: 'HR', active: true, order: 1 },
    { id: 'dept-finance', name: 'Finance', code: 'FIN', active: true, order: 2 },
    { id: 'dept-it', name: 'IT', code: 'IT', active: true, order: 3 },
    { id: 'dept-sales', name: 'Sales', code: 'SAL', active: true, order: 4 },
    { id: 'dept-treasury', name: 'Treasury', code: 'TRE', active: true, order: 5 },
    { id: 'dept-operations', name: 'Operations', code: 'OPS', active: true, order: 6 },
    { id: 'dept-legal', name: 'Legal', code: 'LEG', active: true, order: 7 },
    { id: 'dept-compliance', name: 'Compliance', code: 'COM', active: true, order: 8 }
];

const DEFAULT_ACTIVITIES = [
    { id: 'act-bcp', name: 'BCP', code: 'BCP', active: true, order: 1 },
    { id: 'act-aml', name: 'AML/CFT', code: 'AML', active: true, order: 2 },
    { id: 'act-reg', name: 'Regulatory Reporting', code: 'REG', active: true, order: 3 },
    { id: 'act-credit', name: 'Credit Admin', code: 'CRE', active: true, order: 4 },
    { id: 'act-risk', name: 'Risk Management', code: 'RSK', active: true, order: 5 }
];

const DEFAULT_RISK_RATINGS = [
    { id: 'risk-observation', name: 'Observation', code: 'OBS', level: 1, color: '#65a30d', active: true, order: 1 },
    { id: 'risk-housekeeping', name: 'Housekeeping', code: 'HK', level: 2, color: '#ca8a04', active: true, order: 2 },
    { id: 'risk-concern', name: 'Concern', code: 'CON', level: 3, color: '#ea580c', active: true, order: 3 },
    { id: 'risk-exposure', name: 'Exposure', code: 'EXP', level: 4, color: '#dc2626', active: true, order: 4 }
];

const DEFAULT_AUDIT_RATINGS = [
    { id: 'aud-satisfactory', name: 'Satisfactory', code: 'SAT', level: 1, color: '#059669', active: true, order: 1 },
    { id: 'aud-acceptable', name: 'Acceptable', code: 'ACC', level: 2, color: '#0891b2', active: true, order: 2 },
    { id: 'aud-needs-improvement', name: 'Needs Improvement', code: 'NI', level: 3, color: '#d97706', active: true, order: 3 },
    { id: 'aud-unsatisfactory', name: 'Unsatisfactory', code: 'UNS', level: 4, color: '#dc2626', active: true, order: 4 }
];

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

            request.onsuccess = async () => {
                this.db = request.result;
                console.log('Database opened successfully');
                await this.ensureDefaultData();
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
            auditsStore.createIndex('department', 'department', { unique: false });
        }

        // Exceptions store
        if (!db.objectStoreNames.contains(STORES.EXCEPTIONS)) {
            const exceptionsStore = db.createObjectStore(STORES.EXCEPTIONS, { keyPath: 'id' });
            exceptionsStore.createIndex('audit_id', 'audit_id', { unique: false });
            exceptionsStore.createIndex('status', 'status', { unique: false });
            exceptionsStore.createIndex('risk_rating', 'risk_rating', { unique: false });
            exceptionsStore.createIndex('target_date', 'target_date', { unique: false });
            exceptionsStore.createIndex('responsible', 'responsible', { unique: false });
        }

        // Settings store
        if (!db.objectStoreNames.contains(STORES.SETTINGS)) {
            db.createObjectStore(STORES.SETTINGS, { keyPath: 'key' });
        }

        // Departments store
        if (!db.objectStoreNames.contains(STORES.DEPARTMENTS)) {
            const deptStore = db.createObjectStore(STORES.DEPARTMENTS, { keyPath: 'id' });
            deptStore.createIndex('code', 'code', { unique: true });
            deptStore.createIndex('active', 'active', { unique: false });
        }

        // Activities store
        if (!db.objectStoreNames.contains(STORES.ACTIVITIES)) {
            const actStore = db.createObjectStore(STORES.ACTIVITIES, { keyPath: 'id' });
            actStore.createIndex('code', 'code', { unique: true });
            actStore.createIndex('active', 'active', { unique: false });
        }

        // Risk Ratings store
        if (!db.objectStoreNames.contains(STORES.RISK_RATINGS)) {
            const riskStore = db.createObjectStore(STORES.RISK_RATINGS, { keyPath: 'id' });
            riskStore.createIndex('code', 'code', { unique: true });
            riskStore.createIndex('level', 'level', { unique: false });
        }

        // Audit Ratings store
        if (!db.objectStoreNames.contains(STORES.AUDIT_RATINGS)) {
            const auditRatingStore = db.createObjectStore(STORES.AUDIT_RATINGS, { keyPath: 'id' });
            auditRatingStore.createIndex('code', 'code', { unique: true });
            auditRatingStore.createIndex('level', 'level', { unique: false });
        }

        // Audit Trail store
        if (!db.objectStoreNames.contains(STORES.AUDIT_TRAIL)) {
            const trailStore = db.createObjectStore(STORES.AUDIT_TRAIL, { keyPath: 'id' });
            trailStore.createIndex('entity_type', 'entity_type', { unique: false });
            trailStore.createIndex('entity_id', 'entity_id', { unique: false });
            trailStore.createIndex('action', 'action', { unique: false });
            trailStore.createIndex('timestamp', 'timestamp', { unique: false });
        }

        // Attachments store
        if (!db.objectStoreNames.contains(STORES.ATTACHMENTS)) {
            const attachStore = db.createObjectStore(STORES.ATTACHMENTS, { keyPath: 'id' });
            attachStore.createIndex('exception_id', 'exception_id', { unique: false });
        }
    }

    /**
     * Ensure default data exists
     */
    async ensureDefaultData() {
        const departments = await this.getAll(STORES.DEPARTMENTS);
        if (departments.length === 0) {
            for (const dept of DEFAULT_DEPARTMENTS) {
                await this.add(STORES.DEPARTMENTS, dept);
            }
        }

        const activities = await this.getAll(STORES.ACTIVITIES);
        if (activities.length === 0) {
            for (const act of DEFAULT_ACTIVITIES) {
                await this.add(STORES.ACTIVITIES, act);
            }
        }

        const riskRatings = await this.getAll(STORES.RISK_RATINGS);
        if (riskRatings.length === 0) {
            for (const rating of DEFAULT_RISK_RATINGS) {
                await this.add(STORES.RISK_RATINGS, rating);
            }
        }

        const auditRatings = await this.getAll(STORES.AUDIT_RATINGS);
        if (auditRatings.length === 0) {
            for (const rating of DEFAULT_AUDIT_RATINGS) {
                await this.add(STORES.AUDIT_RATINGS, rating);
            }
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

    async count(storeName) {
        await this.ready;
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(storeName, 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.count();

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    // ==========================================
    // Audit Trail Operations
    // ==========================================

    async logAction(entityType, entityId, action, changes = null, metadata = null) {
        const trail = {
            id: this.generateId(),
            entity_type: entityType,
            entity_id: entityId,
            action: action,
            changes: changes,
            metadata: metadata,
            timestamp: new Date().toISOString(),
            user: 'system' // Could be extended for user tracking
        };
        return this.add(STORES.AUDIT_TRAIL, trail);
    }

    async getAuditTrail(entityType = null, entityId = null, limit = 100) {
        let trail = await this.getAll(STORES.AUDIT_TRAIL);

        if (entityType) {
            trail = trail.filter(t => t.entity_type === entityType);
        }
        if (entityId) {
            trail = trail.filter(t => t.entity_id === entityId);
        }

        // Sort by timestamp descending
        trail.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

        return trail.slice(0, limit);
    }

    // ==========================================
    // Department Operations
    // ==========================================

    async getAllDepartments(activeOnly = false) {
        let departments = await this.getAll(STORES.DEPARTMENTS);
        if (activeOnly) {
            departments = departments.filter(d => d.active);
        }
        departments.sort((a, b) => a.order - b.order);
        return departments;
    }

    async getDepartmentById(id) {
        return this.getById(STORES.DEPARTMENTS, id);
    }

    async createDepartment(dept) {
        const result = await this.add(STORES.DEPARTMENTS, dept);
        await this.logAction('department', result.id, 'create', null, { name: dept.name });
        return result;
    }

    async updateDepartment(dept) {
        const existing = await this.getDepartmentById(dept.id);
        const result = await this.update(STORES.DEPARTMENTS, dept);
        await this.logAction('department', dept.id, 'update', { before: existing, after: dept });
        return result;
    }

    async deleteDepartment(id) {
        const dept = await this.getDepartmentById(id);
        await this.logAction('department', id, 'delete', null, { name: dept?.name });
        return this.delete(STORES.DEPARTMENTS, id);
    }

    // ==========================================
    // Activity Operations
    // ==========================================

    async getAllActivities(activeOnly = false) {
        let activities = await this.getAll(STORES.ACTIVITIES);
        if (activeOnly) {
            activities = activities.filter(a => a.active);
        }
        activities.sort((a, b) => a.order - b.order);
        return activities;
    }

    async getActivityById(id) {
        return this.getById(STORES.ACTIVITIES, id);
    }

    async createActivity(activity) {
        const result = await this.add(STORES.ACTIVITIES, activity);
        await this.logAction('activity', result.id, 'create', null, { name: activity.name });
        return result;
    }

    async updateActivity(activity) {
        const existing = await this.getActivityById(activity.id);
        const result = await this.update(STORES.ACTIVITIES, activity);
        await this.logAction('activity', activity.id, 'update', { before: existing, after: activity });
        return result;
    }

    async deleteActivity(id) {
        const activity = await this.getActivityById(id);
        await this.logAction('activity', id, 'delete', null, { name: activity?.name });
        return this.delete(STORES.ACTIVITIES, id);
    }

    // ==========================================
    // Risk Rating Operations
    // ==========================================

    async getAllRiskRatings(activeOnly = false) {
        let ratings = await this.getAll(STORES.RISK_RATINGS);
        if (activeOnly) {
            ratings = ratings.filter(r => r.active);
        }
        ratings.sort((a, b) => a.order - b.order);
        return ratings;
    }

    async getRiskRatingById(id) {
        return this.getById(STORES.RISK_RATINGS, id);
    }

    async getRiskRatingByName(name) {
        const ratings = await this.getAllRiskRatings();
        return ratings.find(r => r.name === name);
    }

    async createRiskRating(rating) {
        const result = await this.add(STORES.RISK_RATINGS, rating);
        await this.logAction('risk_rating', result.id, 'create', null, { name: rating.name });
        return result;
    }

    async updateRiskRating(rating) {
        const existing = await this.getRiskRatingById(rating.id);
        const result = await this.update(STORES.RISK_RATINGS, rating);
        await this.logAction('risk_rating', rating.id, 'update', { before: existing, after: rating });
        return result;
    }

    async deleteRiskRating(id) {
        const rating = await this.getRiskRatingById(id);
        await this.logAction('risk_rating', id, 'delete', null, { name: rating?.name });
        return this.delete(STORES.RISK_RATINGS, id);
    }

    // ==========================================
    // Audit Rating Operations
    // ==========================================

    async getAllAuditRatings(activeOnly = false) {
        let ratings = await this.getAll(STORES.AUDIT_RATINGS);
        if (activeOnly) {
            ratings = ratings.filter(r => r.active);
        }
        ratings.sort((a, b) => a.order - b.order);
        return ratings;
    }

    async getAuditRatingById(id) {
        return this.getById(STORES.AUDIT_RATINGS, id);
    }

    async createAuditRating(rating) {
        const result = await this.add(STORES.AUDIT_RATINGS, rating);
        await this.logAction('audit_rating', result.id, 'create', null, { name: rating.name });
        return result;
    }

    async updateAuditRating(rating) {
        const existing = await this.getAuditRatingById(rating.id);
        const result = await this.update(STORES.AUDIT_RATINGS, rating);
        await this.logAction('audit_rating', rating.id, 'update', { before: existing, after: rating });
        return result;
    }

    async deleteAuditRating(id) {
        const rating = await this.getAuditRatingById(id);
        await this.logAction('audit_rating', id, 'delete', null, { name: rating?.name });
        return this.delete(STORES.AUDIT_RATINGS, id);
    }

    // ==========================================
    // Attachment Operations
    // ==========================================

    async getAttachmentsByException(exceptionId) {
        return this.getByIndex(STORES.ATTACHMENTS, 'exception_id', exceptionId);
    }

    async addAttachment(attachment) {
        const result = await this.add(STORES.ATTACHMENTS, attachment);
        await this.logAction('attachment', result.id, 'create', null, {
            exception_id: attachment.exception_id,
            filename: attachment.filename
        });
        return result;
    }

    async deleteAttachment(id) {
        const attachment = await this.getById(STORES.ATTACHMENTS, id);
        await this.logAction('attachment', id, 'delete', null, { filename: attachment?.filename });
        return this.delete(STORES.ATTACHMENTS, id);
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
            focal_points: audit.focal_points || [],
            history: [{
                action: 'created',
                timestamp: new Date().toISOString(),
                details: 'Audit created'
            }]
        };
        const result = await this.add(STORES.AUDITS, newAudit);
        await this.logAction('audit', result.id, 'create', null, { title: audit.title });
        return result;
    }

    async updateAudit(audit) {
        const existing = await this.getAuditById(audit.id);

        // Track history
        if (!audit.history) audit.history = existing?.history || [];

        // Detect status changes
        if (existing && existing.status !== audit.status) {
            audit.history.push({
                action: 'status_change',
                timestamp: new Date().toISOString(),
                details: `Status changed from ${existing.status} to ${audit.status}`
            });
        }

        const result = await this.update(STORES.AUDITS, audit);
        await this.logAction('audit', audit.id, 'update', {
            status_change: existing?.status !== audit.status ? { from: existing?.status, to: audit.status } : null
        }, { title: audit.title });
        return result;
    }

    async deleteAudit(id) {
        const audit = await this.getAuditById(id);
        // Also delete all exceptions for this audit
        const exceptions = await this.getExceptionsByAudit(id);
        for (const exc of exceptions) {
            await this.deleteException(exc.id);
        }
        await this.logAction('audit', id, 'delete', null, { title: audit?.title });
        return this.delete(STORES.AUDITS, id);
    }

    async duplicateAudit(sourceId, newData = {}) {
        const source = await this.getAuditById(sourceId);
        if (!source) throw new Error('Source audit not found');

        const duplicate = {
            ...source,
            id: null, // Will be generated
            title: newData.title || `${source.title} (Copy)`,
            status: 'planned',
            cycle_year: newData.cycle_year || source.cycle_year,
            planned_quarter: newData.planned_quarter || source.planned_quarter,
            work_start: null,
            work_end: null,
            rating: null,
            history: [{
                action: 'created',
                timestamp: new Date().toISOString(),
                details: `Duplicated from audit: ${source.title}`
            }]
        };

        const result = await this.createAudit(duplicate);

        // Optionally duplicate exceptions
        if (newData.includeExceptions) {
            const exceptions = await this.getExceptionsByAudit(sourceId);
            for (const exc of exceptions) {
                const newExc = {
                    ...exc,
                    id: null,
                    audit_id: result.id,
                    status: 'Open',
                    closure_evidence: null,
                    closure_date: null,
                    comments: []
                };
                await this.createException(newExc);
            }
        }

        return result;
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

    async getAuditsByDepartment(department) {
        return this.getByIndex(STORES.AUDITS, 'department', department);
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
            comments: exception.comments || [],
            attachments: exception.attachments || [],
            history: [{
                action: 'created',
                timestamp: new Date().toISOString(),
                details: 'Exception created'
            }]
        };
        const result = await this.add(STORES.EXCEPTIONS, newException);
        await this.logAction('exception', result.id, 'create', null, { title: exception.title });
        return result;
    }

    async updateException(exception) {
        const existing = await this.getExceptionById(exception.id);

        // Track history
        if (!exception.history) exception.history = existing?.history || [];

        // Detect status changes
        if (existing && existing.status !== exception.status) {
            exception.history.push({
                action: 'status_change',
                timestamp: new Date().toISOString(),
                details: `Status changed from ${existing.status} to ${exception.status}`
            });
        }

        // Detect other significant changes
        const significantFields = ['risk_rating', 'target_date', 'responsible'];
        for (const field of significantFields) {
            if (existing && existing[field] !== exception[field]) {
                exception.history.push({
                    action: 'field_change',
                    timestamp: new Date().toISOString(),
                    field: field,
                    details: `${field} changed from "${existing[field]}" to "${exception[field]}"`
                });
            }
        }

        const result = await this.update(STORES.EXCEPTIONS, exception);
        await this.logAction('exception', exception.id, 'update', {
            status_change: existing?.status !== exception.status ? { from: existing?.status, to: exception.status } : null
        }, { title: exception.title });
        return result;
    }

    async deleteException(id) {
        const exception = await this.getExceptionById(id);
        // Delete attachments
        const attachments = await this.getAttachmentsByException(id);
        for (const att of attachments) {
            await this.deleteAttachment(att.id);
        }
        await this.logAction('exception', id, 'delete', null, { title: exception?.title });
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
    // Search Operations
    // ==========================================

    async searchAudits(query, filters = {}) {
        let audits = await this.getAllAudits();
        const q = query.toLowerCase().trim();

        if (q) {
            audits = audits.filter(a =>
                a.title?.toLowerCase().includes(q) ||
                a.department?.toLowerCase().includes(q) ||
                a.focal_points?.some(fp => fp.toLowerCase().includes(q)) ||
                a.team?.some(t => t.toLowerCase().includes(q))
            );
        }

        if (filters.year) {
            audits = audits.filter(a => a.cycle_year === parseInt(filters.year));
        }
        if (filters.quarter && filters.quarter !== 'all') {
            audits = audits.filter(a => a.planned_quarter === filters.quarter);
        }
        if (filters.status && filters.status !== 'all') {
            audits = audits.filter(a => a.status === filters.status);
        }
        if (filters.department && filters.department !== 'all') {
            audits = audits.filter(a => a.department === filters.department);
        }
        if (filters.type && filters.type !== 'all') {
            audits = audits.filter(a => a.type === filters.type);
        }

        return audits;
    }

    async searchExceptions(query, filters = {}) {
        let exceptions = await this.getAllExceptions();
        const q = query.toLowerCase().trim();

        if (q) {
            exceptions = exceptions.filter(e =>
                e.title?.toLowerCase().includes(q) ||
                e.ref_id?.toLowerCase().includes(q) ||
                e.description?.toLowerCase().includes(q) ||
                e.responsible?.toLowerCase().includes(q) ||
                e.recommendation?.toLowerCase().includes(q)
            );
        }

        if (filters.status && filters.status !== 'all') {
            exceptions = exceptions.filter(e => e.status === filters.status);
        }
        if (filters.rating && filters.rating !== 'all') {
            exceptions = exceptions.filter(e => e.risk_rating === filters.rating);
        }
        if (filters.audit_id) {
            exceptions = exceptions.filter(e => e.audit_id === filters.audit_id);
        }

        return exceptions;
    }

    async globalSearch(query) {
        const q = query.toLowerCase().trim();
        if (!q) return { audits: [], exceptions: [] };

        const audits = await this.searchAudits(q);
        const exceptions = await this.searchExceptions(q);
        const allAudits = await this.getAllAudits();
        const auditMap = new Map(allAudits.map(a => [a.id, a]));

        // Enrich exceptions with audit info
        const enrichedExceptions = exceptions.map(e => ({
            ...e,
            audit_title: auditMap.get(e.audit_id)?.title || 'Unknown'
        }));

        return { audits, exceptions: enrichedExceptions };
    }

    // ==========================================
    // Settings Operations
    // ==========================================

    async getSettings() {
        const settings = await this.getById(STORES.SETTINGS, 'app_config');
        return settings || {
            key: 'app_config',
            lang: 'en',
            alert_days: 14,
            theme: 'light',
            date_format: 'MM/DD/YYYY',
            auto_backup: true,
            last_backup: null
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
        const departments = await this.getAllDepartments();
        const activities = await this.getAllActivities();
        const riskRatings = await this.getAllRiskRatings();
        const auditRatings = await this.getAllAuditRatings();
        const attachments = await this.getAll(STORES.ATTACHMENTS);

        // Update last backup time
        settings.last_backup = new Date().toISOString();
        await this.saveSettings(settings);

        return {
            version: DB_VERSION,
            exportDate: new Date().toISOString(),
            data: {
                audits,
                exceptions,
                settings,
                departments,
                activities,
                risk_ratings: riskRatings,
                audit_ratings: auditRatings,
                attachments
            }
        };
    }

    async importFullBackup(backup) {
        if (!backup.data) {
            throw new Error('Invalid backup format');
        }

        // Validate backup structure
        const requiredFields = ['audits', 'exceptions'];
        for (const field of requiredFields) {
            if (!Array.isArray(backup.data[field])) {
                throw new Error(`Invalid backup: missing or invalid ${field}`);
            }
        }

        // Clear existing data
        await this.clear(STORES.AUDITS);
        await this.clear(STORES.EXCEPTIONS);
        await this.clear(STORES.ATTACHMENTS);

        // Import configuration entities if present
        if (backup.data.departments && Array.isArray(backup.data.departments)) {
            await this.clear(STORES.DEPARTMENTS);
            for (const dept of backup.data.departments) {
                await this.add(STORES.DEPARTMENTS, dept);
            }
        }

        if (backup.data.activities && Array.isArray(backup.data.activities)) {
            await this.clear(STORES.ACTIVITIES);
            for (const act of backup.data.activities) {
                await this.add(STORES.ACTIVITIES, act);
            }
        }

        if (backup.data.risk_ratings && Array.isArray(backup.data.risk_ratings)) {
            await this.clear(STORES.RISK_RATINGS);
            for (const rating of backup.data.risk_ratings) {
                await this.add(STORES.RISK_RATINGS, rating);
            }
        }

        if (backup.data.audit_ratings && Array.isArray(backup.data.audit_ratings)) {
            await this.clear(STORES.AUDIT_RATINGS);
            for (const rating of backup.data.audit_ratings) {
                await this.add(STORES.AUDIT_RATINGS, rating);
            }
        }

        // Import audits
        for (const audit of backup.data.audits) {
            await this.add(STORES.AUDITS, audit);
        }

        // Import exceptions
        for (const exception of backup.data.exceptions) {
            await this.add(STORES.EXCEPTIONS, exception);
        }

        // Import attachments
        if (backup.data.attachments && Array.isArray(backup.data.attachments)) {
            for (const attachment of backup.data.attachments) {
                await this.add(STORES.ATTACHMENTS, attachment);
            }
        }

        // Import settings (preserve some local settings)
        if (backup.data.settings) {
            const currentSettings = await this.getSettings();
            await this.saveSettings({
                ...backup.data.settings,
                theme: currentSettings.theme // Preserve local theme
            });
        }

        await this.logAction('system', 'backup', 'import', null, {
            audits: backup.data.audits.length,
            exceptions: backup.data.exceptions.length
        });

        return true;
    }

    async exportAudit(auditId) {
        const audit = await this.getAuditById(auditId);
        if (!audit) {
            throw new Error('Audit not found');
        }

        const exceptions = await this.getExceptionsByAudit(auditId);

        // Get attachments for all exceptions
        const attachments = [];
        for (const exc of exceptions) {
            const excAttachments = await this.getAttachmentsByException(exc.id);
            attachments.push(...excAttachments);
        }

        return {
            version: DB_VERSION,
            exportDate: new Date().toISOString(),
            audit,
            exceptions,
            attachments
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

        // Import attachments
        if (data.attachments) {
            for (const attachment of data.attachments) {
                const existingAtt = await this.getById(STORES.ATTACHMENTS, attachment.id);
                if (!existingAtt) {
                    await this.add(STORES.ATTACHMENTS, attachment);
                }
            }
        }

        await this.logAction('audit', data.audit.id, 'import', null, { title: data.audit.title });

        return true;
    }

    async clearAllData() {
        await this.clear(STORES.AUDITS);
        await this.clear(STORES.EXCEPTIONS);
        await this.clear(STORES.ATTACHMENTS);
        await this.clear(STORES.AUDIT_TRAIL);
        await this.logAction('system', 'all', 'clear', null, { timestamp: new Date().toISOString() });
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

        // Calculate average resolution time
        const closedExceptions = exceptions.filter(e => e.status === 'Closed' && e.closure_date && e.created_at);
        let avgResolutionDays = 0;
        if (closedExceptions.length > 0) {
            const totalDays = closedExceptions.reduce((sum, e) => {
                const created = new Date(e.created_at);
                const closed = new Date(e.closure_date);
                return sum + Math.floor((closed - created) / (1000 * 60 * 60 * 24));
            }, 0);
            avgResolutionDays = Math.round(totalDays / closedExceptions.length);
        }

        return {
            total: exceptions.length,
            open,
            closed,
            avgResolutionDays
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

        // Get risk ratings for dynamic colors
        const riskRatings = await this.getAllRiskRatings();
        const ratingMap = new Map(riskRatings.map(r => [r.name, r]));

        // Group by department
        const distribution = {};

        for (const audit of audits) {
            const dept = audit.department || 'Unknown';
            if (!distribution[dept]) {
                distribution[dept] = {};
                for (const rating of riskRatings) {
                    distribution[dept][rating.name] = 0;
                }
            }
        }

        for (const exc of exceptions) {
            const audit = audits.find(a => a.id === exc.audit_id);
            if (audit) {
                const dept = audit.department || 'Unknown';
                if (distribution[dept] && exc.risk_rating) {
                    if (distribution[dept][exc.risk_rating] !== undefined) {
                        distribution[dept][exc.risk_rating]++;
                    }
                }
            }
        }

        return { distribution, riskRatings };
    }

    async getHistoricalTrends(years = 3) {
        const currentYear = new Date().getFullYear();
        const trends = [];

        for (let i = years - 1; i >= 0; i--) {
            const year = currentYear - i;
            const auditStats = await this.getAuditStats(year);
            const exceptionStats = await this.getExceptionStats(year);

            trends.push({
                year,
                ...auditStats,
                openExceptions: exceptionStats.open,
                closedExceptions: exceptionStats.closed,
                totalExceptions: exceptionStats.total,
                avgResolutionDays: exceptionStats.avgResolutionDays
            });
        }

        return trends;
    }
}

// Export singleton instance
const db = new AuditDatabase();
