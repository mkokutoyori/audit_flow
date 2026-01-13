/**
 * SGA-SE Internationalization Module
 * Handles language switching and text translations
 */

class I18n {
    constructor() {
        this.currentLang = 'en';
        this.translations = {};
        this.ready = this.loadLanguages();
    }

    /**
     * Load all language files
     */
    async loadLanguages() {
        try {
            const [enResponse, frResponse] = await Promise.all([
                fetch('locales/en.json'),
                fetch('locales/fr.json')
            ]);

            this.translations.en = await enResponse.json();
            this.translations.fr = await frResponse.json();

            console.log('Languages loaded successfully');
            return true;
        } catch (error) {
            console.error('Failed to load languages:', error);
            // Fallback to empty translations
            this.translations.en = {};
            this.translations.fr = {};
            return false;
        }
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
