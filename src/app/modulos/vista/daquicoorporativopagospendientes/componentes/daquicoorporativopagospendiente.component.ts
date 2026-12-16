import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmationService, SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '../../../../util/componentes/jasper/componentes/jasper.component';
import { Table } from 'primeng/table';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';


@Component({
    selector: 'app-daquicoorporativopagospendiente',
    templateUrl: 'daquicoorporativopagospendiente.html',
    standalone: true,
    imports: [SharedModule, ConfirmDialogModule, JasperModule]
})
export class DaquiCooporativoPagosPendienteComponent extends BaseComponent implements OnInit {

    @ViewChild('habiente', { static: false })
    public jasperhabiente: JasperComponent;

    @ViewChild('tablaDeudas') tablaDeudas: Table;


    @ViewChild('tblapagopendiente', { static: false })
    public tblapagopendiente: JasperComponent;

    listadeudas: any = [];
    listaexito: any = [];
    listaerrores: any = [];
    montoTotal: number = 0;
    lEmpresas: SelectItem[] = [{ label: '...', value: null }];
    base64: string;


    @Input()
    public mostrarTablaPagos = false;

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'DAQUICOOPORATIVO', 'MOVIMIENTO', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();
        this.listaEmpresas();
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
        if (this.mfiltros.idempresa === undefined || this.mfiltros.idempresa == null) {
            super.mostrarMensajeError('EMPRESA REQUERIDA');
            return;
        }
        this.listadeudas = [];
        this.rqConsulta.identificacion = this.mfiltros.identificacion;
        this.rqConsulta.empresa = this.mfiltros.idempresa;
        this.rqConsulta.CODIGOCONSULTA = 'CONSULTADAQUICOORPORATIVOV2';
        this.rqConsulta.cmoduloservicio = 16;
        super.consultar();
    }

    public listaEmpresas() {
        this.rqConsulta.idempresa = this.mfiltros.idempresa;
        this.rqConsulta.CODIGOCONSULTA = 'CONSULTADAQUICOORPORATIVOV2';
        this.rqConsulta.cmoduloservicio = 15;
        super.consultar();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {

        if (resp.cod == 'OK') {
            if ("ldatos" in resp) {
                this.listaEmpresas = resp.ldatos;
                this.llenarDropdownEmpresa(resp.ldatos);

            }

            if ("listadeudas" in resp) {
                this.listadeudas = resp.listadeudas;
                this.mostrarTablaPagos = true;
                this.base64 = resp.base64;
            }
        } else {
            this.mostrarTablaPagos = false;
        }
        this.montototalCobrar();
        super.postQueryEntityBean(resp);
    }


    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    public postCommit(resp: any) {
    }

    public montototalCobrar() {
        this.montoTotal = 0;
        this.listadeudas.forEach(deuda => {
            // if (deuda.PAGAR != undefined && deuda.PAGAR)
            this.montoTotal = parseFloat(this.montoTotal.toString()) + parseFloat(deuda.MONTOTOTAL);
        });
    }

    llenarDropdownEmpresa(lista: any[]) {
        if (lista.length > 0) {
            let listaDeEmpresas = lista.map(tiporegistro => {
                return { label: tiporegistro.NOMBRE, value: tiporegistro.ID };
            });
            this.lEmpresas = this.lEmpresas.concat(listaDeEmpresas);
        }

    }

    public listadeudasToBase64(): string {
        // Convertir listadeudas a CSV y luego a base64.
        // Aquí se asume que listadeudas es un array de objetos JSON.
        const csvContent = this.convertListadeudasToCSV();
        const base64 = btoa(csvContent);
        return base64;
    }

    private convertListadeudasToCSV(): string {
        // Convertir listadeudas en un archivo CSV.
        // Aquí se asume que listadeudas es un array de objetos JSON.
        const header = Object.keys(this.listadeudas[0]).join(',') + '\n';
        const rows = this.listadeudas
            .map(row => {
                return Object.values(row)
                    .map(value => JSON.stringify(value))
                    .join(',');
            })
            .join('\n');
        return header + rows;
    }

    public mostrarReporte() {
        this.jasperhabiente.nombreArchivo = 'lista_cuotas';
        this.jasperhabiente.nombreArchivo += '_' + this.mfiltros.identificacion;
        this.jasperhabiente.generaReportePdfBase64(this.base64);
    }

}
