import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovComprobantesComponent } from '../../../lov/comprobante/componentes/lov.comprobantes.component';
import { SelectItem } from 'primeng/api';
import { LovPlantillasComprobanteComponent } from '../../../lov/plantillascomprobante/componentes/lov.plantillasComprobante.component';
import { DetallePlantillasComprobanteComponent } from '../../../parametros/detalleplantillascomprobante/componentes/detallePlantillasComprobante.component';

import { ComprobanteComponent } from '../tabs/comprobante/_comprobante.component';
import { DetalleComponent } from '../tabs/detalle/_detalle.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';



@Component({
    selector: 'app-ingreso',
    templateUrl: 'ingreso.html',
    standalone: true,
    imports: [SharedModule, LovPlantillasComprobanteComponent, LovComprobantesComponent, JasperModule, DetalleComponent, ComprobanteComponent]
})
export class IngresoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(ComprobanteComponent, { static: true })
    comprobanteComponent: ComprobanteComponent;

    @ViewChild(DetalleComponent, { static: true })
    detalleComponent: DetalleComponent;

    @ViewChild(LovPlantillasComprobanteComponent, { static: false })
    private lovplantillasComprobante: LovPlantillasComprobanteComponent;

    @ViewChild(JasperComponent, { static: false })
    public jasper: JasperComponent;

    @ViewChild(LovComprobantesComponent, { static: false })
    private lovcomprobantes: LovComprobantesComponent;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];

    public lagenciastotal: any = [];

    public lagencias: SelectItem[] = [{ label: '...', value: null }];

    public lregplantilla: any = [];

    public grabocomp = false;

    public finalizoingreso = false;


    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'COMPROBANTES', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros);
        this.mcampos.nsucursal = this.appService.dtoServicios.mradicacion.nsucursal;
        this.mcampos.nagencia = this.appService.dtoServicios.mradicacion.nagencia;
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
    }

    selectRegistro(registro: any) {
        // No existe para el padre
    }

    crearNuevo() {
        // No existe para el padre
    }

    actualizar() {
        // No existe para el padre
    }

    eliminar() {
        // No existe para el padre
    }

    cancelar() {
        // No existe para el padre
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();
        // Consulta datos.
        const conComprobante = this.comprobanteComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.comprobanteComponent.alias, conComprobante);

        const conDetalle = this.detalleComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.detalleComponent.alias, conDetalle);
    }

    private fijarFiltrosConsulta() {
        this.comprobanteComponent.fijarFiltrosConsulta();
        this.detalleComponent.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return this.comprobanteComponent.validaFiltrosRequeridos() && this.detalleComponent.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.comprobanteComponent.postQuery(resp);
        this.detalleComponent.postQuery(resp);
        this.grabocomp = true;
        if (resp.cod === 'OK') {
            this.detalleComponent.mcampos.csucursal = this.comprobanteComponent.registro.csucursal;
            this.fijarListaAgencias(this.comprobanteComponent.registro.csucursal);
        }
    }

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.tran === 3) {
            this.mostrarMensajeError(' NO SE PERMITE GUARDAR DATOS EN ESTA OPCIÓN');
            return;
        }
        if (!this.formFiltros.valid) {
            this.mostrarMensajeError('COMPLETE LOS CAMPOS REQUERIDOS');
            return;
        }

        this.comprobanteComponent.formvalidado = true;
        this.comprobanteComponent.selectRegistro(this.comprobanteComponent.registro);
        this.comprobanteComponent.actualizar();
        this.comprobanteComponent.registro.cuadrado = false;
        if (this.detalleComponent.dif === 0) {
            this.comprobanteComponent.registro.cuadrado = true;
        }
        this.lmantenimiento = []; // Encerar Mantenimiento

        super.addMantenimientoPorAlias(this.comprobanteComponent.alias, this.comprobanteComponent.getMantenimiento(1));
        super.addMantenimientoPorAlias(this.detalleComponent.alias, this.detalleComponent.getMantenimiento(2));

        this.rqMantenimiento.ccomprobante = this.comprobanteComponent.registro.pk.ccomprobante;
        this.rqMantenimiento.fcontable = this.comprobanteComponent.registro.pk.fcontable;
        this.rqMantenimiento.particion = this.comprobanteComponent.registro.pk.particion;

        // para adicionar otros entity bean super.addMantenimientoPorAlias('alias',mantenimiento);  pude ser de otros componentes
        super.grabar();
    }

    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    public postCommit(resp: any) {
        // LLmar de esta manera al post commit para que actualice el pk.
        this.comprobanteComponent.postCommit(resp, this.getDtoMantenimiento(this.comprobanteComponent.alias));
        this.detalleComponent.postCommit(resp, this.getDtoMantenimiento(this.detalleComponent.alias));

        if (!this.estaVacio(resp.ccomprobante) && this.estaVacio(this.comprobanteComponent.mfiltros.pk_ccomprobante)) {

            this.comprobanteComponent.mfiltros.pk_ccomprobante = resp.ccomprobante;
        }
        this.grabocomp = true;
        if (resp.finalizoingreso != null) {
            this.finalizoingreso = true;
        }
    }

    validarComprobante() {
        this.rqMantenimiento.validacomprobante = true;
        this.grabar();
    }

    grabarComprobante() {
        this.rqMantenimiento.validacomprobante = false;
        this.grabar();
    }

    /**Retorno de lov de concepto contables. */
    fijarLovConceptoContablesSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.comprobanteComponent.registro.cconcepto = reg.registro.pk.cconcepto;
            this.comprobanteComponent.registro.mdatos.nconcepto = reg.registro.nombre;
        }
    }

    /**Muestra lov de plantillas comprobante */
    mostrarlovplantillasComprobante(): void {
        if (this.estaVacio(this.comprobanteComponent.registro.cagencia)) {
            this.mostrarMensajeError('AGENCIA REQUERIDA');
            return;
        }
        this.lovplantillasComprobante.showDialog();
        if (!this.lovplantillasComprobante.consulto) {
            this.lovplantillasComprobante.consultar();
        }
    }

    /**Retorno de lov de plantillas comprobante. */
    fijarLovPlantillasComprobante(reg: any): void {
        if (reg.registro !== undefined) {
            this.comprobanteComponent.registro.cplantilla = reg.registro.pk.cplantilla;
            this.comprobanteComponent.registro.mdatos.nplantilla = reg.registro.nombre;
            this.consultarPlantilla();
        }
    }

    /**Muestra lov de concepto contables */
    mostrarlovcomprobantes(): void {
        if (this.tran !== 3) {
            this.lovcomprobantes.mfiltros.automatico = false;
            this.lovcomprobantes.mfiltros.actualizosaldo = false;
            this.lovcomprobantes.mfiltrosesp.cusuarioaprueba = 'is null';
            this.lovcomprobantes.mfiltrosesp.faprueba = 'is null';
            this.lovcomprobantes.mfiltrosesp.cusuarioanula = 'is null';
            this.lovcomprobantes.mfiltrosesp.fanulacion = 'is null';
            this.lovcomprobantes.showDialog();

        } else {
            // this.lovcomprobantes.mfiltros.automatico = false;
            this.lovcomprobantes.showDialog();

        }
    }


    /**Retorno de lov de concepto contables. */
    fijarLovComprobantesSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.comprobanteComponent.mfiltros.pk_ccomprobante = reg.registro.pk.ccomprobante;
            this.comprobanteComponent.mfiltros.pk_fcontable = reg.registro.pk.fcontable;
            this.comprobanteComponent.mfiltros.pk_particion = reg.registro.pk.particion;
            this.comprobanteComponent.mfiltros.pk_ccompania = reg.registro.pk.ccompania;

            this.detalleComponent.mfiltros.pk_ccomprobante = reg.registro.pk.ccomprobante;
            this.detalleComponent.mfiltros.pk_fcontable = reg.registro.pk.fcontable;
            this.detalleComponent.mfiltros.pk_particion = reg.registro.pk.particion;
            this.detalleComponent.mfiltros.pk_ccompania = reg.registro.pk.ccompania;

            this.consultar();
        }
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 50;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, this.llenarSucursales, 'pk.csucursal', this.componentehijo, false);

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 500;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

        this.ejecutarConsultaCatalogos();
    }

    consultarPlantilla(): void {
        this.encerarConsultaCatalogos();

        const detPlantillaComponent = new DetallePlantillasComprobanteComponent(this.router, this.appService);
        detPlantillaComponent.mfiltros.pk_cplantilla = this.comprobanteComponent.registro.cplantilla;
        const detPlanCon = detPlantillaComponent.crearDtoConsulta();
        this.addConsultaCatalogos('DETALLEPLANTILLA', detPlanCon, null, this.llenarPlantilla, null, this.detalleComponent);

        this.ejecutarConsultaCatalogos();
    }

    public llenarSucursales(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.llenaListaCatalogo(pLista, pListaResp, campopk, agregaRegistroVacio);
        componente.llenaListaCatalogo(componente.detalleComponent.lsucursales, pListaResp, campopk, agregaRegistroVacio);
    }

    public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.lagenciastotal = pListaResp;
        componente.comprobanteComponent.registro.csucursal = componente.lsucursales[0].value;
        componente.fijarListaAgencias(componente.lsucursales[0].value);

        componente.detalleComponent.lagenciastotal = pListaResp;
        const csucursal = componente.lsucursales[0].value;
        componente.detalleComponent.fijarListaAgencias(csucursal);

        componente.comprobanteComponent.registro.csucursal = csucursal;
        componente.comprobanteComponent.registro.cagencia = 1;  // por default la agencia es uno ya que no se muestra en la pantalla.
    }

    public llenarPlantilla(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        const lreg = componente.clone(componente.lregistros);
        for (const i in lreg) {
            if (lreg.hasOwnProperty(i)) {
                const reg = lreg[i];
                componente.selectRegistro(reg);
                componente.eliminar();
            }
        }

        for (const i in pListaResp) {
            if (pListaResp.hasOwnProperty(i)) {
                const reg = pListaResp[i];
                componente.crearNuevo();
                componente.mostrarDialogoGenerico = false;
                componente.registro.ccuenta = reg.ccuenta;
                componente.registro.mdatos.ncuenta = reg.mdatos.ncuenta;
                componente.registro.cmoneda = reg.mdatos.nmoneda;
                componente.registro.debito = reg.debito;
                componente.registro.pk.ccompania = reg.pk.ccompania;
                componente.actualizar();
            }
        }
        componente.sumaDebitosCreditos();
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

    cambiaAgencia(cagencia: any) {
        this.comprobanteComponent.registro.cagencia = cagencia;

        this.detalleComponent.mcampos.csucursal = this.comprobanteComponent.registro.csucursal;
        this.detalleComponent.mcampos.nsucursal = this.obtenerEtiqueta(this.comprobanteComponent.registro.csucursal, this.lsucursales);
        this.detalleComponent.mcampos.cagencia = this.comprobanteComponent.registro.cagencia;
        this.detalleComponent.mcampos.nagencia = this.obtenerEtiqueta(this.comprobanteComponent.registro.cagencia, this.lagencias);
    }

    descargarReporte(): void {
        if (this.estaVacio(this.comprobanteComponent.mfiltros.pk_ccomprobante)) {
            return;
        }
        const comprobante = this.comprobanteComponent.mfiltros.pk_ccomprobante;
        this.jasper.nombreReporteJasper = '10/comprobante.jasper';
        this.jasper.nombreArchivo = 'COMPROBANTE-' + comprobante;

        // Agregar parametros
        this.jasper.parametros.ccomprobante = comprobante;
        this.jasper.parametros.fechacomprobante = this.comprobanteComponent.registro.pk.fcontable;
        this.jasper.parametros.particioncomprobante = parseInt(this.jasper.parametros.fechacomprobante.toString().substring(0, 6), 10);

        this.jasper.generaReporteCore();
    }
}
