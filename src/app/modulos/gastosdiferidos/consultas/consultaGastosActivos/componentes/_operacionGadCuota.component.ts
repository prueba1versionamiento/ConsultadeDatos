import { Component, OnInit, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-ope-gad-cuota',
    templateUrl: '_operacionGadCuota.html',
    standalone: true,
    imports: [SharedModule]
})
export class OperacionGadCuotaComponent extends BaseComponent implements OnInit, AfterViewInit {

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TgadOperacionCuota', 'CUOTA', false);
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

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 'pk.numcuota', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.cantidad = 500;
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        if (this.estaVacio(this.mfiltrosigual.pk_coperacion)) {
            this.mostrarMensajeError('CÓDIGO DE GASTO DIFERIDO REQUERIDO');
            return false;
        }
        return true;
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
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
