import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-car-cxc',
    templateUrl: '_cxc.html',
    standalone: true,
    imports: [SharedModule],
})
export class CxcComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TcarOperacionCxc', 'CXC', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        // this.mcampos.csaldo = 'COB-EXTJU-71';
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
    }

    actualizar() {
    }

    eliminar() {
    }

    cancelar() {
    }

    public selectRegistro(registro: any) {
    }

    consultar() {
        this.crearDtoConsulta();
        this.rqConsulta.grabarlog = '0';
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        this.mfiltrosigual.csaldo = this.mcampos.csaldo;
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.fcreacion', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TmonSaldo', 'nombre', 'ncxc', 'i.pk=t.csaldo');
        consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'nconcepto', 'i.pk.ccatalogo = t.conceptoccatalogo and i.pk.cdetalle = t.conceptocdetalle');
        consulta.cantidad = 500;
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return !this.estaVacio(this.mcampos.csaldo);
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    grabar(): void {
    }


}
