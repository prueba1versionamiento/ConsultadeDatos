import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ConfirmDialogModule } from 'primeng/confirmdialog';


@Component({
    selector: 'app-daquicoorporativoreverso',
    templateUrl: 'daquicoorporativoreverso.html',
    standalone: true,
    imports: [SharedModule, ConfirmDialogModule]
})
export class DaquiCooporativoReversoComponent extends BaseComponent implements OnInit {

    listadeudas: any = [];
    listaexito: any = [];
    listaerrores: any = [];
    todos = false;
    montoTotal: number = 0;
    ispagoparcial: boolean = false;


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
        if (this.mfiltros.identificacion === undefined || this.mfiltros.identificacion == "") {
            super.mostrarMensajeError('NÚMERO DE IDENTIFICACIÓN REQUERIDA');
            return;
        }
        this.listadeudas = [];
        const checkedstring: string = this.ispagoparcial ? '1' : '0';
        const resultado = checkedstring.concat("-").concat(this.mfiltros.identificacion);
        this.rqConsulta.identificacion = resultado;
        this.rqConsulta.fechacorte = this.fechaToString(this.fechaactual);
        this.rqConsulta.CODIGOCONSULTA = 'CONSULTAPAGODAQUICOORPORATIVO';
        super.consultar();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (resp.cod == 'OK') {
            this.listadeudas = resp.listacobros;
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
        this.listadeudas.forEach(deuda => {
            deuda.PAGAR = this.todos
        });
        this.montototalCobrar();
    }


    public montototalCobrar() {
        this.montoTotal = 0;
        this.listadeudas.forEach(deuda => {
            if (deuda.PAGAR != undefined && deuda.PAGAR)
                this.montoTotal = parseFloat(this.montoTotal.toString()) + parseFloat(deuda.MONTOTOTAL);
        });
    }

}
