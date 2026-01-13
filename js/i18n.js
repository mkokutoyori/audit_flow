/**
 * SGA-SE Internationalization Module
 * Handles language switching and text translations
 * Translations are embedded to avoid CORS issues with file:// protocol
 */

class I18n {
    constructor() {
        this.currentLang = 'en';
        this.translations = {
            en: {
                "nav": {
                    "dashboard": "Dashboard",
                    "universe": "Universe",
                    "findings": "All Findings",
                    "reports": "Reports",
                    "settings": "Settings"
                },
                "sidebar": {
                    "backupWarning": "Backup before clearing cache"
                },
                "common": {
                    "all": "All",
                    "save": "Save",
                    "delete": "Delete",
                    "cancel": "Cancel",
                    "confirm": "Confirm",
                    "from": "From",
                    "to": "To",
                    "noItems": "No items",
                    "loading": "Loading...",
                    "search": "Search",
                    "filter": "Filter",
                    "export": "Export",
                    "import": "Import"
                },
                "status": {
                    "planned": "Planned",
                    "inProgress": "In Progress",
                    "completed": "Completed",
                    "open": "Open",
                    "closed": "Closed"
                },
                "dashboard": {
                    "title": "Dashboard",
                    "plannedAudits": "Planned Audits",
                    "inProgress": "In Progress",
                    "completed": "Completed",
                    "openExceptions": "Open Exceptions",
                    "overdueFindings": "Overdue Findings",
                    "upcomingDeadlines": "Upcoming Deadlines",
                    "riskDistribution": "Risk Distribution by Department"
                },
                "audits": {
                    "title": "Audit Universe",
                    "newAudit": "New Audit",
                    "noAudits": "No audits found. Create your first audit.",
                    "table": {
                        "title": "Title",
                        "type": "Type",
                        "quarter": "Quarter",
                        "scopePeriod": "Scope Period",
                        "status": "Status",
                        "rating": "Rating",
                        "exceptions": "Exceptions"
                    }
                },
                "audit": {
                    "title": "Audit Title",
                    "type": "Type",
                    "department": "Department/Activity",
                    "cycleYear": "Fiscal Year",
                    "plannedQuarter": "Planned Quarter",
                    "scopePeriod": "Audit Scope Period",
                    "focalPoints": "Focal Points (comma separated)",
                    "progressSection": "Execution Details",
                    "team": "Auditor Team (comma separated)",
                    "workStart": "Fieldwork Start Date",
                    "workEnd": "Fieldwork End Date",
                    "completionSection": "Completion",
                    "rating": "Final Rating",
                    "status": "Status",
                    "exceptions": "Exceptions",
                    "addException": "Add",
                    "startAudit": "Start Audit",
                    "completeAudit": "Complete Audit"
                },
                "findings": {
                    "title": "All Findings",
                    "noFindings": "No findings found.",
                    "sendReminders": "Send Reminders",
                    "table": {
                        "id": "ID",
                        "title": "Title",
                        "audit": "Audit",
                        "rating": "Rating",
                        "targetDate": "Target Date",
                        "responsible": "Responsible",
                        "status": "Status"
                    }
                },
                "exception": {
                    "refId": "Reference ID",
                    "riskRating": "Risk Rating",
                    "title": "Title",
                    "description": "Description",
                    "implication": "Implication",
                    "recommendation": "Recommendation",
                    "mgmtResponse": "Management Response",
                    "rootCause": "Root Cause",
                    "actionPlan": "Action Plan",
                    "targetDate": "Target Date",
                    "responsible": "Responsible",
                    "status": "Status",
                    "closureSection": "Closure Details",
                    "closureEvidence": "Evidence of Closure",
                    "closureDate": "Closure Date",
                    "comments": "Comments",
                    "addComment": "Add Comment",
                    "sendReminder": "Send Reminder",
                    "closeException": "Close Exception",
                    "reopenException": "Reopen"
                },
                "reports": {
                    "title": "Reports",
                    "overdueList": "Overdue List",
                    "overdueDesc": "Open exceptions past target date",
                    "upcomingList": "Upcoming Deadlines",
                    "upcomingDesc": "Exceptions due within alert threshold",
                    "departmentView": "Department View",
                    "departmentDesc": "Filtered view by department",
                    "annualSummary": "Annual Summary",
                    "annualDesc": "Yearly audit statistics",
                    "selectDepartment": "Select Department",
                    "selectYear": "Select Year",
                    "totalAudits": "Total Audits",
                    "totalExceptions": "Total Exceptions",
                    "closureRate": "Closure Rate",
                    "avgResolutionDays": "Avg Resolution (days)"
                },
                "settings": {
                    "title": "Settings",
                    "general": "General",
                    "language": "Language",
                    "alertDays": "Upcoming Alert Threshold (days)",
                    "dataManagement": "Data Management",
                    "exportBackup": "Export Full Backup",
                    "exportBackupDesc": "Download all data as JSON",
                    "importBackup": "Import Backup",
                    "importBackupDesc": "Restore data from JSON file",
                    "exportAudit": "Export Single Audit",
                    "exportAuditDesc": "Export specific audit with exceptions",
                    "importAudit": "Import Audit",
                    "importAuditDesc": "Import audit from JSON (updates if exists)",
                    "export": "Export",
                    "import": "Import",
                    "dangerZone": "Danger Zone",
                    "clearData": "Clear All Data",
                    "clearDataDesc": "Permanently delete all audits and exceptions",
                    "clear": "Clear All"
                },
                "drawer": {
                    "newAudit": "New Audit",
                    "editAudit": "Edit Audit",
                    "newException": "New Exception",
                    "editException": "Edit Exception"
                },
                "modal": {
                    "closeException": "Close Exception",
                    "closureEvidenceRequired": "Evidence of Closure (Required)",
                    "confirmDelete": "Confirm Deletion",
                    "deleteAuditMessage": "Are you sure you want to delete this audit? All associated exceptions will also be deleted.",
                    "deleteExceptionMessage": "Are you sure you want to delete this exception?",
                    "clearDataMessage": "Are you sure you want to delete ALL data? This action cannot be undone.",
                    "confirmStartAudit": "Start Audit",
                    "startAuditMessage": "Start this audit? The status will change to 'In Progress'.",
                    "confirmCompleteAudit": "Complete Audit",
                    "completeAuditMessage": "Complete this audit? Make sure all required fields are filled."
                },
                "toast": {
                    "auditSaved": "Audit saved successfully",
                    "auditDeleted": "Audit deleted",
                    "auditStarted": "Audit started",
                    "auditCompleted": "Audit completed",
                    "exceptionSaved": "Exception saved successfully",
                    "exceptionDeleted": "Exception deleted",
                    "exceptionClosed": "Exception closed",
                    "exceptionReopened": "Exception reopened",
                    "commentAdded": "Comment added",
                    "settingsSaved": "Settings saved",
                    "dataExported": "Data exported successfully",
                    "dataImported": "Data imported successfully",
                    "dataCleared": "All data cleared",
                    "importError": "Error importing data",
                    "validationError": "Please fill in all required fields",
                    "ratingRequired": "Final rating is required to complete the audit",
                    "workEndRequired": "Fieldwork end date is required to complete the audit",
                    "closureEvidenceRequired": "Evidence of closure is required"
                },
                "email": {
                    "reminderSubject": "Reminder: Action Required - {title}",
                    "reminderBody": "Dear {responsible},\n\nThis is a reminder regarding the following audit finding:\n\nReference: {refId}\nTitle: {title}\nRisk Rating: {rating}\nTarget Date: {targetDate}\n\nDescription:\n{description}\n\nPlease provide an update on the status of your action plan.\n\nBest regards,\nAudit Team"
                },
                "ratings": {
                    "satisfactory": "Satisfactory",
                    "acceptable": "Acceptable",
                    "needsImprovement": "Needs Improvement",
                    "unsatisfactory": "Unsatisfactory",
                    "observation": "Observation",
                    "housekeeping": "Housekeeping",
                    "concern": "Concern",
                    "exposure": "Exposure"
                }
            },
            fr: {
                "nav": {
                    "dashboard": "Tableau de Bord",
                    "universe": "Univers",
                    "findings": "Tous les Constats",
                    "reports": "Rapports",
                    "settings": "Parametres"
                },
                "sidebar": {
                    "backupWarning": "Sauvegardez avant de vider le cache"
                },
                "common": {
                    "all": "Tous",
                    "save": "Enregistrer",
                    "delete": "Supprimer",
                    "cancel": "Annuler",
                    "confirm": "Confirmer",
                    "from": "Du",
                    "to": "Au",
                    "noItems": "Aucun element",
                    "loading": "Chargement...",
                    "search": "Rechercher",
                    "filter": "Filtrer",
                    "export": "Exporter",
                    "import": "Importer"
                },
                "status": {
                    "planned": "Planifie",
                    "inProgress": "En cours",
                    "completed": "Termine",
                    "open": "Ouvert",
                    "closed": "Cloture"
                },
                "dashboard": {
                    "title": "Tableau de Bord",
                    "plannedAudits": "Audits Planifies",
                    "inProgress": "En Cours",
                    "completed": "Termines",
                    "openExceptions": "Exceptions Ouvertes",
                    "overdueFindings": "Constats en Retard",
                    "upcomingDeadlines": "Echeances Proches",
                    "riskDistribution": "Distribution des Risques par Departement"
                },
                "audits": {
                    "title": "Univers d'Audit",
                    "newAudit": "Nouvel Audit",
                    "noAudits": "Aucun audit trouve. Creez votre premier audit.",
                    "table": {
                        "title": "Titre",
                        "type": "Type",
                        "quarter": "Trimestre",
                        "scopePeriod": "Periode sous Revue",
                        "status": "Statut",
                        "rating": "Note",
                        "exceptions": "Exceptions"
                    }
                },
                "audit": {
                    "title": "Titre de l'Audit",
                    "type": "Type",
                    "department": "Departement/Activite",
                    "cycleYear": "Annee Fiscale",
                    "plannedQuarter": "Trimestre Planifie",
                    "scopePeriod": "Periode sous Revue",
                    "focalPoints": "Points Focaux (separes par virgule)",
                    "progressSection": "Details d'Execution",
                    "team": "Equipe d'Audit (separes par virgule)",
                    "workStart": "Date de Debut des Travaux",
                    "workEnd": "Date de Fin des Travaux",
                    "completionSection": "Cloture",
                    "rating": "Note Finale",
                    "status": "Statut",
                    "exceptions": "Exceptions",
                    "addException": "Ajouter",
                    "startAudit": "Demarrer l'Audit",
                    "completeAudit": "Terminer l'Audit"
                },
                "findings": {
                    "title": "Tous les Constats",
                    "noFindings": "Aucun constat trouve.",
                    "sendReminders": "Envoyer Rappels",
                    "table": {
                        "id": "ID",
                        "title": "Titre",
                        "audit": "Audit",
                        "rating": "Gravite",
                        "targetDate": "Date Butoir",
                        "responsible": "Responsable",
                        "status": "Statut"
                    }
                },
                "exception": {
                    "refId": "Reference ID",
                    "riskRating": "Niveau de Risque",
                    "title": "Titre",
                    "description": "Description",
                    "implication": "Implication",
                    "recommendation": "Recommandation",
                    "mgmtResponse": "Reponse du Management",
                    "rootCause": "Cause Racine",
                    "actionPlan": "Plan d'Action",
                    "targetDate": "Date Butoir",
                    "responsible": "Responsable",
                    "status": "Statut",
                    "closureSection": "Details de Cloture",
                    "closureEvidence": "Preuve de Cloture",
                    "closureDate": "Date de Cloture",
                    "comments": "Commentaires",
                    "addComment": "Ajouter Commentaire",
                    "sendReminder": "Envoyer Rappel",
                    "closeException": "Cloturer l'Exception",
                    "reopenException": "Rouvrir"
                },
                "reports": {
                    "title": "Rapports",
                    "overdueList": "Liste des Retards",
                    "overdueDesc": "Exceptions ouvertes avec date depassee",
                    "upcomingList": "Echeances Proches",
                    "upcomingDesc": "Exceptions dans le seuil d'alerte",
                    "departmentView": "Vue par Departement",
                    "departmentDesc": "Vue filtree par departement",
                    "annualSummary": "Synthese Annuelle",
                    "annualDesc": "Statistiques annuelles d'audit",
                    "selectDepartment": "Selectionner Departement",
                    "selectYear": "Selectionner Annee",
                    "totalAudits": "Total Audits",
                    "totalExceptions": "Total Exceptions",
                    "closureRate": "Taux de Cloture",
                    "avgResolutionDays": "Delai Moyen (jours)"
                },
                "settings": {
                    "title": "Parametres",
                    "general": "General",
                    "language": "Langue",
                    "alertDays": "Seuil d'Alerte (jours)",
                    "dataManagement": "Gestion des Donnees",
                    "exportBackup": "Exporter Sauvegarde Complete",
                    "exportBackupDesc": "Telecharger toutes les donnees en JSON",
                    "importBackup": "Importer Sauvegarde",
                    "importBackupDesc": "Restaurer les donnees depuis un fichier JSON",
                    "exportAudit": "Exporter un Audit",
                    "exportAuditDesc": "Exporter un audit specifique avec ses exceptions",
                    "importAudit": "Importer un Audit",
                    "importAuditDesc": "Importer un audit depuis JSON (mise a jour si existe)",
                    "export": "Exporter",
                    "import": "Importer",
                    "dangerZone": "Zone Dangereuse",
                    "clearData": "Effacer Toutes les Donnees",
                    "clearDataDesc": "Supprimer definitivement tous les audits et exceptions",
                    "clear": "Tout Effacer"
                },
                "drawer": {
                    "newAudit": "Nouvel Audit",
                    "editAudit": "Modifier l'Audit",
                    "newException": "Nouvelle Exception",
                    "editException": "Modifier l'Exception"
                },
                "modal": {
                    "closeException": "Cloturer l'Exception",
                    "closureEvidenceRequired": "Preuve de Cloture (Obligatoire)",
                    "confirmDelete": "Confirmer la Suppression",
                    "deleteAuditMessage": "Etes-vous sur de vouloir supprimer cet audit ? Toutes les exceptions associees seront egalement supprimees.",
                    "deleteExceptionMessage": "Etes-vous sur de vouloir supprimer cette exception ?",
                    "clearDataMessage": "Etes-vous sur de vouloir supprimer TOUTES les donnees ? Cette action est irreversible.",
                    "confirmStartAudit": "Demarrer l'Audit",
                    "startAuditMessage": "Demarrer cet audit ? Le statut passera a 'En cours'.",
                    "confirmCompleteAudit": "Terminer l'Audit",
                    "completeAuditMessage": "Terminer cet audit ? Assurez-vous que tous les champs obligatoires sont remplis."
                },
                "toast": {
                    "auditSaved": "Audit enregistre avec succes",
                    "auditDeleted": "Audit supprime",
                    "auditStarted": "Audit demarre",
                    "auditCompleted": "Audit termine",
                    "exceptionSaved": "Exception enregistree avec succes",
                    "exceptionDeleted": "Exception supprimee",
                    "exceptionClosed": "Exception cloturee",
                    "exceptionReopened": "Exception rouverte",
                    "commentAdded": "Commentaire ajoute",
                    "settingsSaved": "Parametres enregistres",
                    "dataExported": "Donnees exportees avec succes",
                    "dataImported": "Donnees importees avec succes",
                    "dataCleared": "Toutes les donnees effacees",
                    "importError": "Erreur lors de l'importation",
                    "validationError": "Veuillez remplir tous les champs obligatoires",
                    "ratingRequired": "La note finale est requise pour terminer l'audit",
                    "workEndRequired": "La date de fin des travaux est requise pour terminer l'audit",
                    "closureEvidenceRequired": "La preuve de cloture est requise"
                },
                "email": {
                    "reminderSubject": "Rappel: Action Requise - {title}",
                    "reminderBody": "Bonjour {responsible},\n\nCeci est un rappel concernant le constat d'audit suivant:\n\nReference: {refId}\nTitre: {title}\nNiveau de Risque: {rating}\nDate Butoir: {targetDate}\n\nDescription:\n{description}\n\nMerci de fournir une mise a jour sur l'etat du plan d'action.\n\nCordialement,\nL'Equipe d'Audit"
                },
                "ratings": {
                    "satisfactory": "Satisfaisant",
                    "acceptable": "Acceptable",
                    "needsImprovement": "A Ameliorer",
                    "unsatisfactory": "Insatisfaisant",
                    "observation": "Observation",
                    "housekeeping": "Housekeeping",
                    "concern": "Concern",
                    "exposure": "Exposure"
                }
            }
        };
        this.ready = Promise.resolve(true);
    }

    /**
     * Set current language
     */
    setLanguage(lang) {
        if (this.translations[lang]) {
            this.currentLang = lang;
            this.updatePageTranslations();
            return true;
        }
        console.warn(`Language '${lang}' not available`);
        return false;
    }

    /**
     * Get translation by key path (e.g., 'nav.dashboard')
     */
    t(keyPath, replacements = {}) {
        const keys = keyPath.split('.');
        let value = this.translations[this.currentLang];

        for (const key of keys) {
            if (value && typeof value === 'object' && key in value) {
                value = value[key];
            } else {
                // Fallback to English
                value = this.getFallback(keyPath);
                break;
            }
        }

        // Handle replacements like {title}, {name}
        if (typeof value === 'string') {
            for (const [key, replacement] of Object.entries(replacements)) {
                value = value.replace(new RegExp(`\\{${key}\\}`, 'g'), replacement);
            }
        }

        return value || keyPath;
    }

    /**
     * Get fallback value from English
     */
    getFallback(keyPath) {
        const keys = keyPath.split('.');
        let value = this.translations.en;

        for (const key of keys) {
            if (value && typeof value === 'object' && key in value) {
                value = value[key];
            } else {
                return null;
            }
        }

        return value;
    }

    /**
     * Update all elements with data-i18n attribute
     */
    updatePageTranslations() {
        const elements = document.querySelectorAll('[data-i18n]');

        elements.forEach(element => {
            const key = element.getAttribute('data-i18n');
            const translation = this.t(key);

            if (translation) {
                // Handle different element types
                if (element.tagName === 'INPUT' && element.type !== 'submit') {
                    if (element.placeholder) {
                        element.placeholder = translation;
                    }
                } else if (element.tagName === 'OPTION') {
                    element.textContent = translation;
                } else {
                    element.textContent = translation;
                }
            }
        });

        // Update document title if needed
        document.documentElement.lang = this.currentLang;
    }

    /**
     * Format date according to current locale
     */
    formatDate(date, options = {}) {
        if (!date) return '-';

        const d = new Date(date);
        if (isNaN(d.getTime())) return '-';

        const defaultOptions = {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        };

        const locale = this.currentLang === 'fr' ? 'fr-FR' : 'en-US';
        return d.toLocaleDateString(locale, { ...defaultOptions, ...options });
    }

    /**
     * Format date for input fields (YYYY-MM-DD)
     */
    formatDateInput(date) {
        if (!date) return '';

        const d = new Date(date);
        if (isNaN(d.getTime())) return '';

        return d.toISOString().split('T')[0];
    }

    /**
     * Get translated status label
     */
    getStatusLabel(status) {
        const statusMap = {
            'planned': 'status.planned',
            'in_progress': 'status.inProgress',
            'completed': 'status.completed',
            'Open': 'status.open',
            'Closed': 'status.closed'
        };

        return this.t(statusMap[status] || status);
    }

    /**
     * Get translated rating label
     */
    getRatingLabel(rating) {
        const ratingMap = {
            'Satisfactory': 'ratings.satisfactory',
            'Acceptable': 'ratings.acceptable',
            'Needs Improvement': 'ratings.needsImprovement',
            'Unsatisfactory': 'ratings.unsatisfactory',
            'Observation': 'ratings.observation',
            'Housekeeping': 'ratings.housekeeping',
            'Concern': 'ratings.concern',
            'Exposure': 'ratings.exposure'
        };

        return this.t(ratingMap[rating] || rating);
    }
}

// Export singleton instance
const i18n = new I18n();
