import {Component, inject} from '@angular/core';
import {ButtonModule} from 'primeng/button';
import { LayoutService } from '../service/layout.service';

@Component({
    standalone: true,
    selector: '[app-footer]',
    imports: [ButtonModule],
    template: `
    <span class="font-medium text-lg text-muted-color p-5">
        <!-- <img src="/layout/images/logo/footer-ultima{{layoutService.isDarkTheme() ? '-dark.svg' : '.svg'}}"/> -->
    </span>
    `,
    host: {
        class: 'layout-footer'
    }
})
export class AppFooter {
    layoutService = inject(LayoutService);
}
