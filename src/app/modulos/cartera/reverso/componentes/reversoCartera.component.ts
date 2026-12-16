import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmationService } from 'primeng/api';

import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovTransaccionesComponent } from '../../../generales/lov/transacciones/componentes/lov.transacciones.component';
import { LovOperCarteraComponent } from '@cima/modulos/cartera/lov/oper/componentes/lov.operCartera.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
    selector: 'app-reverso',
    templateUrl: 'reverso.html',
    standalone: true,
    imports: [SharedModule, LovOperCarteraComponent, LovTransaccionesComponent],
})
export class ReversoCarteraComponent extends BaseComponent implements OnInit {

    @ViewChild(LovOperCarteraComponent, { static: false })
    lovOperacion: LovOperCarteraComponent;

    @ViewChild(LovTransaccionesComponent, { static: false })
    private lovtransacciones: LovTransaccionesComponent;

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'TcarOperacionTransaccion', 'MOVIMIENTO', false, true);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();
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
        this.rqConsulta.CODIGOCONSULTA = 'REVERSOCARTERA';

        const consulta = super.crearConsulta(this.entityBean, 'Y', 'freal', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TgenTransaccion', 'nombre', 'ntransaccion', 'i.pk.ctransaccion = t.ctransaccion and i.pk.cmodulo = t.cmodulo');
        consulta.setCantidad(50);
        this.addConsulta(consulta);
        super.consultar();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }


    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.rqMantenimiento.reverso = 'Y';
        this.rqMantenimiento.mensajereverso = this.registro.pk.mensaje;
        super.grabar();
    }

    public postCommit(resp: any) {
        if (resp.cod === 'OK') {
            const lregistrosaux = [...this.lregistros];
            lregistrosaux.splice(this.lregistros.indexOf(this.registroSeleccionado), 1);
            this.lregistros = lregistrosaux;
        }
    }

    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionCartera(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.mfiltros.pk_coperacion = resp.OPERACION[0].coperacion;
        this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;

        this.consultar();
    }

    /**Muestra lov de operaciones de cartera. */
    mostrarLovOperacionCartera(): void {
        this.lovOperacion.showDialogPersona();
    }


    /**Retorno de lov de operaciones. */
    fijarLovOperacionCarteraSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.pk_coperacion = reg.registro.coperacion;
            this.mcampos.cmoneda = reg.registro.cmoneda;

            this.consultar();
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
            this.mfiltros.cmodulo = reg.registro.pk.cmodulo;
            this.mfiltros.ctransaccion = reg.registro.pk.ctransaccion;
        }
    }

}
