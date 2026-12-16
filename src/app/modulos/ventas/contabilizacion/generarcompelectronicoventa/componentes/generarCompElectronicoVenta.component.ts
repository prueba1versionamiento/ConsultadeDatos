import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { LovComprobanteVentaComponent } from '@cima/modulos/ventas/lov/comprobantes/componentes/lov.comprobanteVenta.component';
import { CompElectronicoComponent } from '../submodulos/compelectronico/componentes/_compElectronico.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { DataViewModule } from 'primeng/dataview';

@Component({
    selector: 'app-gen-compelectronico-venta',
    templateUrl: 'generarCompElectronicoVenta.html',
    imports: [SharedModule,
        DataViewModule,
        CompElectronicoComponent,
        LovComprobanteVentaComponent
    ],
})
export class GenerarCompElectronicoVentaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(CompElectronicoComponent, { static: true })
    compelectronicos: CompElectronicoComponent;

    @ViewChild(LovComprobanteVentaComponent, { static: true })
    lovComprobantes: LovComprobanteVentaComponent;

    public cfactura_compra_pk = null;

    public cretencion_pk = null;

    public ccomprobante = null;

    constructor(router: Router, appService: AppService, public route: ActivatedRoute) {
        super(router, appService, 'ABSTRACT', 'INGRESOCOMPROBANTE', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros, this.route);
    }

    ngAfterViewInit() {
        this.consultarCatalogos();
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
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeError('PERSONA REQUERIDA');
            return;
        }
        this.crearDtoConsulta();
        super.consultar();
    }

    consultarAnterior() {
    }

    consultarSiguiente() {
    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();

        const conFacturas = this.lovComprobantes.crearDtoConsulta();
        this.addConsultaPorAlias(this.lovComprobantes.alias, conFacturas);
    }

    private fijarFiltrosConsulta() {
        this.lovComprobantes.mfiltros.pk_cfactura = this.mcampos.cfactura;
        this.compelectronicos.mcampos.cfactura = this.mcampos.cfactura;
        this.compelectronicos.mcampos.ccomprobante = this.mcampos.ccomprobante;
        this.compelectronicos.procesados.mcampos.cfactura = this.mcampos.cfactura;

        this.lovComprobantes.fijarFiltrosConsulta();
        this.compelectronicos.fijarFiltrosConsulta();
        this.compelectronicos.procesados.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }


    private asignarComprobante(resp: any): void {
        if (!this.estaVacio(resp.TVENFACTURA) && resp.TVENFACTURA.length > 0) {
            this.mcampos.ccomprobante = resp.TVENFACTURA[0].ccomprobante;
        }
    }

    public postQuery(resp: any) {

        this.compelectronicos.mfiltrosesp = {};
        this.compelectronicos.procesados.mfiltrosesp = {};
        this.compelectronicos.lregistros = [];
        this.compelectronicos.procesados.lregistros = [];
        if (resp.cod == 'OK') {
            this.asignarComprobante(resp);
            this.compelectronicos.consultarComprobantesElectronicos();
        }
    }

    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
    }

    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    public postCommit(resp: any) {
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();
        const consultaImpuestos = super.crearConsulta('TtrbImpuesto', 'Y', 't.pk', null, null);
        consultaImpuestos.cantidad = 40;
        this.addConsultaCatalogos('IMPUESTOS', consultaImpuestos, null, super.llenaListaCatalogo, 'pk');

        const consultaProveedor = super.crearConsulta('TtrbContribuyente', 'N', 't.pk', { pk_cpersona: 0 }, null);
        consultaProveedor.cantidad = 1;
        consultaProveedor.addSubquery('TperPersonaDetalle', 'nombre', 'nproveedor', 'i.pk.cpersona=t.pk.cpersona');
        consultaProveedor.addSubquery('TtrbTipoContribuyente', 'nombre', 'ntipocontribuyente', 'i.pk=t.ctipocontribuyente');
        consultaProveedor.addSubqueryPorSentencia('select tr.nombre from TtrbTipoRegimen tr where tr.pk = (select tc.ctiporegimen from TtrbTipoContribuyente tc where tc.pk=t.ctipocontribuyente)', 'ntiporegimen');
        this.addConsultaCatalogos('PROVEEDORCOMPRA', consultaProveedor, null, super.llenaListaCatalogo, 'pk');
        this.ejecutarConsultaCatalogos();
    }

    public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.informacionGeneralComponent.lagenciastotal = pListaResp;
    }



    postQueryCatalogos(resp) {
    }

    mostrarLovComprobante(): void {
        // this.lovComprobantes.mfiltrosesp.cestatus = "in('CON', 'ABN', 'PAG')";
        //this.lovComprobantes.filtrarListaEstado(['CON', 'ABN', 'PAG']);
        //this.lovComprobantes.mfiltrosigual.cmodulo = 17;
        this.lovComprobantes.showDialog();
    }

    fijarLovComprobante(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersonacliente;
            this.mcampos.cfactura = reg.registro.pk.cfactura;
            this.mcampos.ccomprobante = reg.registro.ccomprobante;
            this.mcampos.numcomprobante = reg.registro.numcomprobante;
            this.mcampos.nproveedor = reg.registro.mdatos.nproveedor;
            this.consultar();
        }
    }
}
