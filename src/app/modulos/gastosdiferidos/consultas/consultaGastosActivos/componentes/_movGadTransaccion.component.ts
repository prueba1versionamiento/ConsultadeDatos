import { Component, OnInit, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-mov-gad-transaccion',
    templateUrl: '_movGadTransaccion.html',
    standalone: true,
    imports: [SharedModule]
})
export class MovGadTransaccionComponent extends BaseComponent implements OnInit, AfterViewInit {

    public lmovimientos: any = [];

    public mostrarDialogoMovContable = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TgadOperacionTransaccion', 'MOVIMIENTO', false);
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

    validaFiltrosConsulta(): boolean {
        if (this.estaVacio(this.mfiltrosigual.pk_coperacion)) {
            this.mostrarMensajeError('CÓDIGO DE GASTO DIFERIDO REQUERIDO');
            return false;
        }
        return true;
    }

    consultar() {
        this.mfiltrosigual.fcontable = this.fechaToInteger(this.mcampos.fcontable);
        this.rqConsulta.mdatos.fechacontable = this.mfiltrosigual.fcontable;
        this.rqConsulta.CODIGOCONSULTA = 'REVERSOGASTOSDIFERIDOS';
        this.rqConsulta.grabarlog = '1';

        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();

        const consulta = super.crearConsulta(this.entityBean, 'Y', '', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TgenTransaccion', 'nombre', 'ntransaccion', 'i.pk.ctransaccion = t.ctransaccion and i.pk.cmodulo = t.cmodulo');
        consulta.setCantidad(15);
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
    }

    consultaMovimientos(registro: any) {
        this.rqConsulta.coperacion = registro.pk.coperacion;
        this.rqConsulta.mensajeaconsultar = registro.pk.mensaje;
        this.rqConsulta.mdatos.fechacontable = registro.fcontable;
        this.rqConsulta.CODIGOCONSULTA = 'MOVIMIENTOSCONTAGADIFERIDO';
        this.rqConsulta.grabarlog = '0'; // el log se graba en la consulta principal.
        super.consultar();
    }

    public postQuery(resp: any) {
        if (this.rqConsulta.CODIGOCONSULTA === 'MOVIMIENTOSCONTAGADIFERIDO') {
            this.lmovimientos = resp.MOVIMIENTOS;
            this.mostrarDialogoMovContable = true;
        } else {
            super.postQueryEntityBean(resp);
        }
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

    cerrarDialogoMovContable() {
        this.mostrarDialogoMovContable = false;
    }
}
