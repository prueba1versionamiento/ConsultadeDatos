import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovTransaccionesComponent } from '../../../generales/lov/transacciones/componentes/lov.transacciones.component';
import { LovActivosComponent } from '../../lov/activos/componentes/lov.activos.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ConfirmDialogModule } from 'primeng/confirmdialog';

@Component({
    selector: 'app-reverso-act-fijos',
    templateUrl: 'reverso.html',
    standalone: true,
    imports: [SharedModule, LovActivosComponent, ConfirmDialogModule],
})
export class ReversoActivosFijosComponent extends BaseComponent implements OnInit {

    @ViewChild(LovActivosComponent, { static: false })
    private lovActivos: LovActivosComponent;

    @ViewChild(LovTransaccionesComponent, { static: false })
    private lovtransacciones: LovTransaccionesComponent;

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'TacfOperacionTransaccion', 'MOVIMIENTO', false, true);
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
        if (this.mfiltros.pk_coperacion === undefined) {
            super.mostrarMensajeError('NÚMERO DE OPERACIÓN REQUERIDA');
            return;
        }
        this.rqConsulta.CODIGOCONSULTA = 'REVERSOACTIVOSFIJOS';

        const consulta = super.crearConsulta(this.entityBean, 'Y', '', this.mfiltros, this.mfiltrosesp);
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

    /**Muestra lov de operaciones */
    mostrarLovActivos(): void {
        this.lovActivos.mfiltrosesp.cestatus = 'in (\'VIG\',\'VEN\',\'BAJ\')';
        this.lovActivos.showDialog();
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
        this.lovtransacciones.showDialog(5);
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
