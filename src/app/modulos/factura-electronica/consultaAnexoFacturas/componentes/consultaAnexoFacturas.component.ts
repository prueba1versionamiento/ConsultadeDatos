import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { NgForm } from '@angular/forms';

@Component({
    selector: 'app-consulta-anexo-facturas',
    templateUrl: 'consultaAnexoFacturas.html',
    standalone: false
})
export class ConsultaAnexoFacturasComponent extends BaseComponent implements OnInit, AfterViewInit {
    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(JasperComponent, { static: false })

    public jasper: JasperComponent;
    public diasMaximos = 31; // Indica el rango maximo de dias seleccionables en el calendario 
    public ccompania = 1; // Indica el ID de la compania 
    fechaMaximaCalculada: Date | null = null;
    fechaMinimaCalculada: Date | null = null;

    constructor(router: Router, appService: AppService) {// ya estan definidos los alias
        super(router, appService, 'ABSTRACT', 'CONSULTAANEXOS', false, false); // true cuendo es pk compuesto
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultar();
    }
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }


    ngAfterViewInit() {
    }

    crearNuevo() {
    }

    actualizar() {
    }

    eliminar() {
    }

    cancelar() {
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    public postQuery(resp: any) {
        if (resp.TGENPARAMETROS != undefined && resp.TGENPARAMETROS != null) {
            let lparametros = resp.TGENPARAMETROS;
            if (lparametros[0].numero > 0) {
                this.diasMaximos = lparametros[0].numero;
            }
        }
    }

    grabar(): void {
        // No tiene grabar.
    }

    public postCommit(resp: any) {
    }

    // Realiza una consulta a para determinar la cantidad de dias maximos a realizar una consulta
    public crearDtoConsulta() {
        //CODIGO DE PARAMETRO
        const mfiltroparametros = {
            "pk_codigo": "RANGO_MAX_CONSULTA_FACTURAS"
        };
        const consultaDiasMaximo = super.crearConsulta('TgenParametros', 'Y', 't.numero', mfiltroparametros, null, null);
        this.addConsultaPorAlias('TGENPARAMETROS', consultaDiasMaximo);
    }

    // Actualiza la fecha maxima de fin
    onClickFechaInicio(): void {
        this.calcularFechaMinima();
    }

    calcularFechaMinima(): void {
        if (this.mfiltros.ffin && this.diasMaximos) {
            const fechaFin = new Date(this.mfiltros.ffin);
            this.fechaMinimaCalculada = new Date(fechaFin);
            this.fechaMinimaCalculada.setDate(fechaFin.getDate() - this.diasMaximos);
        } else {
            this.fechaMinimaCalculada = null;
        }
    }

    // Actualiza la fecha minimo de inicio
    onClickFechaFin(): void {
        this.calcularFechaMaxima();
    }

    calcularFechaMaxima(): void {
        if (this.mfiltros.finicio && this.diasMaximos) {
            const fechaInicio = new Date(this.mfiltros.finicio);
            this.fechaMaximaCalculada = new Date(fechaInicio);
            this.fechaMaximaCalculada.setDate(fechaInicio.getDate() + this.diasMaximos);
        } else {
            this.fechaMaximaCalculada = null;
        }
    }

    public descargarReporte(): void {
        if ((this.fechaToInteger(new Date(this.mfiltros.ffin)) - this.fechaToInteger(new Date(this.mfiltros.finicio))) <= this.diasMaximos) {
            this.jasper.nombreReporteJasper = '16/consulta_anexo_facturacion.jasper';
            this.jasper.nombreArchivo = 'CONSULTA_ANEXO_FACTURAS';
            // Agregar parametros

            this.jasper.parametros.fdesde = this.fechaToInteger(new Date(this.mfiltros.finicio));
            this.jasper.parametros.fhasta = this.fechaToInteger(new Date(this.mfiltros.ffin));
            this.jasper.parametros.nrol = this.appService.nrol;
            this.jasper.parametros.nusuario = this.appService.dtoServicios.mradicacion['np'];
            this.jasper.parametros.particionfin = this.fechaToInteger(new Date(this.mfiltros.ffin));
            this.jasper.parametros.ccompania = this.ccompania;

            this.jasper.generaReporteCore();
        } else {
            this.mostrarMensajeInfo(`RANGO MAXIMO DE FECHAS (${this.diasMaximos} días) EXCEDIDO`);
        }
    }
}
