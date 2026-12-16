import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovCuentasContablesComponent } from '../../../lov/cuentascontables/componentes/lov.cuentasContables.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-libro-mayor',
    templateUrl: 'libroMayor.html',
    standalone: true,
    imports: [SharedModule, LovCuentasContablesComponent, JasperModule],
})
export class LibroMayorComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovCuentasContablesComponent, { static: false })
    private lovcuentasContables: LovCuentasContablesComponent;

    @ViewChild('repconsolidadomayoriz', { static: false })
    public repconsolidadomayoriz: JasperComponent;

    @ViewChild('repsucursalmayoriz', { static: false })
    public repsucursalmayoriz: JasperComponent;


    @ViewChild('repconsolidado', { static: false })
    public repconsolidado: JasperComponent;

    @ViewChild('repsucursal', { static: false })
    public repsucursal: JasperComponent;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];
    public lagenciastotal: any = [];
    public lagencias: SelectItem[] = [{ label: '...', value: null }];
    private lovcuentainicio = true;
    public todasLasCuentas = true;
    private consolidado = true;
    private mayorizados = true;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'LIBROMAYOR', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();

        this.mcampos.fdesde = this.fechaactual;
        this.mcampos.fhasta = this.fechaactual;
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


    // Inicia CONSULTA *********************
    consultar() {
        this.rqConsulta.CODIGOCONSULTA = 'RANGOS-CONTABILIDAD';
        super.consultar();
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.mcampos.resp = resp;
        this.mcampos.sucinicio = resp.sucinicio;
        this.mcampos.sucfin = resp.sucfin;
        this.mcampos.ageinicio = resp.ageinicio;
        this.mcampos.agefin = resp.agefin;
        this.mcampos.cuentainicio = resp.cuentainicio;
        this.mcampos.cuentafin = resp.cuentafin;
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = [];
        this.rqMantenimiento.fejecucion = super.fechaToInteger(this.mcampos.fdesde);
        super.grabar();
    }

    public postCommit(resp: any) {
        if (resp.cod === 'OK') {
            this.limpiarMensajes();
            if (this.consolidado) {
                this.reporteConsolidado();
            } else {
                this.reporteSucursal();
            }
        }
    }


    /**Muestra lov de cuentas contables */
    public mostrarlovcuentasContablesIni(): void {
        this.lovcuentainicio = true;
        this.lovcuentasContables.mfiltros.movimiento = true;
        this.lovcuentasContables.showDialog();
    }

    /**Muestra lov de cuentas contables */
    public mostrarlovcuentasContablesFin(): void {
        this.lovcuentainicio = false;
        this.lovcuentasContables.mfiltros.movimiento = true;
        this.lovcuentasContables.showDialog();
    }

    /**Retorno de lov de cuentas contables. */
    public fijarLovCuentasContableSelec(reg: any): void {
        if (reg.registro !== undefined) {
            if (this.lovcuentainicio) {
                this.mcampos.cuentainicio = reg.registro.pk.ccuenta;
                this.mcampos.cuentafin = reg.registro.pk.ccuenta;
            } else {
                this.mcampos.cuentafin = reg.registro.pk.ccuenta;
            }

        }
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 50;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, this.llenaListaCatalogo, 'pk.csucursal', null, false);

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 500;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

        this.ejecutarConsultaCatalogos();
    }

    public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.lagenciastotal = pListaResp;
        componente.consultar();
    }

    fijarListaAgencias(csucursal: any) {
        this.lagencias = [];
        this.lagencias.push({ label: '...', value: null });
        for (const i in this.lagenciastotal) {
            if (this.lagenciastotal.hasOwnProperty(i)) {
                const reg: any = this.lagenciastotal[i];
                if (reg !== undefined && reg.value !== null && reg.pk.csucursal === Number(csucursal)) {
                    this.lagencias.push({ label: reg.nombre, value: reg.pk.cagencia });
                }
            }
        }
    }

    public actualizarTodasCuentas() {
        if (this.todasLasCuentas) {
            this.mcampos.cuentainicio = this.mcampos.resp.cuentainicio;
            this.mcampos.cuentafin = this.mcampos.resp.cuentafin;
        }
    }

    descargarReporteConsolidado(): void {
        this.consolidado = true;
        this.mayorizados = false;
        this.grabar();
    }

    descargarReporteSucursal(): void {
        this.consolidado = false;
        this.mayorizados = false;
        this.grabar();
    }

    descargarReporteConsolidadoMayorizados(): void {
        this.consolidado = true;
        this.mayorizados = true;
        this.grabar();
    }

    descargarReporteSucursalMayorizados(): void {
        this.consolidado = false;
        this.mayorizados = true;
        this.grabar();
    }

    private reporteConsolidado() {
        if (this.mayorizados) {
            this.repconsolidadomayoriz.nombreReporteJasper = '10/libromayorSoloMayorizados.jasper';
            this.repconsolidadomayoriz.nombreArchivo = 'LIBRO-MAYOR';
            this.llenarParametros(this.repconsolidadomayoriz);
            this.repconsolidadomayoriz.generaReporteCore();
        } else {
            this.repconsolidado.nombreReporteJasper = '10/libromayor.jasper';
            this.repconsolidado.nombreArchivo = 'LIBRO-MAYOR';
            this.llenarParametros(this.repconsolidado);
            this.repconsolidado.generaReporteCore();
        }
    }


    private llenarParametros(jasperreport) {
        jasperreport.parametros.cuentainicio = this.mcampos.cuentainicio;
        jasperreport.parametros.cuentafin = this.mcampos.cuentafin;
        jasperreport.parametros.fdesde = super.fechaToInteger(this.mcampos.fdesde);
        jasperreport.parametros.fhasta = super.fechaToInteger(this.mcampos.fhasta);
        jasperreport.parametros.particioninicio = parseInt(jasperreport.parametros.fdesde.toString().substring(0, 6), 10);
        jasperreport.parametros.particionfin = parseInt(jasperreport.parametros.fhasta.toString().substring(0, 6), 10);
    }

    private reporteSucursal() {
        if (this.mayorizados) {
            this.repsucursalmayoriz.nombreReporteJasper = '10/libromayorSucursalSoloMayorizados.jasper';
            this.repsucursalmayoriz.nombreArchivo = 'LIBRO-MAYOR-SUCURSAL';
            this.llenarParametrosSucursal(this.repsucursalmayoriz);
            this.repsucursalmayoriz.parametros.csucursallibromayor = this.mcampos.csucursallibromayor;
            this.repsucursalmayoriz.generaReporteCore();
        } else {
            this.repsucursal.nombreReporteJasper = '10/libromayorSucursal.jasper';
            this.repsucursal.nombreArchivo = 'LIBRO-MAYOR-SUCURSAL';
            this.llenarParametrosSucursal(this.repsucursal);
            this.repsucursal.parametros.csucursallibromayor = this.mcampos.csucursallibromayor;
            this.repsucursal.generaReporteCore();
        }
    }

    private llenarParametrosSucursal(jasperreport) {
        jasperreport.parametros.cuentainicio = this.mcampos.cuentainicio;
        jasperreport.parametros.cuentafin = this.mcampos.cuentafin;

        jasperreport.parametros.fdesde = super.fechaToInteger(this.mcampos.fdesde);
        jasperreport.parametros.fhasta = super.fechaToInteger(this.mcampos.fhasta);
        jasperreport.parametros.particioninicio = parseInt(jasperreport.parametros.fdesde.toString().substring(0, 6), 10);
        jasperreport.parametros.particionfin = parseInt(jasperreport.parametros.fhasta.toString().substring(0, 6), 10);
    }
}
