/**
 * SGA-SE Main Application
 * Audit Management System - Single Page Application
 */

class AuditApp {
    constructor() {
        this.currentView = 'dashboard';
        this.currentAudit = null;
        this.currentException = null;
        this.settings = null;
        this.confirmCallback = null;

        this.init();
    }

    /**
     * Initialize the application
     */
    async init() {
        try {
            // Wait for database and i18n to be ready
            await db.ready;
            await i18n.ready;

            // Load settings
            this.settings = await db.getSettings();
            i18n.setLanguage(this.settings.lang);

            // Initialize UI
            this.initNavigation();
            this.initYearSelectors();
            this.initEventListeners();
            this.initThemeToggle();
            this.initGlobalSearch();
            this.initSidebarToggle();

            // Populate dynamic dropdowns
            await this.populateAllDropdowns();

            // Load initial view
            this.loadView('dashboard');

            console.log('Application initialized');
        } catch (error) {
            console.error('Failed to initialize application:', error);
            this.showToast('Failed to initialize application', 'error');
        }
    }

    // ==========================================
    // Navigation
    // ==========================================

    initNavigation() {
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const view = item.getAttribute('data-view');
                this.loadView(view);
            });
        });
    }

    loadView(viewName) {
        // Update navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.toggle('active', item.getAttribute('data-view') === viewName);
        });

        // Update views
        document.querySelectorAll('.view').forEach(view => {
            view.classList.toggle('active', view.id === `view-${viewName}`);
        });

        this.currentView = viewName;

        // Load view data
        switch (viewName) {
            case 'dashboard':
                this.loadDashboard();
                break;
            case 'audits':
                this.loadAudits();
                break;
            case 'findings':
                this.loadFindings();
                break;
            case 'reports':
                this.loadReports();
                break;
            case 'admin':
                this.loadAdmin();
                break;
            case 'settings':
                this.loadSettings();
                break;
        }
    }

    // ==========================================
    // Year Selectors
    // ==========================================

    initYearSelectors() {
        const currentYear = new Date().getFullYear();
        const years = [];
        for (let y = currentYear - 2; y <= currentYear + 3; y++) {
            years.push(y);
        }

        const selectors = [
            'dashboard-year',
            'audits-filter-year',
            'audit-cycle-year'
        ];

        selectors.forEach(id => {
            const select = document.getElementById(id);
            if (select) {
                select.innerHTML = '';
                years.forEach(year => {
                    const option = document.createElement('option');
                    option.value = year;
                    option.textContent = year;
                    if (year === currentYear) {
                        option.selected = true;
                    }
                    select.appendChild(option);
                });
            }
        });
    }

    // ==========================================
    // Event Listeners
    // ==========================================

    initEventListeners() {
        // Dashboard filters
        document.getElementById('dashboard-year')?.addEventListener('change', () => this.loadDashboard());
        document.getElementById('dashboard-quarter')?.addEventListener('change', () => this.loadDashboard());

        // Audits filters
        document.getElementById('audits-filter-year')?.addEventListener('change', () => this.loadAudits());
        document.getElementById('audits-filter-status')?.addEventListener('change', () => this.loadAudits());

        // Findings filters
        document.getElementById('findings-filter-status')?.addEventListener('change', () => this.loadFindings());
        document.getElementById('findings-filter-rating')?.addEventListener('change', () => this.loadFindings());

        // New Audit button
        document.getElementById('btn-new-audit')?.addEventListener('click', () => this.openAuditDrawer());

        // Audit form
        document.getElementById('audit-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveAudit();
        });

        // Audit drawer buttons
        document.getElementById('close-audit-drawer')?.addEventListener('click', () => this.closeAuditDrawer());
        document.getElementById('btn-delete-audit')?.addEventListener('click', () => this.confirmDeleteAudit());
        document.getElementById('btn-delete-audit-progress')?.addEventListener('click', () => this.confirmDeleteAudit());
        document.getElementById('btn-start-audit')?.addEventListener('click', () => this.startAudit());
        document.getElementById('btn-complete-audit')?.addEventListener('click', () => this.completeAudit());
        document.getElementById('btn-add-exception')?.addEventListener('click', () => this.openExceptionDrawer());

        // Exception form
        document.getElementById('exception-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveException();
        });

        // Exception drawer buttons
        document.getElementById('close-exception-drawer')?.addEventListener('click', () => this.closeExceptionDrawer());
        document.getElementById('btn-delete-exception')?.addEventListener('click', () => this.confirmDeleteException());
        document.getElementById('btn-send-reminder')?.addEventListener('click', () => this.sendReminder());
        document.getElementById('btn-close-exception')?.addEventListener('click', () => this.openCloseExceptionModal());
        document.getElementById('btn-reopen-exception')?.addEventListener('click', () => this.reopenException());
        document.getElementById('btn-add-comment')?.addEventListener('click', () => this.addComment());

        // Close exception modal
        document.getElementById('btn-confirm-close-exception')?.addEventListener('click', () => this.closeException());

        // Bulk reminder
        document.getElementById('btn-send-bulk-reminder')?.addEventListener('click', () => this.sendBulkReminders());
        document.getElementById('select-all-findings')?.addEventListener('change', (e) => this.toggleSelectAllFindings(e));

        // Settings
        document.getElementById('setting-language')?.addEventListener('change', (e) => this.changeLanguage(e.target.value));
        document.getElementById('setting-alert-days')?.addEventListener('change', (e) => this.changeAlertDays(e.target.value));

        // Import/Export
        document.getElementById('btn-export-backup')?.addEventListener('click', () => this.exportBackup());
        document.getElementById('btn-import-backup')?.addEventListener('click', () => document.getElementById('import-backup-input').click());
        document.getElementById('import-backup-input')?.addEventListener('change', (e) => this.importBackup(e));
        document.getElementById('btn-export-audit')?.addEventListener('click', () => this.exportSingleAudit());
        document.getElementById('btn-import-audit')?.addEventListener('click', () => document.getElementById('import-audit-input').click());
        document.getElementById('import-audit-input')?.addEventListener('change', (e) => this.importSingleAudit(e));
        document.getElementById('btn-clear-data')?.addEventListener('click', () => this.confirmClearData());

        // Reports
        document.getElementById('report-overdue')?.addEventListener('click', () => this.showOverdueReport());
        document.getElementById('report-upcoming')?.addEventListener('click', () => this.showUpcomingReport());
        document.getElementById('report-department')?.addEventListener('click', () => this.showDepartmentReport());
        document.getElementById('report-annual')?.addEventListener('click', () => this.showAnnualReport());
        document.getElementById('btn-close-report')?.addEventListener('click', () => this.closeReportOutput());

        // Modal close buttons
        document.querySelectorAll('.btn-close-modal, .btn-cancel-modal').forEach(btn => {
            btn.addEventListener('click', () => this.closeModals());
        });

        // Confirm modal
        document.getElementById('btn-confirm-action')?.addEventListener('click', () => {
            if (this.confirmCallback) {
                this.confirmCallback();
                this.closeModals();
            }
        });

        // Drawer overlay
        document.getElementById('drawer-overlay')?.addEventListener('click', () => {
            this.closeAuditDrawer();
            this.closeExceptionDrawer();
        });
    }

    // ==========================================
    // Dashboard
    // ==========================================

    async loadDashboard() {
        const year = parseInt(document.getElementById('dashboard-year')?.value) || new Date().getFullYear();
        const quarter = document.getElementById('dashboard-quarter')?.value || 'all';

        // Load KPIs
        const auditStats = await db.getAuditStats(year, quarter);
        const exceptionStats = await db.getExceptionStats(year);

        document.getElementById('kpi-planned').textContent = auditStats.planned;
        document.getElementById('kpi-inprogress').textContent = auditStats.inProgress;
        document.getElementById('kpi-completed').textContent = auditStats.completed;
        document.getElementById('kpi-open-exceptions').textContent = exceptionStats.open;

        // Load overdue list
        await this.loadOverdueList();

        // Load upcoming list
        await this.loadUpcomingList();

        // Load risk distribution chart
        await this.loadRiskChart(year, quarter);
    }

    async loadOverdueList() {
        const container = document.getElementById('overdue-list');
        const overdueExceptions = await db.getOverdueExceptions();

        if (overdueExceptions.length === 0) {
            container.innerHTML = `<p class="empty-state">${i18n.t('common.noItems')}</p>`;
            return;
        }

        const audits = await db.getAllAudits();
        const auditMap = new Map(audits.map(a => [a.id, a]));

        container.innerHTML = overdueExceptions.slice(0, 5).map(exc => {
            const audit = auditMap.get(exc.audit_id);
            return `
                <div class="card-item" data-exception-id="${exc.id}">
                    <span class="card-item-title">${exc.title}</span>
                    <span class="card-item-meta">
                        <span class="pill pill-${exc.risk_rating?.toLowerCase()}">${exc.risk_rating}</span>
                        <span class="overdue-date">${i18n.formatDate(exc.target_date)}</span>
                    </span>
                </div>
            `;
        }).join('');

        container.querySelectorAll('.card-item').forEach(item => {
            item.addEventListener('click', () => {
                this.openExceptionDrawerById(item.dataset.exceptionId);
            });
        });
    }

    async loadUpcomingList() {
        const container = document.getElementById('upcoming-list');
        const alertDays = this.settings?.alert_days || 14;
        const upcomingExceptions = await db.getUpcomingExceptions(alertDays);

        if (upcomingExceptions.length === 0) {
            container.innerHTML = `<p class="empty-state">${i18n.t('common.noItems')}</p>`;
            return;
        }

        container.innerHTML = upcomingExceptions.slice(0, 5).map(exc => `
            <div class="card-item" data-exception-id="${exc.id}">
                <span class="card-item-title">${exc.title}</span>
                <span class="card-item-meta">
                    <span class="pill pill-${exc.risk_rating?.toLowerCase()}">${exc.risk_rating}</span>
                    <span>${i18n.formatDate(exc.target_date)}</span>
                </span>
            </div>
        `).join('');

        container.querySelectorAll('.card-item').forEach(item => {
            item.addEventListener('click', () => {
                this.openExceptionDrawerById(item.dataset.exceptionId);
            });
        });
    }

    async loadRiskChart(year, quarter) {
        const container = document.getElementById('risk-chart');
        const result = await db.getRiskDistribution(year, quarter);
        const distribution = result.distribution;
        const riskRatings = result.riskRatings || [];
        const departments = Object.keys(distribution);

        if (departments.length === 0) {
            container.innerHTML = `<p class="empty-state">${i18n.t('common.noItems')}</p>`;
            return;
        }

        // Find max for scaling
        let maxTotal = 0;
        for (const dept of departments) {
            const total = Object.values(distribution[dept]).reduce((a, b) => a + b, 0);
            if (total > maxTotal) maxTotal = total;
        }
        if (maxTotal === 0) maxTotal = 1;

        const chartHtml = `
            <div class="bar-chart">
                ${departments.map(dept => {
                    const data = distribution[dept];
                    return `
                        <div class="bar-group">
                            <div class="bar-stack">
                                ${riskRatings.slice().reverse().map(rating => `
                                    <div class="bar-segment ${rating.name.toLowerCase()}"
                                         style="height: ${((data[rating.name] || 0) / maxTotal) * 200}px; background-color: ${rating.color}"
                                         title="${rating.name}: ${data[rating.name] || 0}"></div>
                                `).join('')}
                            </div>
                            <span class="bar-label">${dept}</span>
                        </div>
                    `;
                }).join('')}
            </div>
            <div class="chart-legend">
                ${riskRatings.map(rating => `
                    <div class="legend-item">
                        <span class="legend-color" style="background-color: ${rating.color}"></span>${rating.name}
                    </div>
                `).join('')}
            </div>
        `;

        container.innerHTML = chartHtml;
    }

    // ==========================================
    // Audits View
    // ==========================================

    async loadAudits() {
        const year = parseInt(document.getElementById('audits-filter-year')?.value) || new Date().getFullYear();
        const status = document.getElementById('audits-filter-status')?.value || 'all';

        let audits = await db.getAuditsByYear(year);

        if (status !== 'all') {
            audits = audits.filter(a => a.status === status);
        }

        // Sort by quarter then title
        audits.sort((a, b) => {
            if (a.planned_quarter !== b.planned_quarter) {
                return a.planned_quarter.localeCompare(b.planned_quarter);
            }
            return a.title.localeCompare(b.title);
        });

        const tbody = document.getElementById('audits-tbody');
        const emptyState = document.getElementById('audits-empty');
        const allExceptions = await db.getAllExceptions();

        if (audits.length === 0) {
            tbody.innerHTML = '';
            emptyState.style.display = 'block';
            return;
        }

        emptyState.style.display = 'none';

        tbody.innerHTML = audits.map(audit => {
            const exceptionCount = allExceptions.filter(e => e.audit_id === audit.id).length;
            const openCount = allExceptions.filter(e => e.audit_id === audit.id && e.status === 'Open').length;

            return `
                <tr data-audit-id="${audit.id}">
                    <td><strong>${audit.title}</strong></td>
                    <td>${audit.type}</td>
                    <td>${audit.planned_quarter} ${audit.cycle_year}</td>
                    <td>${i18n.formatDate(audit.scope_start)} - ${i18n.formatDate(audit.scope_end)}</td>
                    <td><span class="pill pill-${audit.status}">${i18n.getStatusLabel(audit.status)}</span></td>
                    <td>${audit.rating ? `<span class="pill pill-${audit.rating.toLowerCase().replace(/\s+/g, '-')}">${audit.rating}</span>` : '-'}</td>
                    <td>${exceptionCount > 0 ? `${openCount}/${exceptionCount}` : '-'}</td>
                </tr>
            `;
        }).join('');

        tbody.querySelectorAll('tr').forEach(row => {
            row.addEventListener('click', () => {
                this.openAuditDrawer(row.dataset.auditId);
            });
        });
    }

    // ==========================================
    // Audit Drawer
    // ==========================================

    async openAuditDrawer(auditId = null) {
        const drawer = document.getElementById('audit-drawer');
        const overlay = document.getElementById('drawer-overlay');
        const title = document.getElementById('audit-drawer-title');

        // Reset form
        document.getElementById('audit-form').reset();
        document.getElementById('audit-id').value = '';

        if (auditId) {
            const audit = await db.getAuditById(auditId);
            if (!audit) {
                this.showToast('Audit not found', 'error');
                return;
            }

            this.currentAudit = audit;
            title.textContent = i18n.t('drawer.editAudit');

            // Fill form
            document.getElementById('audit-id').value = audit.id;
            document.getElementById('audit-title').value = audit.title;
            document.getElementById('audit-type').value = audit.type;
            document.getElementById('audit-department').value = audit.department || '';
            document.getElementById('audit-cycle-year').value = audit.cycle_year;
            document.getElementById('audit-planned-quarter').value = audit.planned_quarter;
            document.getElementById('audit-scope-start').value = i18n.formatDateInput(audit.scope_start);
            document.getElementById('audit-scope-end').value = i18n.formatDateInput(audit.scope_end);
            document.getElementById('audit-focal-points').value = (audit.focal_points || []).join(', ');
            document.getElementById('audit-team').value = (audit.team || []).join(', ');
            document.getElementById('audit-work-start').value = i18n.formatDateInput(audit.work_start);
            document.getElementById('audit-work-end').value = i18n.formatDateInput(audit.work_end);
            document.getElementById('audit-rating').value = audit.rating || '';

            // Update status pill
            const statusPill = document.getElementById('audit-status-pill');
            statusPill.textContent = i18n.getStatusLabel(audit.status);
            statusPill.className = `pill pill-${audit.status}`;

            // Show/hide sections based on status
            this.updateAuditDrawerSections(audit.status);

            // Load exceptions
            await this.loadAuditExceptions(audit.id);
        } else {
            this.currentAudit = null;
            title.textContent = i18n.t('drawer.newAudit');

            // Set defaults
            const statusPill = document.getElementById('audit-status-pill');
            statusPill.textContent = i18n.getStatusLabel('planned');
            statusPill.className = 'pill pill-planned';

            this.updateAuditDrawerSections('new');
        }

        drawer.classList.add('open');
        overlay.classList.add('visible');
    }

    updateAuditDrawerSections(status) {
        const progressSection = document.getElementById('audit-progress-section');
        const completionSection = document.getElementById('audit-completion-section');
        const exceptionsSection = document.getElementById('audit-exceptions-section');
        const plannedActions = document.getElementById('audit-planned-actions');
        const progressActions = document.getElementById('audit-progress-actions');
        const completedActions = document.getElementById('audit-completed-actions');
        const deleteBtn = document.getElementById('btn-delete-audit');
        const startBtn = document.getElementById('btn-start-audit');

        // Hide all first
        progressSection.style.display = 'none';
        completionSection.style.display = 'none';
        exceptionsSection.style.display = 'none';
        plannedActions.style.display = 'none';
        progressActions.style.display = 'none';
        completedActions.style.display = 'none';

        switch (status) {
            case 'new':
                plannedActions.style.display = 'flex';
                deleteBtn.style.display = 'none';
                startBtn.style.display = 'none';
                break;
            case 'planned':
                plannedActions.style.display = 'flex';
                deleteBtn.style.display = 'block';
                startBtn.style.display = 'block';
                exceptionsSection.style.display = 'block';
                break;
            case 'in_progress':
                progressSection.style.display = 'block';
                completionSection.style.display = 'block';
                exceptionsSection.style.display = 'block';
                progressActions.style.display = 'flex';
                break;
            case 'completed':
                progressSection.style.display = 'block';
                completionSection.style.display = 'block';
                exceptionsSection.style.display = 'block';
                completedActions.style.display = 'flex';
                break;
        }
    }

    async loadAuditExceptions(auditId) {
        const container = document.getElementById('audit-exceptions-list');
        const exceptions = await db.getExceptionsByAudit(auditId);

        if (exceptions.length === 0) {
            container.innerHTML = `<p class="empty-state">${i18n.t('common.noItems')}</p>`;
            return;
        }

        container.innerHTML = exceptions.map(exc => `
            <div class="exception-item" data-exception-id="${exc.id}">
                <div class="exception-item-info">
                    <div class="exception-item-title">${exc.title}</div>
                    <div class="exception-item-meta">
                        <span class="exception-item-id">${exc.ref_id || ''}</span>
                        <span class="pill pill-${exc.risk_rating?.toLowerCase()}">${exc.risk_rating}</span>
                        <span class="pill pill-${exc.status?.toLowerCase()}">${exc.status}</span>
                    </div>
                </div>
            </div>
        `).join('');

        container.querySelectorAll('.exception-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.stopPropagation();
                this.openExceptionDrawerById(item.dataset.exceptionId);
            });
        });
    }

    closeAuditDrawer() {
        document.getElementById('audit-drawer').classList.remove('open');
        document.getElementById('drawer-overlay').classList.remove('visible');
        this.currentAudit = null;
    }

    async saveAudit() {
        const id = document.getElementById('audit-id').value;
        const title = document.getElementById('audit-title').value.trim();
        const type = document.getElementById('audit-type').value;
        const department = document.getElementById('audit-department').value;
        const cycleYear = parseInt(document.getElementById('audit-cycle-year').value);
        const plannedQuarter = document.getElementById('audit-planned-quarter').value;
        const scopeStart = document.getElementById('audit-scope-start').value;
        const scopeEnd = document.getElementById('audit-scope-end').value;
        const focalPoints = document.getElementById('audit-focal-points').value
            .split(',').map(s => s.trim()).filter(s => s);
        const team = document.getElementById('audit-team').value
            .split(',').map(s => s.trim()).filter(s => s);
        const workStart = document.getElementById('audit-work-start').value;
        const workEnd = document.getElementById('audit-work-end').value;
        const rating = document.getElementById('audit-rating').value;

        if (!title || !scopeStart || !scopeEnd) {
            this.showToast(i18n.t('toast.validationError'), 'error');
            return;
        }

        const auditData = {
            title,
            type,
            department,
            cycle_year: cycleYear,
            planned_quarter: plannedQuarter,
            scope_start: scopeStart,
            scope_end: scopeEnd,
            focal_points: focalPoints,
            team,
            work_start: workStart || null,
            work_end: workEnd || null,
            rating: rating || null
        };

        try {
            if (id) {
                auditData.id = id;
                auditData.status = this.currentAudit.status;
                auditData.created_at = this.currentAudit.created_at;
                await db.updateAudit(auditData);
            } else {
                auditData.status = 'planned';
                await db.createAudit(auditData);
            }

            this.showToast(i18n.t('toast.auditSaved'), 'success');
            this.closeAuditDrawer();
            this.loadAudits();
            this.loadDashboard();
        } catch (error) {
            console.error('Error saving audit:', error);
            this.showToast('Error saving audit', 'error');
        }
    }

    confirmDeleteAudit() {
        if (!this.currentAudit) return;

        this.showConfirmModal(
            i18n.t('modal.confirmDelete'),
            i18n.t('modal.deleteAuditMessage'),
            async () => {
                await db.deleteAudit(this.currentAudit.id);
                this.showToast(i18n.t('toast.auditDeleted'), 'success');
                this.closeAuditDrawer();
                this.loadAudits();
                this.loadDashboard();
            }
        );
    }

    async startAudit() {
        if (!this.currentAudit) return;

        const team = document.getElementById('audit-team').value
            .split(',').map(s => s.trim()).filter(s => s);

        this.currentAudit.status = 'in_progress';
        this.currentAudit.team = team;
        this.currentAudit.work_start = this.currentAudit.work_start || new Date().toISOString().split('T')[0];

        await db.updateAudit(this.currentAudit);
        this.showToast(i18n.t('toast.auditStarted'), 'success');

        // Refresh drawer
        await this.openAuditDrawer(this.currentAudit.id);
        this.loadAudits();
        this.loadDashboard();
    }

    async completeAudit() {
        if (!this.currentAudit) return;

        const workEnd = document.getElementById('audit-work-end').value;
        const rating = document.getElementById('audit-rating').value;

        if (!workEnd) {
            this.showToast(i18n.t('toast.workEndRequired'), 'error');
            return;
        }

        if (!rating) {
            this.showToast(i18n.t('toast.ratingRequired'), 'error');
            return;
        }

        this.currentAudit.status = 'completed';
        this.currentAudit.work_end = workEnd;
        this.currentAudit.rating = rating;

        await db.updateAudit(this.currentAudit);
        this.showToast(i18n.t('toast.auditCompleted'), 'success');

        // Refresh drawer
        await this.openAuditDrawer(this.currentAudit.id);
        this.loadAudits();
        this.loadDashboard();
    }

    // ==========================================
    // Findings View
    // ==========================================

    async loadFindings() {
        const status = document.getElementById('findings-filter-status')?.value || 'all';
        const rating = document.getElementById('findings-filter-rating')?.value || 'all';

        let exceptions = await db.getAllExceptions();
        const audits = await db.getAllAudits();
        const auditMap = new Map(audits.map(a => [a.id, a]));

        if (status !== 'all') {
            exceptions = exceptions.filter(e => e.status === status);
        }

        if (rating !== 'all') {
            exceptions = exceptions.filter(e => e.risk_rating === rating);
        }

        // Sort by target date
        exceptions.sort((a, b) => {
            if (!a.target_date) return 1;
            if (!b.target_date) return -1;
            return new Date(a.target_date) - new Date(b.target_date);
        });

        const tbody = document.getElementById('findings-tbody');
        const emptyState = document.getElementById('findings-empty');

        if (exceptions.length === 0) {
            tbody.innerHTML = '';
            emptyState.style.display = 'block';
            return;
        }

        emptyState.style.display = 'none';

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        tbody.innerHTML = exceptions.map(exc => {
            const audit = auditMap.get(exc.audit_id);
            const targetDate = exc.target_date ? new Date(exc.target_date) : null;
            const isOverdue = exc.status === 'Open' && targetDate && targetDate < today;

            return `
                <tr data-exception-id="${exc.id}">
                    <td><input type="checkbox" class="finding-checkbox" data-id="${exc.id}"></td>
                    <td>${exc.ref_id || '-'}</td>
                    <td><strong>${exc.title}</strong></td>
                    <td>${audit?.title || '-'}</td>
                    <td><span class="pill pill-${exc.risk_rating?.toLowerCase()}">${exc.risk_rating}</span></td>
                    <td class="${isOverdue ? 'text-danger' : ''}">${i18n.formatDate(exc.target_date)}</td>
                    <td>${exc.responsible || '-'}</td>
                    <td><span class="pill pill-${exc.status?.toLowerCase()}">${i18n.getStatusLabel(exc.status)}</span></td>
                </tr>
            `;
        }).join('');

        tbody.querySelectorAll('tr').forEach(row => {
            row.addEventListener('click', (e) => {
                if (e.target.type !== 'checkbox') {
                    this.openExceptionDrawerById(row.dataset.exceptionId);
                }
            });
        });
    }

    toggleSelectAllFindings(e) {
        const checkboxes = document.querySelectorAll('.finding-checkbox');
        checkboxes.forEach(cb => cb.checked = e.target.checked);
    }

    async sendBulkReminders() {
        const checkboxes = document.querySelectorAll('.finding-checkbox:checked');
        if (checkboxes.length === 0) {
            this.showToast('No exceptions selected', 'warning');
            return;
        }

        const ids = Array.from(checkboxes).map(cb => cb.dataset.id);
        const exceptions = await Promise.all(ids.map(id => db.getExceptionById(id)));

        // Group by responsible
        const byResponsible = {};
        for (const exc of exceptions) {
            const key = exc.responsible || 'unknown';
            if (!byResponsible[key]) {
                byResponsible[key] = [];
            }
            byResponsible[key].push(exc);
        }

        // Create mailto links
        for (const [responsible, excList] of Object.entries(byResponsible)) {
            const subject = `Reminder: ${excList.length} Action(s) Required`;
            const body = excList.map(exc =>
                `- ${exc.ref_id || ''} ${exc.title} (Target: ${i18n.formatDate(exc.target_date)})`
            ).join('\n');

            const mailto = `mailto:${responsible}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
            window.open(mailto, '_blank');
        }
    }

    // ==========================================
    // Exception Drawer
    // ==========================================

    async openExceptionDrawer(auditId = null) {
        const drawer = document.getElementById('exception-drawer');
        const overlay = document.getElementById('drawer-overlay');
        const title = document.getElementById('exception-drawer-title');

        // Reset form
        document.getElementById('exception-form').reset();
        document.getElementById('exception-id').value = '';
        document.getElementById('exception-audit-id').value = auditId || this.currentAudit?.id || '';

        this.currentException = null;
        title.textContent = i18n.t('drawer.newException');

        // Set default responsible from audit focal points
        if (this.currentAudit?.focal_points?.length > 0) {
            document.getElementById('exception-responsible').value = this.currentAudit.focal_points[0];
        }

        // Update status pill
        const statusPill = document.getElementById('exception-status-pill');
        statusPill.textContent = i18n.getStatusLabel('Open');
        statusPill.className = 'pill pill-open';

        // Show/hide sections
        document.getElementById('exception-closure-section').style.display = 'none';
        document.getElementById('exception-open-actions').style.display = 'flex';
        document.getElementById('exception-closed-actions').style.display = 'none';

        // Clear comments
        document.getElementById('exception-comments-list').innerHTML = '';

        drawer.classList.add('open');
        overlay.classList.add('visible');
    }

    async openExceptionDrawerById(exceptionId) {
        const exception = await db.getExceptionById(exceptionId);
        if (!exception) {
            this.showToast('Exception not found', 'error');
            return;
        }

        const drawer = document.getElementById('exception-drawer');
        const overlay = document.getElementById('drawer-overlay');
        const title = document.getElementById('exception-drawer-title');

        this.currentException = exception;
        title.textContent = i18n.t('drawer.editException');

        // Fill form
        document.getElementById('exception-id').value = exception.id;
        document.getElementById('exception-audit-id').value = exception.audit_id;
        document.getElementById('exception-ref-id').value = exception.ref_id || '';
        document.getElementById('exception-risk-rating').value = exception.risk_rating || 'Observation';
        document.getElementById('exception-title').value = exception.title;
        document.getElementById('exception-description').value = exception.description || '';
        document.getElementById('exception-implication').value = exception.implication || '';
        document.getElementById('exception-recommendation').value = exception.recommendation || '';
        document.getElementById('exception-mgmt-response').value = exception.mgmt_response || '';
        document.getElementById('exception-root-cause').value = exception.root_cause || '';
        document.getElementById('exception-action-plan').value = exception.action_plan || '';
        document.getElementById('exception-target-date').value = i18n.formatDateInput(exception.target_date);
        document.getElementById('exception-responsible').value = exception.responsible || '';

        // Update status pill
        const statusPill = document.getElementById('exception-status-pill');
        statusPill.textContent = i18n.getStatusLabel(exception.status);
        statusPill.className = `pill pill-${exception.status.toLowerCase()}`;

        // Show/hide sections based on status
        if (exception.status === 'Closed') {
            document.getElementById('exception-closure-section').style.display = 'block';
            document.getElementById('exception-closure-evidence').value = exception.closure_evidence || '';
            document.getElementById('exception-closure-date').textContent = i18n.formatDate(exception.closure_date);
            document.getElementById('exception-open-actions').style.display = 'none';
            document.getElementById('exception-closed-actions').style.display = 'flex';
        } else {
            document.getElementById('exception-closure-section').style.display = 'none';
            document.getElementById('exception-open-actions').style.display = 'flex';
            document.getElementById('exception-closed-actions').style.display = 'none';
        }

        // Load comments
        this.loadExceptionComments(exception.comments || []);

        drawer.classList.add('open');
        overlay.classList.add('visible');
    }

    loadExceptionComments(comments) {
        const container = document.getElementById('exception-comments-list');

        if (comments.length === 0) {
            container.innerHTML = `<p class="empty-state">${i18n.t('common.noItems')}</p>`;
            return;
        }

        container.innerHTML = comments.map(comment => `
            <div class="comment-item">
                <div class="comment-header">
                    <span class="comment-date">${i18n.formatDate(comment.date, { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <div class="comment-text">${comment.text}</div>
            </div>
        `).join('');
    }

    closeExceptionDrawer() {
        document.getElementById('exception-drawer').classList.remove('open');
        if (!document.getElementById('audit-drawer').classList.contains('open')) {
            document.getElementById('drawer-overlay').classList.remove('visible');
        }
        this.currentException = null;
    }

    async saveException() {
        const id = document.getElementById('exception-id').value;
        const auditId = document.getElementById('exception-audit-id').value;
        const refId = document.getElementById('exception-ref-id').value.trim();
        const riskRating = document.getElementById('exception-risk-rating').value;
        const title = document.getElementById('exception-title').value.trim();
        const description = document.getElementById('exception-description').value.trim();
        const implication = document.getElementById('exception-implication').value.trim();
        const recommendation = document.getElementById('exception-recommendation').value.trim();
        const mgmtResponse = document.getElementById('exception-mgmt-response').value.trim();
        const rootCause = document.getElementById('exception-root-cause').value.trim();
        const actionPlan = document.getElementById('exception-action-plan').value.trim();
        const targetDate = document.getElementById('exception-target-date').value;
        const responsible = document.getElementById('exception-responsible').value.trim();

        if (!title || !description) {
            this.showToast(i18n.t('toast.validationError'), 'error');
            return;
        }

        const exceptionData = {
            audit_id: auditId,
            ref_id: refId,
            risk_rating: riskRating,
            title,
            description,
            implication,
            recommendation,
            mgmt_response: mgmtResponse,
            root_cause: rootCause,
            action_plan: actionPlan,
            target_date: targetDate || null,
            responsible
        };

        try {
            if (id) {
                exceptionData.id = id;
                exceptionData.status = this.currentException.status;
                exceptionData.comments = this.currentException.comments || [];
                exceptionData.closure_evidence = this.currentException.closure_evidence;
                exceptionData.closure_date = this.currentException.closure_date;
                exceptionData.created_at = this.currentException.created_at;
                await db.updateException(exceptionData);
            } else {
                exceptionData.status = 'Open';
                exceptionData.comments = [];
                await db.createException(exceptionData);
            }

            this.showToast(i18n.t('toast.exceptionSaved'), 'success');
            this.closeExceptionDrawer();

            // Refresh views
            if (this.currentAudit) {
                await this.loadAuditExceptions(this.currentAudit.id);
            }
            this.loadFindings();
            this.loadDashboard();
        } catch (error) {
            console.error('Error saving exception:', error);
            this.showToast('Error saving exception', 'error');
        }
    }

    confirmDeleteException() {
        if (!this.currentException) return;

        this.showConfirmModal(
            i18n.t('modal.confirmDelete'),
            i18n.t('modal.deleteExceptionMessage'),
            async () => {
                await db.deleteException(this.currentException.id);
                this.showToast(i18n.t('toast.exceptionDeleted'), 'success');
                this.closeExceptionDrawer();

                if (this.currentAudit) {
                    await this.loadAuditExceptions(this.currentAudit.id);
                }
                this.loadFindings();
                this.loadDashboard();
            }
        );
    }

    openCloseExceptionModal() {
        document.getElementById('close-exception-modal').style.display = 'flex';
        document.getElementById('closure-evidence-input').value = '';
    }

    async closeException() {
        const evidence = document.getElementById('closure-evidence-input').value.trim();

        if (!evidence) {
            this.showToast(i18n.t('toast.closureEvidenceRequired'), 'error');
            return;
        }

        this.currentException.status = 'Closed';
        this.currentException.closure_evidence = evidence;
        this.currentException.closure_date = new Date().toISOString();

        await db.updateException(this.currentException);
        this.showToast(i18n.t('toast.exceptionClosed'), 'success');

        this.closeModals();
        this.closeExceptionDrawer();

        if (this.currentAudit) {
            await this.loadAuditExceptions(this.currentAudit.id);
        }
        this.loadFindings();
        this.loadDashboard();
    }

    async reopenException() {
        if (!this.currentException) return;

        this.currentException.status = 'Open';
        this.currentException.closure_evidence = null;
        this.currentException.closure_date = null;

        await db.updateException(this.currentException);
        this.showToast(i18n.t('toast.exceptionReopened'), 'success');

        // Refresh drawer
        await this.openExceptionDrawerById(this.currentException.id);

        if (this.currentAudit) {
            await this.loadAuditExceptions(this.currentAudit.id);
        }
        this.loadFindings();
        this.loadDashboard();
    }

    async addComment() {
        if (!this.currentException) return;

        const textarea = document.getElementById('new-comment');
        const text = textarea.value.trim();

        if (!text) return;

        const comment = {
            date: new Date().toISOString(),
            text
        };

        this.currentException.comments = this.currentException.comments || [];
        this.currentException.comments.push(comment);

        await db.updateException(this.currentException);
        this.showToast(i18n.t('toast.commentAdded'), 'success');

        textarea.value = '';
        this.loadExceptionComments(this.currentException.comments);
    }

    sendReminder() {
        if (!this.currentException) return;

        const exc = this.currentException;
        const subject = i18n.t('email.reminderSubject', { title: exc.title });
        const body = i18n.t('email.reminderBody', {
            responsible: exc.responsible || 'Team',
            refId: exc.ref_id || 'N/A',
            title: exc.title,
            rating: exc.risk_rating,
            targetDate: i18n.formatDate(exc.target_date),
            description: exc.description
        });

        const mailto = `mailto:${exc.responsible || ''}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        window.open(mailto, '_blank');
    }

    // ==========================================
    // Reports
    // ==========================================

    loadReports() {
        // Hide report output
        document.getElementById('report-output').style.display = 'none';
    }

    async showOverdueReport() {
        const output = document.getElementById('report-output');
        const title = document.getElementById('report-output-title');
        const filters = document.getElementById('report-filters');
        const content = document.getElementById('report-content');

        title.textContent = i18n.t('reports.overdueList');
        filters.innerHTML = '';

        const overdueExceptions = await db.getOverdueExceptions();
        const audits = await db.getAllAudits();
        const auditMap = new Map(audits.map(a => [a.id, a]));

        if (overdueExceptions.length === 0) {
            content.innerHTML = `<p class="empty-state">${i18n.t('common.noItems')}</p>`;
        } else {
            content.innerHTML = `
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Title</th>
                            <th>Audit</th>
                            <th>Rating</th>
                            <th>Target Date</th>
                            <th>Days Overdue</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${overdueExceptions.map(exc => {
                            const audit = auditMap.get(exc.audit_id);
                            const daysOverdue = Math.floor((new Date() - new Date(exc.target_date)) / (1000 * 60 * 60 * 24));
                            return `
                                <tr class="cursor-pointer" data-exception-id="${exc.id}">
                                    <td>${exc.ref_id || '-'}</td>
                                    <td>${exc.title}</td>
                                    <td>${audit?.title || '-'}</td>
                                    <td><span class="pill pill-${exc.risk_rating?.toLowerCase()}">${exc.risk_rating}</span></td>
                                    <td class="text-danger">${i18n.formatDate(exc.target_date)}</td>
                                    <td class="text-danger">${daysOverdue}</td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            `;

            content.querySelectorAll('tr[data-exception-id]').forEach(row => {
                row.addEventListener('click', () => {
                    this.openExceptionDrawerById(row.dataset.exceptionId);
                });
            });
        }

        output.style.display = 'block';
    }

    async showUpcomingReport() {
        const output = document.getElementById('report-output');
        const title = document.getElementById('report-output-title');
        const filters = document.getElementById('report-filters');
        const content = document.getElementById('report-content');

        const alertDays = this.settings?.alert_days || 14;
        title.textContent = `${i18n.t('reports.upcomingList')} (${alertDays} days)`;
        filters.innerHTML = '';

        const upcomingExceptions = await db.getUpcomingExceptions(alertDays);
        const audits = await db.getAllAudits();
        const auditMap = new Map(audits.map(a => [a.id, a]));

        if (upcomingExceptions.length === 0) {
            content.innerHTML = `<p class="empty-state">${i18n.t('common.noItems')}</p>`;
        } else {
            content.innerHTML = `
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Title</th>
                            <th>Audit</th>
                            <th>Rating</th>
                            <th>Target Date</th>
                            <th>Days Left</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${upcomingExceptions.map(exc => {
                            const audit = auditMap.get(exc.audit_id);
                            const daysLeft = Math.floor((new Date(exc.target_date) - new Date()) / (1000 * 60 * 60 * 24));
                            return `
                                <tr class="cursor-pointer" data-exception-id="${exc.id}">
                                    <td>${exc.ref_id || '-'}</td>
                                    <td>${exc.title}</td>
                                    <td>${audit?.title || '-'}</td>
                                    <td><span class="pill pill-${exc.risk_rating?.toLowerCase()}">${exc.risk_rating}</span></td>
                                    <td>${i18n.formatDate(exc.target_date)}</td>
                                    <td>${daysLeft}</td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            `;

            content.querySelectorAll('tr[data-exception-id]').forEach(row => {
                row.addEventListener('click', () => {
                    this.openExceptionDrawerById(row.dataset.exceptionId);
                });
            });
        }

        output.style.display = 'block';
    }

    async showDepartmentReport() {
        const output = document.getElementById('report-output');
        const title = document.getElementById('report-output-title');
        const filters = document.getElementById('report-filters');
        const content = document.getElementById('report-content');

        title.textContent = i18n.t('reports.departmentView');

        // Get unique departments
        const audits = await db.getAllAudits();
        const departments = [...new Set(audits.map(a => a.department).filter(d => d))];

        filters.innerHTML = `
            <select id="report-dept-filter" class="select-input">
                <option value="">${i18n.t('reports.selectDepartment')}</option>
                ${departments.map(d => `<option value="${d}">${d}</option>`).join('')}
            </select>
            <select id="report-status-filter" class="select-input">
                <option value="all">${i18n.t('common.all')}</option>
                <option value="Open">${i18n.t('status.open')}</option>
                <option value="Closed">${i18n.t('status.closed')}</option>
            </select>
        `;

        const updateReport = async () => {
            const dept = document.getElementById('report-dept-filter').value;
            const status = document.getElementById('report-status-filter').value;

            if (!dept) {
                content.innerHTML = `<p class="empty-state">${i18n.t('reports.selectDepartment')}</p>`;
                return;
            }

            const deptAudits = audits.filter(a => a.department === dept);
            const auditIds = deptAudits.map(a => a.id);

            let exceptions = await db.getAllExceptions();
            exceptions = exceptions.filter(e => auditIds.includes(e.audit_id));

            if (status !== 'all') {
                exceptions = exceptions.filter(e => e.status === status);
            }

            const auditMap = new Map(deptAudits.map(a => [a.id, a]));

            if (exceptions.length === 0) {
                content.innerHTML = `<p class="empty-state">${i18n.t('common.noItems')}</p>`;
            } else {
                content.innerHTML = `
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Title</th>
                                <th>Audit</th>
                                <th>Rating</th>
                                <th>Status</th>
                                <th>Target Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${exceptions.map(exc => {
                                const audit = auditMap.get(exc.audit_id);
                                return `
                                    <tr class="cursor-pointer" data-exception-id="${exc.id}">
                                        <td>${exc.ref_id || '-'}</td>
                                        <td>${exc.title}</td>
                                        <td>${audit?.title || '-'}</td>
                                        <td><span class="pill pill-${exc.risk_rating?.toLowerCase()}">${exc.risk_rating}</span></td>
                                        <td><span class="pill pill-${exc.status?.toLowerCase()}">${exc.status}</span></td>
                                        <td>${i18n.formatDate(exc.target_date)}</td>
                                    </tr>
                                `;
                            }).join('')}
                        </tbody>
                    </table>
                `;

                content.querySelectorAll('tr[data-exception-id]').forEach(row => {
                    row.addEventListener('click', () => {
                        this.openExceptionDrawerById(row.dataset.exceptionId);
                    });
                });
            }
        };

        document.getElementById('report-dept-filter').addEventListener('change', updateReport);
        document.getElementById('report-status-filter').addEventListener('change', updateReport);

        content.innerHTML = `<p class="empty-state">${i18n.t('reports.selectDepartment')}</p>`;
        output.style.display = 'block';
    }

    async showAnnualReport() {
        const output = document.getElementById('report-output');
        const title = document.getElementById('report-output-title');
        const filters = document.getElementById('report-filters');
        const content = document.getElementById('report-content');

        title.textContent = i18n.t('reports.annualSummary');

        const currentYear = new Date().getFullYear();
        const years = [];
        for (let y = currentYear - 2; y <= currentYear + 1; y++) {
            years.push(y);
        }

        filters.innerHTML = `
            <select id="report-year-filter" class="select-input">
                ${years.map(y => `<option value="${y}" ${y === currentYear ? 'selected' : ''}>${y}</option>`).join('')}
            </select>
        `;

        const updateReport = async () => {
            const year = parseInt(document.getElementById('report-year-filter').value);

            const auditStats = await db.getAuditStats(year);
            const exceptionStats = await db.getExceptionStats(year);

            const closureRate = exceptionStats.total > 0
                ? Math.round((exceptionStats.closed / exceptionStats.total) * 100)
                : 0;

            content.innerHTML = `
                <div class="kpi-grid" style="margin-bottom: var(--space-lg);">
                    <div class="kpi-card">
                        <div class="kpi-label">${i18n.t('reports.totalAudits')}</div>
                        <div class="kpi-value">${auditStats.total}</div>
                    </div>
                    <div class="kpi-card">
                        <div class="kpi-label">${i18n.t('reports.totalExceptions')}</div>
                        <div class="kpi-value">${exceptionStats.total}</div>
                    </div>
                    <div class="kpi-card">
                        <div class="kpi-label">${i18n.t('reports.closureRate')}</div>
                        <div class="kpi-value">${closureRate}%</div>
                    </div>
                </div>
                <div class="dashboard-grid">
                    <div class="dashboard-card">
                        <h3>Audit Status</h3>
                        <div class="card-content">
                            <div class="card-item">
                                <span>${i18n.t('status.planned')}</span>
                                <span class="pill pill-planned">${auditStats.planned}</span>
                            </div>
                            <div class="card-item">
                                <span>${i18n.t('status.inProgress')}</span>
                                <span class="pill pill-in-progress">${auditStats.inProgress}</span>
                            </div>
                            <div class="card-item">
                                <span>${i18n.t('status.completed')}</span>
                                <span class="pill pill-completed">${auditStats.completed}</span>
                            </div>
                        </div>
                    </div>
                    <div class="dashboard-card">
                        <h3>Exception Status</h3>
                        <div class="card-content">
                            <div class="card-item">
                                <span>${i18n.t('status.open')}</span>
                                <span class="pill pill-open">${exceptionStats.open}</span>
                            </div>
                            <div class="card-item">
                                <span>${i18n.t('status.closed')}</span>
                                <span class="pill pill-closed">${exceptionStats.closed}</span>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        };

        document.getElementById('report-year-filter').addEventListener('change', updateReport);

        await updateReport();
        output.style.display = 'block';
    }

    closeReportOutput() {
        document.getElementById('report-output').style.display = 'none';
    }

    // ==========================================
    // Settings
    // ==========================================

    async loadSettings() {
        this.settings = await db.getSettings();

        document.getElementById('setting-language').value = this.settings.lang;
        document.getElementById('setting-alert-days').value = this.settings.alert_days;

        // Load audit list for export selector
        const audits = await db.getAllAudits();
        const select = document.getElementById('export-audit-select');
        select.innerHTML = audits.map(a =>
            `<option value="${a.id}">${a.title} (${a.cycle_year})</option>`
        ).join('');
    }

    async changeLanguage(lang) {
        i18n.setLanguage(lang);
        this.settings.lang = lang;
        await db.saveSettings(this.settings);
        this.showToast(i18n.t('toast.settingsSaved'), 'success');
    }

    async changeAlertDays(days) {
        this.settings.alert_days = parseInt(days) || 14;
        await db.saveSettings(this.settings);
        this.showToast(i18n.t('toast.settingsSaved'), 'success');
    }

    async exportBackup() {
        try {
            const backup = await db.exportFullBackup();
            const json = JSON.stringify(backup, null, 2);
            const blob = new Blob([json], { type: 'application/json' });
            const url = URL.createObjectURL(blob);

            const a = document.createElement('a');
            a.href = url;
            a.download = `sga-se-backup-${new Date().toISOString().split('T')[0]}.json`;
            a.click();

            URL.revokeObjectURL(url);
            this.showToast(i18n.t('toast.dataExported'), 'success');
        } catch (error) {
            console.error('Export error:', error);
            this.showToast('Export failed', 'error');
        }
    }

    async importBackup(event) {
        const file = event.target.files[0];
        if (!file) return;

        try {
            const text = await file.text();
            const backup = JSON.parse(text);
            await db.importFullBackup(backup);

            this.showToast(i18n.t('toast.dataImported'), 'success');
            this.loadDashboard();
            this.loadAudits();
            this.loadFindings();
            this.loadSettings();
        } catch (error) {
            console.error('Import error:', error);
            this.showToast(i18n.t('toast.importError'), 'error');
        }

        event.target.value = '';
    }

    async exportSingleAudit() {
        const auditId = document.getElementById('export-audit-select').value;
        if (!auditId) return;

        try {
            const data = await db.exportAudit(auditId);
            const json = JSON.stringify(data, null, 2);
            const blob = new Blob([json], { type: 'application/json' });
            const url = URL.createObjectURL(blob);

            const a = document.createElement('a');
            a.href = url;
            a.download = `audit-${data.audit.title.replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.json`;
            a.click();

            URL.revokeObjectURL(url);
            this.showToast(i18n.t('toast.dataExported'), 'success');
        } catch (error) {
            console.error('Export error:', error);
            this.showToast('Export failed', 'error');
        }
    }

    async importSingleAudit(event) {
        const file = event.target.files[0];
        if (!file) return;

        try {
            const text = await file.text();
            const data = JSON.parse(text);
            await db.importAudit(data);

            this.showToast(i18n.t('toast.dataImported'), 'success');
            this.loadAudits();
            this.loadFindings();
            this.loadDashboard();
            this.loadSettings();
        } catch (error) {
            console.error('Import error:', error);
            this.showToast(i18n.t('toast.importError'), 'error');
        }

        event.target.value = '';
    }

    confirmClearData() {
        this.showConfirmModal(
            i18n.t('settings.clearData'),
            i18n.t('modal.clearDataMessage'),
            async () => {
                await db.clearAllData();
                this.showToast(i18n.t('toast.dataCleared'), 'success');
                this.loadDashboard();
                this.loadAudits();
                this.loadFindings();
                this.loadSettings();
            }
        );
    }

    // ==========================================
    // Modal Helpers
    // ==========================================

    showConfirmModal(title, message, callback) {
        document.getElementById('confirm-modal-title').textContent = title;
        document.getElementById('confirm-modal-message').textContent = message;
        document.getElementById('confirm-modal').style.display = 'flex';
        this.confirmCallback = callback;
    }

    closeModals() {
        document.getElementById('confirm-modal').style.display = 'none';
        document.getElementById('close-exception-modal').style.display = 'none';
        this.confirmCallback = null;
    }

    // ==========================================
    // Toast Notifications
    // ==========================================

    showToast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;

        container.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // ==========================================
    // Administration
    // ==========================================

    async loadAdmin() {
        // Initialize admin tabs
        this.initAdminTabs();

        // Load all entity tables
        await this.loadDepartmentsTable();
        await this.loadActivitiesTable();
        await this.loadRiskRatingsTable();
        await this.loadAuditRatingsTable();
    }

    initAdminTabs() {
        const tabs = document.querySelectorAll('.admin-tab');
        const contents = document.querySelectorAll('.admin-tab-content');

        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const target = tab.dataset.tab;

                tabs.forEach(t => t.classList.remove('active'));
                contents.forEach(c => c.classList.remove('active'));

                tab.classList.add('active');
                document.getElementById(`admin-${target}`)?.classList.add('active');
            });
        });
    }

    async loadDepartmentsTable() {
        const tbody = document.getElementById('departments-tbody');
        if (!tbody) return;

        const departments = await db.getAllDepartments();

        tbody.innerHTML = departments.map(dept => `
            <tr data-id="${dept.id}">
                <td>${dept.name}</td>
                <td>${dept.code}</td>
                <td>${dept.order}</td>
                <td><span class="pill ${dept.active ? 'pill-completed' : 'pill-closed'}">${dept.active ? 'Active' : 'Inactive'}</span></td>
                <td>
                    <button class="btn btn-sm btn-ghost btn-edit-dept" data-id="${dept.id}">Edit</button>
                    <button class="btn btn-sm btn-ghost text-danger btn-delete-dept" data-id="${dept.id}">Delete</button>
                </td>
            </tr>
        `).join('');

        // Add event listeners
        tbody.querySelectorAll('.btn-edit-dept').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.editDepartment(btn.dataset.id);
            });
        });

        tbody.querySelectorAll('.btn-delete-dept').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.deleteDepartment(btn.dataset.id);
            });
        });
    }

    async loadActivitiesTable() {
        const tbody = document.getElementById('activities-tbody');
        if (!tbody) return;

        const activities = await db.getAllActivities();

        tbody.innerHTML = activities.map(act => `
            <tr data-id="${act.id}">
                <td>${act.name}</td>
                <td>${act.code}</td>
                <td>${act.order}</td>
                <td><span class="pill ${act.active ? 'pill-completed' : 'pill-closed'}">${act.active ? 'Active' : 'Inactive'}</span></td>
                <td>
                    <button class="btn btn-sm btn-ghost btn-edit-act" data-id="${act.id}">Edit</button>
                    <button class="btn btn-sm btn-ghost text-danger btn-delete-act" data-id="${act.id}">Delete</button>
                </td>
            </tr>
        `).join('');
    }

    async loadRiskRatingsTable() {
        const tbody = document.getElementById('risk-ratings-tbody');
        if (!tbody) return;

        const ratings = await db.getAllRiskRatings();

        tbody.innerHTML = ratings.map(r => `
            <tr data-id="${r.id}">
                <td>${r.name}</td>
                <td>${r.code}</td>
                <td>${r.level}</td>
                <td><span style="display:inline-block;width:20px;height:20px;border-radius:4px;background:${r.color}"></span></td>
                <td><span class="pill ${r.active ? 'pill-completed' : 'pill-closed'}">${r.active ? 'Active' : 'Inactive'}</span></td>
                <td>
                    <button class="btn btn-sm btn-ghost btn-edit-risk" data-id="${r.id}">Edit</button>
                </td>
            </tr>
        `).join('');
    }

    async loadAuditRatingsTable() {
        const tbody = document.getElementById('audit-ratings-tbody');
        if (!tbody) return;

        const ratings = await db.getAllAuditRatings();

        tbody.innerHTML = ratings.map(r => `
            <tr data-id="${r.id}">
                <td>${r.name}</td>
                <td>${r.code}</td>
                <td>${r.level}</td>
                <td><span style="display:inline-block;width:20px;height:20px;border-radius:4px;background:${r.color}"></span></td>
                <td><span class="pill ${r.active ? 'pill-completed' : 'pill-closed'}">${r.active ? 'Active' : 'Inactive'}</span></td>
                <td>
                    <button class="btn btn-sm btn-ghost btn-edit-audit-rating" data-id="${r.id}">Edit</button>
                </td>
            </tr>
        `).join('');
    }

    async editDepartment(id) {
        // Placeholder for edit functionality
        this.showToast('Edit department: ' + id, 'info');
    }

    async deleteDepartment(id) {
        this.showConfirmModal(
            'Delete Department',
            'Are you sure you want to delete this department?',
            async () => {
                await db.deleteDepartment(id);
                this.showToast('Department deleted', 'success');
                this.loadDepartmentsTable();
            }
        );
    }

    // ==========================================
    // Dynamic Dropdown Population
    // ==========================================

    async populateDepartmentDropdowns() {
        const departments = await db.getAllDepartments(true);
        const selects = document.querySelectorAll('select[data-populate="departments"]');

        selects.forEach(select => {
            const currentValue = select.value;
            const placeholder = select.dataset.placeholder || 'Select Department';

            select.innerHTML = `<option value="">${placeholder}</option>`;
            departments.forEach(dept => {
                const option = document.createElement('option');
                option.value = dept.name;
                option.textContent = dept.name;
                select.appendChild(option);
            });

            if (currentValue) select.value = currentValue;
        });
    }

    async populateRiskRatingDropdowns() {
        const ratings = await db.getAllRiskRatings(true);
        const selects = document.querySelectorAll('select[data-populate="risk-ratings"]');

        selects.forEach(select => {
            const currentValue = select.value;
            const placeholder = select.dataset.placeholder || 'Select Rating';

            select.innerHTML = `<option value="">${placeholder}</option>`;
            ratings.forEach(rating => {
                const option = document.createElement('option');
                option.value = rating.name;
                option.textContent = rating.name;
                select.appendChild(option);
            });

            if (currentValue) select.value = currentValue;
        });
    }

    async populateAuditRatingDropdowns() {
        const ratings = await db.getAllAuditRatings(true);
        const selects = document.querySelectorAll('select[data-populate="audit-ratings"]');

        selects.forEach(select => {
            const currentValue = select.value;
            const placeholder = select.dataset.placeholder || 'Select Rating';

            select.innerHTML = `<option value="">${placeholder}</option>`;
            ratings.forEach(rating => {
                const option = document.createElement('option');
                option.value = rating.name;
                option.textContent = rating.name;
                select.appendChild(option);
            });

            if (currentValue) select.value = currentValue;
        });
    }

    async populateAllDropdowns() {
        await this.populateDepartmentDropdowns();
        await this.populateRiskRatingDropdowns();
        await this.populateAuditRatingDropdowns();
    }

    // ==========================================
    // Theme Toggle
    // ==========================================

    initThemeToggle() {
        const toggle = document.getElementById('btn-toggle-theme');
        if (!toggle) return;

        // Load saved theme
        const savedTheme = this.settings?.theme || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);

        toggle.addEventListener('click', async () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

            document.documentElement.setAttribute('data-theme', newTheme);

            // Save preference
            this.settings.theme = newTheme;
            await db.saveSettings(this.settings);
        });
    }

    // ==========================================
    // Sidebar Toggle
    // ==========================================

    initSidebarToggle() {
        const toggle = document.getElementById('btn-toggle-sidebar');
        const sidebar = document.querySelector('.sidebar');
        if (!toggle || !sidebar) return;

        toggle.addEventListener('click', () => {
            sidebar.classList.toggle('collapsed');
        });
    }

    // ==========================================
    // Global Search
    // ==========================================

    initGlobalSearch() {
        const modal = document.getElementById('search-modal');
        const input = document.getElementById('global-search-input');
        const results = document.getElementById('search-results');
        const trigger = document.querySelector('.search-trigger');

        if (!modal || !input) return;

        // Open with Ctrl+K
        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                this.openGlobalSearch();
            }
            if (e.key === 'Escape' && modal.style.display !== 'none') {
                this.closeGlobalSearch();
            }
        });

        // Open with trigger button
        trigger?.addEventListener('click', () => this.openGlobalSearch());

        // Close on overlay click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.closeGlobalSearch();
            }
        });

        // Search on input
        let searchTimeout;
        input.addEventListener('input', () => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => this.performGlobalSearch(input.value), 300);
        });
    }

    openGlobalSearch() {
        const modal = document.getElementById('search-modal');
        const input = document.getElementById('global-search-input');
        const results = document.getElementById('search-results');

        modal.style.display = 'flex';
        input.value = '';
        input.focus();
        results.innerHTML = '<p class="search-hint">Type to search audits and exceptions...</p>';
    }

    closeGlobalSearch() {
        document.getElementById('search-modal').style.display = 'none';
    }

    async performGlobalSearch(query) {
        const results = document.getElementById('search-results');

        if (!query || query.length < 2) {
            results.innerHTML = '<p class="search-hint">Type to search audits and exceptions...</p>';
            return;
        }

        const searchResults = await db.globalSearch(query);

        if (searchResults.audits.length === 0 && searchResults.exceptions.length === 0) {
            results.innerHTML = '<p class="search-hint">No results found</p>';
            return;
        }

        let html = '';

        if (searchResults.audits.length > 0) {
            html += '<div class="search-section"><h4 class="text-muted mb-2">Audits</h4>';
            html += searchResults.audits.slice(0, 5).map(audit => `
                <div class="search-result-item" data-type="audit" data-id="${audit.id}">
                    <div class="result-icon">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                            <polyline points="14 2 14 8 20 8"></polyline>
                        </svg>
                    </div>
                    <div class="result-info">
                        <div class="result-title">${audit.title}</div>
                        <div class="result-meta">${audit.department || ''} • ${audit.cycle_year} ${audit.planned_quarter}</div>
                    </div>
                    <span class="pill pill-${audit.status}">${audit.status}</span>
                </div>
            `).join('');
            html += '</div>';
        }

        if (searchResults.exceptions.length > 0) {
            html += '<div class="search-section mt-4"><h4 class="text-muted mb-2">Findings</h4>';
            html += searchResults.exceptions.slice(0, 5).map(exc => `
                <div class="search-result-item" data-type="exception" data-id="${exc.id}">
                    <div class="result-icon">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="12" r="10"></circle>
                            <line x1="12" y1="8" x2="12" y2="12"></line>
                            <line x1="12" y1="16" x2="12.01" y2="16"></line>
                        </svg>
                    </div>
                    <div class="result-info">
                        <div class="result-title">${exc.title}</div>
                        <div class="result-meta">${exc.ref_id || ''} • ${exc.audit_title}</div>
                    </div>
                    <span class="pill pill-${exc.risk_rating?.toLowerCase()}">${exc.risk_rating}</span>
                </div>
            `).join('');
            html += '</div>';
        }

        results.innerHTML = html;

        // Add click handlers
        results.querySelectorAll('.search-result-item').forEach(item => {
            item.addEventListener('click', () => {
                const type = item.dataset.type;
                const id = item.dataset.id;

                this.closeGlobalSearch();

                if (type === 'audit') {
                    this.loadView('audits');
                    setTimeout(() => this.openAuditDrawer(id), 100);
                } else if (type === 'exception') {
                    this.loadView('findings');
                    setTimeout(() => this.openExceptionDrawerById(id), 100);
                }
            });
        });
    }
}

// Initialize application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.app = new AuditApp();
});
