import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { GaugeComponent } from '../submodulos/_gauge.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { ChartModule, HIGHCHARTS_MODULES } from 'angular-highcharts';
import more from 'highcharts/esm/highcharts-more.src';
import HighchartsSolidGauge from 'highcharts/esm/modules/solid-gauge.src';

@Component({
    selector: 'app-sorteo-cumplimiento-funcionarios',
    templateUrl: 'sorteoCumplimientoFuncionarios.html',
    standalone: true,
    imports: [SharedModule, JasperModule, ChartModule, GaugeComponent],
    providers: [
        { provide: HIGHCHARTS_MODULES, useFactory: () => [more, HighchartsSolidGauge] } // add as factory to your providers
    ]
})
export class SorteoCumplimientoFuncionariosComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    public lcodsorteo: SelectItem[] = [{ label: '...', value: null }];

    @ViewChild('vista', { static: false })
    public jasper: JasperComponent;

    public lsucursales: SelectItem[] = [{ label: 'TODAS', value: 0 }];

    public filtrarAgencia: Boolean = false;
    public consultacorrecta: Boolean = false;
    public porcentajecumplimiento: Number = 0.0;

    @ViewChild(GaugeComponent, { static: true })
    gauge: GaugeComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'CUMPLIMIENTOFUNCIONARIOS', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        if (this.mod === 5 && this.tran === 901) {
            this.filtrarAgencia = true;
        }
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
            if (this.filtrarAgencia) {
                this.rqConsulta.csucursalsorteo = this.mfiltros.csucursal;
            } else {
                this.rqConsulta.csucursalsorteo = this.appService.dtoServicios.mradicacion.csucursal;
            }
            this.rqConsulta.yyyymmdd = this.fechaToInteger(yyyymmdd);
            super.consultar();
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

    /**Retorno de lov de personas. */
    fijarLovPersonaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
        }
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (resp.cod == 'OK') {
            this.lregistros = resp.lregistros;
            this.consultacorrecta = true;
            let total = 0;
            this.lregistros.forEach(function (a) { total += (Number(a.avancecumplimiento) > 100 ? 100 : Number(a.avancecumplimiento)); });
            this.porcentajecumplimiento = (total / this.lregistros.length);
            if (Number(this.porcentajecumplimiento) >= 100.00) {
                this.gauge.llenaDatos(100.00);
            } else {
                this.gauge.llenaDatos(Number(parseFloat(this.porcentajecumplimiento.toString()).toFixed(2)));
            }
            this.mostrarMensajeSuccess("CONSULTA REALIZADA");
        }
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    public postCommit(resp: any) {
    }

    /**Retorno de lov de usuarios. */
    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cusuario = reg.registro.mdatos.cusuario;
            this.mcampos.npersona = reg.registro.mdatos.npersona;
            this.mcampos.cpersona = reg.registro.mdatos.cpersona;
        }
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consSorteo = super.crearConsulta('TvisSorteo', 'Y', 't.nombre', {}, {});
        consSorteo.cantidad = 20;
        this.addConsultaCatalogos('SORTEO', consSorteo, this.lcodsorteo, super.llenaListaCatalogo, 'pk.csorteo');

        const consSuc = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consSuc.cantidad = 30;
        this.addConsultaCatalogos('SUCURSAL', consSuc, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        this.ejecutarConsultaCatalogos();
    }

    public descargarReporte(): void {
        if (this.consultacorrecta) {
            this.jasper.encerar();
            this.jasper.nombreReporteJasper = '5/sorteocumplimientofuncionarios.jasper';
            this.jasper.nombreArchivo = 'SORTEO CUMPLIMIENTO FUNCIONARIOS';

            //Agregar parametros
            const fperiodo = this.mfiltros.messeleccionado;
            const fechaconsulta = new Date(fperiodo.getFullYear(), fperiodo.getMonth(), 1);

            this.jasper.parametros.csorteo = this.mcampos.sorteo;
            this.jasper.parametros.periodo = this.fechaToInteger(fechaconsulta);

            this.jasper.parametros.ldsourcedetail = this.lregistros;

            this.jasper.generaReporteCore();
        } else {
            this.mostrarMensajeError("EJECUTAR CONSULTA");
        }
    }
}
