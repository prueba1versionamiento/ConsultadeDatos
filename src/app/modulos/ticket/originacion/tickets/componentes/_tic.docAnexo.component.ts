import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { Router } from "@angular/router";
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';
import { SharedModule } from '../../../../../util/shared/shared.module';

@Component({
    selector: 'app-TicDocAnexo',
    template: `<app-docs-transaccion [componenteprincipal]="componentehijo" ></app-docs-transaccion>`,
    standalone: true,
    imports: [DocsTransaccionModule, SharedModule]
})
export class TicDocAnexo extends BaseComponent implements OnInit, AfterViewInit {
    @ViewChild(DocsTransaccionComponent, { static: true })
    public docsportransaccionAnexo: DocsTransaccionComponent;
    mostrarsubir: boolean = false


    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'TTICTICKET', true);
    }

    ngOnInit() {
        this.componentehijo = this;
    }

    ngAfterViewInit() {
    }

    public buscarDoc(secuencia) {
        this.componentedocs = this.docsportransaccionAnexo;
        this.componentedocs.valoridrelacionado = secuencia;
        this.componentedocs.cmodulodocs = 39;
        this.componentedocs.ctransacciondocs = 100;
        this.componentedocs.componenteprincipal.docup = false;
        this.componentedocs.componenteprincipal.docview = true;
        this.componentedocs.componenteprincipal.docdown = true;
        this.componentedocs.mostrarSubir = false;
        this.componentedocs.esRequerido = false;
        this.componentedocs.consultarDocumentos();
    }
}