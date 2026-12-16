import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { Router } from "@angular/router";
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { SharedModule } from '../../../../../util/shared/shared.module';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';

@Component({
    selector: 'app-TicDocAnexo',
    template: `<app-docs-transaccion #documentoanexo [componenteprincipal]="componentehijo" ></app-docs-transaccion>`,
    standalone: true,
    imports: [SharedModule, DocsTransaccionModule]
})
export class TicDocAnexo extends BaseComponent implements OnInit, AfterViewInit {
    @ViewChild('documentoanexo', { static: true })
    public docsportransaccionAnexo: DocsTransaccionComponent;

    mostrarsubir: boolean = false

    public visible: boolean = false

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'TTICTICKET', true);
        this.componentedocs = this.docsportransaccionAnexo;
    }

    ngOnInit() {
        this.componentehijo = this;
        this.componentedocs = this.docsportransaccionAnexo;
        this.componentedocs.cmodulodocs = this.mod;
        this.componentedocs.ctransacciondocs = 101;
        super.init();
    }

    ngAfterViewInit() {
        this.componentedocs.consultarDocumentos();
    }

    public buscarDoc(secuencia) {
        this.componentedocs.valoridrelacionado = "ane-" + secuencia;
        this.componentedocs.cmodulodocs = this.mod;
        this.componentedocs.ctransacciondocs = 101;
        this.componentedocs.componenteprincipal.docup = false;
        this.componentedocs.componenteprincipal.docview = true;
        this.componentedocs.mostrarSubir = false;
        this.componentedocs.esRequerido = false;
        this.componentedocs.consultarDocumentos();
        this.visible = true
    }
}