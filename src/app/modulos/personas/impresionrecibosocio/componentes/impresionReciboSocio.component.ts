import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ReciboVistaComponent } from './_reciboVista.component';
import { ReciboPrestamosComponent } from './_reciboPrestamos.component';
import { ReciboPlazoComponent } from './_reciboPlazo.component';

@Component({
    selector: 'app-imp-mov',
    templateUrl: 'impresionReciboSocio.html',
    standalone: true,
    imports: [SharedModule, ReciboVistaComponent, ReciboPrestamosComponent, ReciboPlazoComponent]
})
export class ImpresionReciboSocioComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'IMPRESIONRECIBOSOCIO', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
    }

    consultar() {

    }

    grabar(): void {

    }
}
