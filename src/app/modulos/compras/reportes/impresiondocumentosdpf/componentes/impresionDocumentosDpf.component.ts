import { ComprobanteErroresComponent } from '../submodulos/comprobanteerrores/componentes/_comprobanteErrores.component';
import { RetencionComponent } from '@cima/modulos/compras/originacion/ingresocompra/submodulos/retencion/componentes/_retencion.component';
import { ComprobanteCompraComponent } from '@cima/modulos/compras/originacion/ingresocompra/submodulos/comprobante/componentes/_comprobanteCompra.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService } from 'primeng/api';
import { LovComprobanteCompraComponent } from '@cima/modulos/compras/lov/comprobantes/componentes/lov.comprobanteCompra.component';
import { RetencionDetalleComponent } from '@cima/modulos/compras/originacion/ingresocompra/submodulos/retencion/componentes/_retencionDetalle.component';
import { RetencionConsolidadoComponent } from '@cima/modulos/compras/originacion/ingresocompra/submodulos/retencion/componentes/_retencionConsolidado.component';
import { CompElectronicoComponent } from '@cima/modulos/compras/contabilizacion/generarcompelectronicocompra/submodulos/compelectronico/componentes/_compElectronico.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { DataViewModule } from 'primeng/dataview';


@Component({
    selector: 'app-impresion-documentos-compra',
    templateUrl: 'impresionDocumentosDpf.html',
    standalone: true,
    imports: [SharedModule, ComprobanteCompraComponent, RetencionComponent, RetencionConsolidadoComponent, RetencionDetalleComponent, DataViewModule,
        LovComprobanteCompraComponent, CompElectronicoComponent]
})
export class ImpresionDocumentosDpfComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(ComprobanteCompraComponent, { static: true })
    comprobante: ComprobanteCompraComponent;

    @ViewChild(RetencionComponent, { static: true })
    retencion: RetencionComponent;

    @ViewChild(RetencionConsolidadoComponent, { static: true })
    retencionConsolidado: RetencionConsolidadoComponent;

    @ViewChild(RetencionDetalleComponent, { static: true })
    retencionDetalle: RetencionDetalleComponent;

    @ViewChild(ComprobanteErroresComponent, { static: true })
    comprobanteErrores: ComprobanteErroresComponent;

    @ViewChild(LovComprobanteCompraComponent, { static: true })
    lovComprobantes: LovComprobanteCompraComponent;

    @ViewChild(CompElectronicoComponent, { static: true })
    compelectronicos: CompElectronicoComponent;

    public cfactura_compra_pk = null;

    public cretencion_pk = null;

    public ccomprobante = null;

    constructor(router: Router, appService: AppService, public route: ActivatedRoute, private confirmationService: ConfirmationService) {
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

        const conComprobante = this.comprobante.crearDtoConsulta();
        this.addConsultaPorAlias(this.comprobante.alias, conComprobante);

        const conRetencion = this.retencion.crearDtoConsulta();
        this.addConsultaPorAlias(this.retencion.alias, conRetencion);

        const conRetencionConsolidado = this.retencionConsolidado.crearDtoConsulta();
        this.addConsultaPorAlias(this.retencionConsolidado.alias, conRetencionConsolidado);

        const conRetencionDetalle = this.retencionDetalle.crearDtoConsulta();
        this.addConsultaPorAlias(this.retencionDetalle.alias, conRetencionDetalle);
    }

    private fijarFiltrosConsulta() {
        this.comprobante.mfiltros.pk_cfacturacompra = this.mcampos.ccomprobante;
        this.retencion.mfiltros.pk_cfacturacompra = this.mcampos.ccomprobante;
        this.retencionConsolidado.mfiltros.pk_cfacturacompra = this.mcampos.ccomprobante;
        this.retencionDetalle.mfiltros.pk_cfacturacompra = this.mcampos.ccomprobante;
        this.compelectronicos.mcampos.cfacturacompra = this.mcampos.ccomprobante;
        this.compelectronicos.procesados.mcampos.cfacturacompra = this.mcampos.ccomprobante;

        this.comprobante.fijarFiltrosConsulta();
        this.retencion.fijarFiltrosConsulta();
        this.retencionConsolidado.fijarFiltrosConsulta();
        this.retencionDetalle.fijarFiltrosConsulta();
        this.compelectronicos.fijarFiltrosConsulta();
        this.compelectronicos.procesados.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    public postQuery(resp: any) {
        this.comprobante.postQuery(resp);
        this.retencion.postQuery(resp);
        this.retencionConsolidado.postQuery(resp);
        this.retencionDetalle.postQuery(resp);

        this.compelectronicos.mfiltrosesp = {};
        this.compelectronicos.procesados.mfiltrosesp = {};
        this.compelectronicos.lregistros = [];
        this.compelectronicos.procesados.lregistros = [];
        if (resp.cod == 'OK') {
            this.compelectronicos.consultarComprobantesElectronicos();
        }
    }

    consultarComprobanteElectronico() {
        this.compelectronicos.mcampos.cfacturacompra = this.mcampos.ccomprobante;
        this.compelectronicos.procesados.mcampos.cfacturacompra = this.mcampos.ccomprobante;
    }

    grabar(): void {
        //
    }

    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    public postCommit(resp: any) {
        //
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaRetencion = super.crearConsulta('TtrbRetImpuestoContrib', 'Y', 't.pk', null, null);
        consultaRetencion.cantidad = 50;
        consultaRetencion.addSubquery('TtrbImpuesto', 'ctipoimpuesto', 'ctipoimpuesto', 'i.pk = t.cimpuesto');
        consultaRetencion.addSubqueryPorSentencia('select ti.nombre from TtrbTipoImpuesto ti where ti.pk = (select imp.ctipoimpuesto from TtrbImpuesto imp where imp.pk = t.cimpuesto)', 'ntipoimpuesto');
        consultaRetencion.addSubquery('TtrbImpuesto', 'porcentaje', 'porcentaje', 'i.pk = t.cimpuesto');
        consultaRetencion.addSubquery('TtrbImpuesto', 'valorfijo', 'valorfijo', 'i.pk = t.cimpuesto');
        consultaRetencion.addSubquery('TtrbImpuesto', 'clegal', 'clegal', 'i.pk = t.cimpuesto');

        consultaRetencion.addSubqueryPorSentencia('select ti.esretencion from TtrbTipoImpuesto ti where ti.pk = (select imp.ctipoimpuestoretiene from TtrbImpuesto imp where imp.pk = t.cimpuesto)', 'esretencion');
        consultaRetencion.addSubquery('TtrbImpuesto', 'ctipoimpuestoretiene', 'ctipoimpuestoretiene', 'i.pk = t.cimpuesto');
        consultaRetencion.addSubqueryPorSentencia('select ti.nombre from TtrbTipoImpuesto ti where ti.pk = (select imp.ctipoimpuestoretiene from TtrbImpuesto imp where imp.pk = t.cimpuesto)', 'ntipoimpuestoretiene');
        this.addConsultaCatalogos('RETENCIONCONTRIBUYENTE', consultaRetencion, null, super.llenaListaCatalogo, 'pk');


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

    postQueryCatalogos(resp) {
        //
    }

    public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.informacionGeneralComponent.lagenciastotal = pListaResp;
    }

    fijarListaAgencias(csucursal: any) {

    }

    mostrarLovComprobante(): void {
        this.lovComprobantes.filtrarListaEstado(['CON', 'ABN', 'PAG']);
        this.lovComprobantes.mfiltrosigual.cmodulo = 6;
        this.lovComprobantes.mfiltrosigual.esreembolso = false;
        this.lovComprobantes.showDialog();
    }

    fijarLovComprobante(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersonaproveedor;
            this.mcampos.ccomprobante = reg.registro.pk.cfacturacompra;
            this.mcampos.numcomprobante = reg.registro.numcomprobante;
            this.mcampos.nproveedor = reg.registro.mdatos.nproveedor;
            this.mcampos.ntipocomprobante = reg.registro.mdatos.ntipocomprobante;
            this.consultar();
        }
    }
}
