import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';

import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';

import { LovTransaccionesComponent } from '../../../../generales/lov/transacciones/componentes/lov.transacciones.component';
import { LovGastosDiferidosComponent } from '@cima/modulos/gastosdiferidos/lov/gastosdiferidos/componentes/lov.gastosdiferidos.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
    selector: 'app-movimientos-contables-gad',
    templateUrl: 'movimientosContablesGad.html',
    standalone: true,
    imports: [SharedModule, LovGastosDiferidosComponent, LovTransaccionesComponent]
})
export class MovimientosContablesGadComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovGastosDiferidosComponent, { static: false })
    private lovgastos: LovGastosDiferidosComponent;

    @ViewChild(LovTransaccionesComponent, { static: false })
    private lovtransacciones: LovTransaccionesComponent;

    public lmovimientos: any = [];
    public mostrarDialogoMovContable = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TgadOperacionTransaccion', 'MOVIMIENTO', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init();
    }

    ngAfterViewInit() {
    }


    crearNuevo() {
        // No existe para el padre
    }

    // Inicia CONSULTA *********************
    consultar() {
        if (this.estaVacio(this.mfiltros.pk_coperacion)) {
            super.mostrarMensajeError('NÚMERO DE OPERACIÓN REQUERIDA');
            return;
        }
        if (this.estaVacio(this.mcampos.fcontable)) {
            super.mostrarMensajeError('FECHA CONTABLE REQUERIDA');
            return;
        }
        this.mfiltros.fcontable = this.fechaToInteger(this.mcampos.fcontable);
        this.rqConsulta.mdatos.fechacontable = this.mfiltros.fcontable;
        this.rqConsulta.CODIGOCONSULTA = 'REVERSOGASTOSDIFERIDOS';

        const consulta = super.crearConsulta(this.entityBean, 'Y', '', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TgenTransaccion', 'nombre', 'ntransaccion', 'i.pk.ctransaccion = t.ctransaccion and i.pk.cmodulo = t.cmodulo');
        consulta.setCantidad(50);
        this.addConsulta(consulta);
        this.rqConsulta.grabarlog = '1';
        super.consultar();
    }

    consultaMovimientos(registro: any) {
        this.rqConsulta.coperacion = registro.pk.coperacion;
        this.rqConsulta.mensajeaconsultar = registro.pk.mensaje;
        this.rqConsulta.CODIGOCONSULTA = 'MOVIMIENTOSCONTAGADIFERIDO';
        this.rqConsulta.grabarlog = '0'; // el log se graba en la consulta principal.
        super.consultar();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (this.rqConsulta.CODIGOCONSULTA === 'MOVIMIENTOSCONTAGADIFERIDO') {
            this.lmovimientos = resp.MOVIMIENTOS;
            this.mostrarDialogoMovContable = true;
        } else {
            super.postQueryEntityBean(resp);
        }
    }

    cerrarDialogoMovContable() {
        this.mostrarDialogoMovContable = false;
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionVista(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.mfiltros.pk_coperacion = resp.OPERACION.coperacionvista;
    }

    /**Muestra lov de operaciones */
    mostrarLovActivos(): void {
        this.lovgastos.showDialog();
    }


    /**Retorno de lov de operaciones. */
    fijarLovActivoSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.nmoneda = reg.registro.nmoneda;
            this.mfiltros.pk_coperacion = reg.registro.cope;
            this.mcampos.nactivo = reg.registro.nombre;
        }
    }

    /**Muestra lov de transacciones */
    mostrarLovTransacciones(): void {
        this.lovtransacciones.showDialog(46);
    }

    /**Retorno de lov de transacciones. */
    fijarLovTransaccionesSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.nmodulo = reg.registro.mdatos.nmodulo;
            this.mcampos.ntransaccion = reg.registro.nombre;
            this.mfiltros.cmodulo = reg.registro.pk.cmodulo;
            this.mfiltros.ctransaccion = reg.registro.pk.ctransaccion;
        }
    }

}
