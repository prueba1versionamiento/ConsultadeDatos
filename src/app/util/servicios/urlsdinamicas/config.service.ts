import { Injectable } from "@angular/core";

/**
 * Servicio para cargar un archivo js con las url de manera dinamica
 *
 */
@Injectable({
    providedIn: 'root',
})
export class ConfigService {
    private config: { [key: string]: string } = {};

    constructor() { }

    async loadConfig() {
        try {
            await this.loadScript('/assets/zima/urls_system.js');

            // Verifica si el objeto global `window.config` está definido
            if (typeof (window as any).config === 'object') {
                this.config = (window as any).config;
                console.warn('Config loaded from urls_system.js');
            } else {
                throw new Error('Config object is not defined in urls_system.js');
            }
        } catch (error) {
            console.error(error);
            this.config = {};
        }
    }

    async loadScript(url: string): Promise<any> {
        const timestamp = new Date().getTime(); // Timestamp para evitar caché
        const fullUrl = `${url}?v=${timestamp}`;
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = fullUrl;
            script.onload = () => resolve(script);
            script.onerror = () => reject(new Error(`Failed to load script ${fullUrl}`));
            document.body.appendChild(script);
        });
    }

    getConfig(): { [key: string]: string } {
        return this.config;
    }

    getUrl(key: string): string | undefined {
        return this.config[key];
    }
}
