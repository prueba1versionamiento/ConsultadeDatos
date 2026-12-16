import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

import { LovTransaccionesComponent } from '../../../../generales/lov/transacciones/componentes/lov.transacciones.component';
import { LovOperCarteraComponent } from '@cima/modulos/cartera/lov/oper/componentes/lov.operCartera.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
    selector: 'app-movimientos-contables',
    templateUrl: 'movimientosContables.html',
    standalone: true,
    imports: [SharedModule, LovOperCarteraComponent, LovTransaccionesComponent],
})
export class MovimientosContablesCarteraComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperCarteraComponent, { static: false })
    lovOperacion: LovOperCarteraComponent;

    @ViewChild(LovTransaccionesComponent, { static: false })
    private lovtransacciones: LovTransaccionesComponent;

    public lmovimientos: any = [];
    public mostrarDialogoMovContable = false;

    public sumadebitos = 0;

    public sumacreditos = 0;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TcarOperacionTransaccion', 'MOVIMIENTO', false, true);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();
    }

    ngAfterViewInit() {
    }


    crearNuevo() {
        // No existe para el padre
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.fijarFiltrosConsulta();
        // this.rqConsulta.mdatos.fechacontable = this.mfiltrosigual.fcontable;
        this.rqConsulta.CODIGOCONSULTA = 'REVERSOCARTERA';

        const consulta = super.crearConsulta(this.entityBean, 'Y', '', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenTransaccion', 'nombre', 'ntransaccion', 'i.pk.ctransaccion = t.ctransaccion and i.pk.cmodulo = t.cmodulo');
        consulta.setCantidad(50);
        this.addConsulta(consulta);
        super.consultar();
    }

    private fijarFiltrosConsulta() {
        if (!this.estaVacio(this.mcampos.fcontableini) && !this.estaVacio(this.mcampos.fcontablefin)) {
            this.mfiltrosesp.fcontable = 'between ' + this.fechaToInteger(this.mcampos.fcontableini) + ' and ' + this.fechaToInteger(this.mcampos.fcontablefin);
        }
    }

    validaFiltrosConsulta(): boolean {
        if (!this.estaVacio(this.mcampos.fcontableini) && this.estaVacio(this.mcampos.fcontablefin) ||
            this.estaVacio(this.mcampos.fcontableini) && !this.estaVacio(this.mcampos.fcontablefin)) {
            this.mostrarMensajeError('FECHA DESDE Y HASTA REQUERIDOS');
            return false;
        }
        return super.validaFiltrosRequeridos();
    }

    consultaMovimientos(registro: any) {
        // this.rqConsulta.coperacion = registro.pk.coperacion;
        this.rqConsulta.mensajeaconsultar = registro.pk.mensaje;
        this.rqConsulta.fechacontable = registro.fcontable;
        this.rqConsulta.CODIGOCONSULTA = 'MOVIMIENTOSCONTABLESCARTERA';
        super.consultar();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (this.rqConsulta.CODIGOCONSULTA === 'MOVIMIENTOSCONTABLESCARTERA') {
            this.lmovimientos = resp.MOVIMIENTOS;
            this.mostrarDialogoMovContable = true;

            this.sumadebitos = 0;
            this.sumacreditos = 0;
            for (const i in this.lmovimientos) {
                if (this.lmovimientos.hasOwnProperty(i)) {
                    const item = this.lmovimientos[i];
                    if (!this.estaVacio(item.debito)) {
                        this.sumadebitos += item.debito;
                    } else if (!this.estaVacio(item.credito)) {
                        this.sumacreditos += item.credito;
                    }

                }
            }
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
    public manejarDatosLovOperacionCartera(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.mfiltrosigual.pk_coperacion = resp.OPERACION[0].coperacion;
    }

    /**Muestra lov de operaciones */
    mostrarLovOperacionCartera(): void {
        this.lovOperacion.showDialogPersona();
    }


    /**Retorno de lov de operaciones. */
    fijarLovOperacionCarteraSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltrosigual.pk_coperacion = reg.registro.coperacion;
        }
    }

    /**Muestra lov de transacciones */
    mostrarLovTransacciones(): void {
        this.lovtransacciones.showDialog(7);
    }

    /**Retorno de lov de transacciones. */
    fijarLovTransaccionesSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.nmodulo = reg.registro.mdatos.nmodulo;
            this.mcampos.ntransaccion = reg.registro.nombre;
            this.mfiltrosigual.cmodulo = reg.registro.pk.cmodulo;
            this.mfiltrosigual.ctransaccion = reg.registro.pk.ctransaccion;
        }
    }

}
