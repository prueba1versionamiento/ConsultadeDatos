import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ConfirmDialogModule } from 'primeng/confirmdialog';


@Component({
    selector: 'app-daquicoorporativoreversoPagos',
    templateUrl: 'daquicoorporativoreversoPagos.html',
    standalone: true,
    imports: [SharedModule, ConfirmDialogModule]
})
export class DaquiCooporativoReversoPagosComponent extends BaseComponent implements OnInit {

    listapagos: any = [];
    listaexito: any = [];
    listaerrores: any = [];
    todos = false;
    montoTotal: number = 0;

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'DAQUICOOPORATIVO', 'MOVIMIENTO', false, true);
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
        if (this.mfiltros.identificacionEmpresa === undefined || this.mfiltros.identificacionEmpresa == "") {
            super.mostrarMensajeError('NÚMERO DE IDENTIFICACIÓN REQUERIDA');
            return;
        }
        this.listapagos = [];
        this.rqConsulta.identificacionEmpresa = this.mfiltros.identificacionEmpresa;
        this.rqConsulta.fecha = this.fechaToString(this.fechaactual);
        this.rqConsulta.CODIGOCONSULTA = 'CONSULTAPAGOSDAQUICOORPORATIVO';
        super.consultar();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (resp.cod == 'OK') {
            this.listapagos = resp.listapagos;
            console.log(this.listapagos)
        }
        this.montototalCobrar();
        super.postQueryEntityBean(resp);
    }

    public reversar(reg) {
        if (!this.grabo) {
            this.rqMantenimiento.DATOSREVERSO = reg;
            super.grabar();
        } else {
            this.mostrarMensajeError("TRANSACCIÓN YA APLICADA");
        }
    }


    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        //  super.grabar();
    }

    public postCommit(resp: any) {
        if (resp.cod === 'OK') {

        }
    }

    public actualizarTodo() {
        this.listapagos.forEach(deuda => {
            deuda.PAGAR = this.todos
        });
        this.montototalCobrar();
    }

    public montototalCobrar() {
        this.montoTotal = 0;
        this.listapagos.forEach(deuda => {
            if (deuda.PAGAR != undefined && deuda.PAGAR)
                this.montoTotal = parseFloat(this.montoTotal.toString()) + parseFloat(deuda.MONTO);
        });
    }

}
