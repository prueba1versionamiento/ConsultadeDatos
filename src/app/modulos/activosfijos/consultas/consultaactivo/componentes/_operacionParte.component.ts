import { Component, OnInit, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-ope-parte',
    templateUrl: '_operacionParte.html',
    standalone: true,
    imports: [SharedModule]
})
export class OperacionParteComponent extends BaseComponent implements OnInit, AfterViewInit {

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TacfOperacion', 'PARTE', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
    }

    actualizar() {
        super.actualizar();
    }

    eliminar() {
        super.eliminar();
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 'finiciodepreciacion', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.cantidad = 500;
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        if (this.estaVacio(this.mfiltrosigual.coperacionpadre)) {
            this.mostrarMensajeError('CÓDIGO DE ACTIVO REQUERIDO');
            return false;
        }
        return true;
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    grabar(): void {
        this.lmantenimiento = [];
        this.crearDtoMantenimiento();
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }

}
