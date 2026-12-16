import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { Component, OnInit, AfterViewInit, ViewChild, EventEmitter, Output, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
@Component({
    selector: 'app-boveda-cons-hist',
    templateUrl: 'bovedaConsultaHist.html',
    standalone: true,
    imports: [SharedModule, JasperModule],
})
export class BovedaConsultaHistComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('tbldenomina', { static: false }) tbldenomina: ElementRef;

    @ViewChild('repboveda', { static: false })
    public repboveda: JasperComponent;

    @Output() eventoCliente = new EventEmitter();

    public lmoneda: SelectItem[] = [{ label: '...', value: null }];

    public nsucursal: string;
    public nagencia: any;
    public totalN: number;
    public espromeringreso = true;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];
    public lagencias: SelectItem[] = [{ label: '...', value: null }];
    public lagenciastotal: SelectItem[] = [{ label: '...', value: null }];
    public lventanilla: SelectItem[] = [{ label: '...', value: null }];
    public lventanillatotal: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        // la tabla TcajBovedaDenominacion, se crea al crear la boveda por sucursal en la transaccion 4-100
        super(router, appService, 'TcajBovedaDenominaHistoria', 'BOVEDACONSHIST', false, true); // true cuendo es pk compuesto
        this.componentehijo = this;
        this.nsucursal = this.appService.dtoServicios.mradicacion.nsucursal;
        this.nagencia = this.appService.dtoServicios.mradicacion.nagencia;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {// primero crea un registro
    }

    cBovedaParaFiltro(): string {
        const filtro = 'BOV-' + this.mcampos.csucursal + '-' + this.mcampos.cagencia + '-USD-' + this.mcampos.ncventanilla;
        return filtro;
    }

    actualizar() { // Cuando doy confirmar se ejecuta
    }

    eliminar() {
    }

    cancelar() {
        super.cancelar();
    }


    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cboveda, t.pk.cdenominacion', this.mfiltros, this.mfiltrosesp);
        consulta.cantidad = 20;
        consulta.addFiltroEspecial(this.fechaToInteger(this.mcampos.finicio) + ' between fvigencia and pk_fcaducidad ', '');
        consulta.addFiltro('pk.cboveda', this.cBovedaParaFiltro());
        consulta.addSubquery('TgenMoneda', 'nombre', 'nombreMoneda', 'i.pk = t.pk.cmoneda');
        consulta.addSubqueryPorSentencia('select td.nombre from TcajTipoDenominacion td, TcajDenominacion d where td.pk = d.ctipodenominacion and d.pk.cdenominacion = t.pk.cdenominacion', 'ndenominacion');
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
        // this.mfiltros.pk_fcaducidad = this.fechaToInteger(this.mcampos.finicio);
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        this.total();
        if (this.totalN > 0) {
            this.espromeringreso = false;
        }
        try {
            setTimeout(() => {
                this.tbldenomina['el'].nativeElement.getElementsByTagName('input')[0].focus();
            }, 100);
        } catch (err) {
        }
        this.filtrarVentanilla(this.mcampos.csucursal, this.mcampos.cagencia);
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {

    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }



    subTotal(reg: any) {
        let tmpTotal = reg.valordenominacion * Number(reg.cantidad);
        tmpTotal = parseFloat(tmpTotal.toFixed(2));
        reg.total = tmpTotal;
        this.total();
    }

    total() {
        this.totalN = 0;
        for (const registro of this.lregistros) {
            this.totalN += registro.total;
        }
        this.totalN = parseFloat(this.totalN.toFixed(2));
    }

    public cambiarSucursal(event: any) {
        this.limpiarCampos();
        this.fijarListaAgencias(Number(event.value));
        //this.consultar();
    }

    public cambiarAgencia(event: any) {
        //this.consultar();
    }

    fijarListaAgencias(csucursal: any) {
        this.lagencias = [];
        if (this.mcampos.csucursal != undefined && this.mcampos.csucursal != null)
            this.mcampos.cagencia = 1;
        else
            this.mcampos.cagencia = null;
        this.lagencias.push({ label: '...', value: null });
        for (const i in this.lagenciastotal) {
            if (this.lagenciastotal.hasOwnProperty(i)) {
                const reg: any = this.lagenciastotal[i];
                if (reg !== undefined && reg.value !== null && reg.pk.csucursal === Number(csucursal)) {
                    this.lagencias.push({ label: reg.nombre, value: reg.pk.cagencia });
                }
            }
        }
        this.mcampos.cagencia = this.lagencias[1].value;
        this.filtrarVentanilla(csucursal, this.lagencias[1].value);
    }

    public llenarMonedas(pLista: any, pListaResp, campopk, agregaRegistroVacio = false, componentehijo = null): any {
        super.llenaListaCatalogo(pLista, pListaResp, campopk, false, componentehijo);
        componentehijo.mfiltros.pk_cmoneda = pLista[0].value;
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 50;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 500;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, super.llenaListaCatalogo, null);
        const consultaMoneda = super.crearConsulta('TgenMoneda', 'Y', 't.nombre', {}, {});
        this.addConsultaCatalogos('MONEDAS', consultaMoneda, this.lmoneda, this.llenarMonedas, 'pk', this.componentehijo, false);

        const consultaVentanilla = super.crearConsulta("TgenVentanillaExtension", "Y", "t.nombre", {}, {});
        consultaVentanilla.cantidad = 1000;
        this.addConsultaCatalogos("VENTANILLA", consultaVentanilla, this.lventanillatotal, super.llenaListaCatalogo);

        this.ejecutarConsultaCatalogos();

    }

    descargarReporte(): void {
        this.repboveda.nombreReporteJasper = '4/boveda_saldos_hist.jasper';
        this.repboveda.nombreArchivo = 'BODEDA_SALDOS_HIST_' + this.cBovedaParaFiltro();

        // Agregar parametros
        this.repboveda.parametros.cboveda = this.cBovedaParaFiltro();
        this.repboveda.parametros.csucursalboveda = this.mcampos.csucursal;
        this.repboveda.parametros.fcontablehist = this.fechaToInteger(this.mcampos.finicio);

        this.repboveda.generaReporteCore();
    }

    filtrarVentanilla(csucursal: any, cagencia: any) {
        this.lventanilla = [];
        for (const i in this.lventanillatotal) {
            if (this.lventanillatotal.hasOwnProperty(i)) {
                const reg: any = this.lventanillatotal[i];
                if (reg !== undefined && reg.value !== '' && reg.value !== null && reg.value.csucursal === Number(csucursal) && reg.value.cagencia === Number(cagencia)) {
                    this.lventanilla.push({ label: reg.label, value: reg.value.cventanillaextension });
                    this.mcampos.codventanilla = reg.value;
                }
            }
        }
    }

    cambiarVentanilla(event: any) {
        this.mcampos.cventanilla = event.value;
    }

    limpiarCampos() {
        this.mcampos.cagencia = null;
        this.mcampos.ncventanilla = null;
        this.mcampos.finicio = null;
        this.lregistros = [];
        this.totalN = 0;
        this.espromeringreso = true;
    }

}
