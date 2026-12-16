import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { GaugeComponent } from '../submodulos/_gauge.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { ChartModule, HIGHCHARTS_MODULES } from 'angular-highcharts';
import more from 'highcharts/esm/highcharts-more.src';
import HighchartsSolidGauge from 'highcharts/esm/modules/solid-gauge.src';


@Component({
    selector: 'app-sorteo-cumplimiento-funcionario',
    templateUrl: 'sorteoCumplimientoFuncionario.html',
    standalone: true,
    imports: [SharedModule, JasperModule, ChartModule, GaugeComponent],
    providers: [
        { provide: HIGHCHARTS_MODULES, useFactory: () => [more, HighchartsSolidGauge] }
    ]
})
export class SorteoCumplimientoFuncionarioComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    public lcodsorteo: SelectItem[] = [{ label: '...', value: null }];

    @ViewChild('detalles', { static: false })
    public jasper: JasperComponent;

    public consultacorrecta: Boolean = false;

    @ViewChild(GaugeComponent, { static: true })
    gauge: GaugeComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'CONSULTASORTEOCUMPLIMIENTO', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }

    crearNuevo() {
    }

    actualizar() {
    }

    eliminar() {
    }

    cancelar() {
    }

    // Inicia CONSULTA *********************
    consultar() {
        if (this.validaFiltrosConsulta()) {
            const fperiodo = this.mfiltros.messeleccionado;
            const yyyymmdd = new Date(fperiodo.getFullYear(), fperiodo.getMonth(), 1);

            this.rqConsulta.CODIGOCONSULTA = 'CONSULTASORTEOCUMPLIMIENTO';
            this.rqConsulta.csorteo = this.mcampos.sorteo;
            this.rqConsulta.csucursalsorteo = 0;
            this.rqConsulta.cpromotor = this.appService.dtoServicios.mradicacion.cusuario;
            this.rqConsulta.yyyymmdd = this.fechaToInteger(yyyymmdd);
            super.consultar();
        } else {
            this.mostrarMensajeError("VALORES REQUERIDOS PARA CONSULTA");
        }
    }

    validaFiltrosConsulta(): boolean {
        if (!this.mfiltros.messeleccionado) {
            return false;
        }
        if (!this.mcampos.sorteo) {
            return false;
        }
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (resp.cod == 'OK') {
            if (resp.lregistros.length == 1) {
                this.registro = resp.lregistros[0];
                if (Number(this.registro.avancecumplimiento) >= 100.00) {
                    this.gauge.llenaDatos(100.00);
                } else {
                    this.gauge.llenaDatos(Number(parseFloat(this.registro.avancecumplimiento).toFixed(2)));
                }
                this.consultacorrecta = true;
                this.mostrarMensajeSuccess("CONSULTA REALIZADA");
            } else {
                this.mostrarMensajeError("EXISTEN " + resp.lregistros.length + " REGISTROS");
            }
        }
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    public postCommit(resp: any) {
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consSorteo = super.crearConsulta('TvisSorteo', 'Y', 't.nombre', {}, {});
        consSorteo.cantidad = 20;
        this.addConsultaCatalogos('SORTEO', consSorteo, this.lcodsorteo, super.llenaListaCatalogo, 'pk.csorteo');

        this.ejecutarConsultaCatalogos();
    }

    public descargarReporte(): void {
        this.jasper.encerar();
        if (this.consultacorrecta) {
            if (this.mcampos.sorteo == 1) {
                this.jasper.nombreReporteJasper = '5/depositoparacasa.jasper';
                this.jasper.nombreArchivo = 'DEPOSITOS_EN_CERTIFICADO_APORTACION_SORTEO_CASA';
                this.jasper.parametros.zona = '0';
            }
            else {
                this.jasper.nombreReporteJasper = '5/depositoparacasa2023.jasper';
                this.jasper.nombreArchivo = 'DEPOSITOS_EN_CERTIFICADO_APORTACION_SUEÑA_SIN_LIMITES';

            }

            //Agregar parametros
            const fperiodo = this.mfiltros.messeleccionado;
            const yyyymmdd = new Date(fperiodo.getFullYear(), fperiodo.getMonth(), 1);

            this.jasper.parametros.csucursalope = 0;
            this.jasper.parametros.cagenciaope = 0;
            this.jasper.parametros.cusuariodep = '0';

            this.jasper.parametros.cpromotordep = this.appService.dtoServicios.mradicacion.cusuario;
            this.jasper.parametros.finicio = this.fechaToInteger(new Date(fperiodo.getFullYear(), fperiodo.getMonth(), 1));
            this.jasper.parametros.ffin = this.fechaToInteger(new Date(fperiodo.getFullYear(), fperiodo.getMonth() + 1, -0));
            this.jasper.parametros.csorteo = '0';
            this.jasper.parametros.csorteo = this.mcampos.sorteo;
            this.jasper.parametros.periodo = this.fechaToInteger(yyyymmdd);

            this.jasper.generaReporteCore();
        } else {
            this.mostrarMensajeError("EJECUTAR CONSULTA");
        }
    }
}
