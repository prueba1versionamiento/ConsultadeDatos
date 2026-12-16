import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class ThemeService {
    private themeConfig: any = {};

    constructor(private http: HttpClient) { }

    async loadTheme(): Promise<void> {
        const data = await firstValueFrom(this.http.get('/assets/zima/theme.json'));
        this.themeConfig = data;
        // console.log('Theme loaded:', this.themeConfig);
    }

    get presetjson() {
        // console.log('🚀 Configurando preset con:', this.themeConfig);
        if (this.themeConfig) {
            return this.themeConfig;
        }

        return null;
    }
}
