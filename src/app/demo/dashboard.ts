import { AfterViewInit, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

@Component({
    selector: 'app-dashboard-analytics',
    standalone: true,
    imports: [],
    template: `<div class="grid grid-cols-12 gap-1 mb-2">

    </div>`
})
export class DashboardComponent extends BaseComponent implements OnInit, AfterViewInit {

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'MOVIMIENTO', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();
    }

    ngAfterViewInit() {
    }
}
