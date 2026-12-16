import { Component, OnInit, AfterViewInit, ViewChild, Input, DoCheck } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService } from 'primeng/api';
import { PersonaDetalleOrdenCompraComponent } from '../submodulos/infgeneral/componentes/_personaDetalle.component';
import { OrdenCompraComponent } from '../submodulos/orden/componentes/_ordenCompra.component';
import { OrdenCompraDetalleComponent } from '../submodulos/orden/componentes/_ordenCompraDetalle.component';
import { AdquisicionProveedorOrdenCompraComponent } from '../submodulos/infgeneral/componentes/_adquisicionProveedor.component';
import { InformacionGeneralOrdenCompraComponent } from '../submodulos/infgeneral/componentes/_informacionGeneral.component';
import { RetencionOrdenCompraComponent } from '../submodulos/retencion/componentes/_retencion.component';
import { RetencionDetalleOrdenCompraComponent } from '../submodulos/retencion/componentes/_retencionDetalle.component';
import { RetencionConsolidadoOrdenCompraComponent } from '../submodulos/retencion/componentes/_retencionConsolidado.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { PersonaNaturalOrdenCompraComponent } from '../submodulos/infgeneral/componentes/_personaNatural.component';
import { DataViewModule } from 'primeng/dataview';

@Component({
    selector: 'app-ingreso-ordencompra',
    templateUrl: 'ingresoOrdenCompra.html',
    standalone: true,
    imports: [SharedModule, InformacionGeneralOrdenCompraComponent, PersonaDetalleOrdenCompraComponent, PersonaNaturalOrdenCompraComponent, AdquisicionProveedorOrdenCompraComponent,
        OrdenCompraComponent, OrdenCompraDetalleComponent, RetencionOrdenCompraComponent, RetencionDetalleOrdenCompraComponent, RetencionConsolidadoOrdenCompraComponent, DataViewModule],
})
export class IngresoOrdenCompraComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(PersonaDetalleOrdenCompraComponent, { static: true })
    personaDetalleComponent: PersonaDetalleOrdenCompraComponent;

    @ViewChild(InformacionGeneralOrdenCompraComponent, { static: true })
    informacionGeneralComponent: InformacionGeneralOrdenCompraComponent;

    @ViewChild(AdquisicionProveedorOrdenCompraComponent, { static: true })
    adquisicionProveedorComponent: AdquisicionProveedorOrdenCompraComponent;

    @ViewChild(OrdenCompraComponent, { static: true })
    orden: OrdenCompraComponent;

    @ViewChild(OrdenCompraDetalleComponent, { static: true })
    detalle: OrdenCompraDetalleComponent;

    @ViewChild(RetencionOrdenCompraComponent, { static: true })
    retencion: RetencionOrdenCompraComponent;

    @ViewChild(RetencionConsolidadoOrdenCompraComponent, { static: true })
    retencionConsolidado: RetencionConsolidadoOrdenCompraComponent;

    @ViewChild(RetencionDetalleOrdenCompraComponent, { static: true })
    retencionDetalle: RetencionDetalleOrdenCompraComponent;

    public cordencompra_pk = null;

    public cretencion_pk = null;

    public esconsultainicial: boolean = false;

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

    consultar() {
        if (this.estaVacio(this.mcampos.cordencompra)) {
            this.mostrarMensajeError('ORDEN DE COMPRA REQUERIDA');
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

        const conPersonaDetalle = this.personaDetalleComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaDetalleComponent.alias, conPersonaDetalle);

        const conAdquisicionProveedor = this.adquisicionProveedorComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.adquisicionProveedorComponent.alias, conAdquisicionProveedor);

        const conComprobante = this.orden.crearDtoConsulta();
        this.addConsultaPorAlias(this.orden.alias, conComprobante);

        const conDetalle = this.detalle.crearDtoConsulta();
        this.addConsultaPorAlias(this.detalle.alias, conDetalle);

        const conDetalleImpuesto = this.detalle.impuestos.crearDtoConsulta();
        this.addConsultaPorAlias(this.detalle.impuestos.alias, conDetalleImpuesto);

        const conDetalleImpCons = this.detalle.impuestoConsolidado.crearDtoConsulta();
        this.addConsultaPorAlias(this.detalle.impuestoConsolidado.alias, conDetalleImpCons);

        const conRetencion = this.retencion.crearDtoConsulta();
        this.addConsultaPorAlias(this.retencion.alias, conRetencion);

        const conRetencionConsolidado = this.retencionConsolidado.crearDtoConsulta();
        this.addConsultaPorAlias(this.retencionConsolidado.alias, conRetencionConsolidado);

        const conRetencionDetalle = this.retencionDetalle.crearDtoConsulta();
        this.addConsultaPorAlias(this.retencionDetalle.alias, conRetencionDetalle);
    }

    private fijarFiltrosConsulta() {
        this.personaDetalleComponent.mfiltros.pk_cpersona = this.mcampos.cpersonaproveedor;
        this.adquisicionProveedorComponent.mfiltros.pk_cpersona = this.mcampos.cpersonaproveedor;

        this.orden.mfiltros.pk_cordencompra = this.mcampos.cordencompra;
        this.detalle.mfiltros.pk_cordencompra = this.mcampos.cordencompra;
        this.detalle.impuestos.mfiltros.pk_cordencompra = this.mcampos.cordencompra;
        this.detalle.impuestoConsolidado.mfiltros.pk_cordencompra = this.mcampos.cordencompra;

        this.retencion.mfiltros.pk_cordencompra = this.mcampos.cordencompra;
        this.retencionConsolidado.mfiltros.pk_cordencompra = this.mcampos.cordencompra;
        this.retencionDetalle.mfiltros.pk_cordencompra = this.mcampos.cordencompra;

        this.personaDetalleComponent.fijarFiltrosConsulta();
        this.adquisicionProveedorComponent.fijarFiltrosConsulta();

        this.orden.fijarFiltrosConsulta();
        this.detalle.fijarFiltrosConsulta();
        this.detalle.impuestos.fijarFiltrosConsulta();
        this.detalle.impuestoConsolidado.fijarFiltrosConsulta();

        this.retencion.fijarFiltrosConsulta();
        this.retencionConsolidado.fijarFiltrosConsulta();
        this.retencionDetalle.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return this.personaDetalleComponent.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
        this.personaDetalleComponent.postQuery(resp);
        this.adquisicionProveedorComponent.postQuery(resp);

        this.orden.postQuery(resp);
        this.detalle.postQuery(resp);
        this.detalle.impuestos.postQuery(resp);
        this.detalle.impuestoConsolidado.postQuery(resp);

        this.retencion.postQuery(resp);
        this.retencionConsolidado.postQuery(resp);
        this.retencionDetalle.postQuery(resp);

        this.detalle.calcularTotalFactura();

        this.cordencompra_pk = this.orden.registro.pk.cordencompra;
        this.cretencion_pk = this.retencion.registro.pk.cretencion;
    }

    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento

        this.rqMantenimiento.cordencompra_pk = this.orden.registro.pk.cordencompra;
        this.rqMantenimiento.cretencion_pk = this.cretencion_pk;

        super.addMantenimientoPorAlias(this.orden.alias, this.orden.getMantenimiento(1));
        super.addMantenimientoPorAlias(this.detalle.alias, this.detalle.getMantenimiento(2));
        super.addMantenimientoPorAlias(this.detalle.impuestos.alias, this.detalle.impuestos.getMantenimiento(3));
        super.addMantenimientoPorAlias(this.detalle.impuestoConsolidado.alias, this.detalle.impuestoConsolidado.getMantenimiento(4));

        super.addMantenimientoPorAlias(this.retencion.alias, this.retencion.getMantenimiento(5));
        super.addMantenimientoPorAlias(this.retencionConsolidado.alias, this.retencionConsolidado.getMantenimiento(6));
        super.addMantenimientoPorAlias(this.retencionDetalle.alias, this.retencionDetalle.getMantenimiento(7));

        super.grabar();
    }


    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    validaGrabar() {
        return this.personaDetalleComponent.validaGrabar() && this.detalle.validaGrabar();
    }

    public postCommit(resp: any) {
        this.orden.postCommit(resp, this.getDtoMantenimiento(this.orden.alias));
        this.detalle.postCommit(resp, this.getDtoMantenimiento(this.detalle.alias));
        this.detalle.impuestos.postCommit(resp, this.getDtoMantenimiento(this.detalle.impuestos.alias));
        this.detalle.impuestoConsolidado.postCommit(resp, this.getDtoMantenimiento(this.detalle.impuestoConsolidado.alias));

        this.retencion.postCommit(resp, this.getDtoMantenimiento(this.retencion.alias));
        this.retencionConsolidado.postCommit(resp, this.getDtoMantenimiento(this.retencionConsolidado.alias));
        this.retencionDetalle.postCommit(resp, this.getDtoMantenimiento(this.retencionDetalle.alias));

        if (this.estaVacio(this.cordencompra_pk) && !this.estaVacio(resp.cordencompra_pk)) {
            this.cordencompra_pk = resp.cordencompra_compra_pk;
        }

        if (this.estaVacio(this.cretencion_pk) && !this.estaVacio(resp.cretencion_pk)) {
            this.cretencion_pk = resp.cretencion_pk;
        }
    }

    consultarCatalogos(): any {
        this.esconsultainicial = true;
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

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.pk.csucursal', {}, {});
        consultaSucursal.cantidad = 100;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.informacionGeneralComponent.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 500;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.informacionGeneralComponent.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

        const consformapago = super.crearConsulta('TadqTipoPago', 'Y', 't.nombre', null, { 'pk': 'not in(4)' });
        consformapago.cantidad = 50;
        this.addConsultaCatalogos('FORMASPAGO', consformapago, this.orden.lformapago, super.llenaListaCatalogo, 'pk', null, false);

        this.ejecutarConsultaCatalogos();
    }

    public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.informacionGeneralComponent.lagenciastotal = pListaResp;
    }

    fijarListaAgencias(csucursal: any) {
        this.informacionGeneralComponent.lagencias = [];
        for (const i in this.informacionGeneralComponent.lagenciastotal) {
            if (this.informacionGeneralComponent.lagenciastotal.hasOwnProperty(i)) {
                const reg: any = this.informacionGeneralComponent.lagenciastotal[i];
                if (reg !== undefined && reg.value !== null && reg.pk.csucursal === Number(csucursal)) {
                    this.informacionGeneralComponent.lagencias.push({ label: reg.nombre, value: reg.pk.cagencia });
                }
            }
        }
    }

    postQueryCatalogos(resp) {
        if (!this.estaVacio(resp.RETENCIONCONTRIBUYENTE)) {
            this.retencionConsolidado.lretencionescontributentes = resp.RETENCIONCONTRIBUYENTE;
            for (const item of this.retencionConsolidado.lretencionescontributentes) {
                if (item.mdatos.ctipoimpuesto == 4) {
                    item.mdatos.nimpuesto = item.mdatos.porcentaje + "% " + item.mdatos.nimpuesto;
                }
            }
        }

        if (this.esconsultainicial) {
            this.acumularmensajes = true;
            let proveedor = resp.PROVEEDORCOMPRA;
            if (this.estaVacio(proveedor)) {
                this.mostrarMensajeError('NO SE ENCUENTRA PARAMETRIZADO LA INFORMACIÓN DEL COMPRADOR: TIPO DE CONTRIBUYENTE');
            } else {
                this.informacionGeneralComponent.mcampos.ncomprador = proveedor.mdatos.nproveedor;
                this.retencionConsolidado.mcampos.ctipocontribuyentecomprador = proveedor.ctipocontribuyente;
                this.informacionGeneralComponent.mcampos.ntiporegimencomprador = proveedor.mdatos.ntiporegimen;
                this.informacionGeneralComponent.mcampos.ntipocontribuyentecomprador = proveedor.mdatos.ntipocontribuyente;
            }
        }
    }

    consultaRetencionImpuestos(ctipocontribuyente) {
        this.esconsultainicial = false;
        this.encerarConsultaCatalogos();
        const consultaRetencion = super.crearConsulta('TtrbRetImpuestoContrib', 'Y', 't.pk', { ctipocontribuyentevende: ctipocontribuyente }, null);
        consultaRetencion.cantidad = 1000;
        consultaRetencion.addSubquery('TtrbImpuesto', 'ctipoimpuesto', 'ctipoimpuesto', 'i.pk = t.cimpuesto');
        consultaRetencion.addSubqueryPorSentencia('select ti.nombre from TtrbTipoImpuesto ti where ti.pk = (select imp.ctipoimpuesto from TtrbImpuesto imp where imp.pk = t.cimpuesto)', 'ntipoimpuesto');
        consultaRetencion.addSubqueryPorSentencia('select ti.esretencion from TtrbTipoImpuesto ti where ti.pk = (select imp.ctipoimpuesto from TtrbImpuesto imp where imp.pk = t.cimpuesto)', 'esretencion');
        consultaRetencion.addSubqueryPorSentencia('select ti.nombre from TtrbTipoImpuesto ti where ti.pk = (select imp.ctipoimpuestoretiene from TtrbImpuesto imp where imp.pk = t.cimpuesto)', 'ntipoimpuestoretiene');

        consultaRetencion.addSubquery('TtrbImpuesto', 'nombre', 'nimpuesto', 'i.pk = t.cimpuesto');
        consultaRetencion.addSubquery('TtrbImpuesto', 'porcentaje', 'porcentaje', 'i.pk = t.cimpuesto');
        consultaRetencion.addSubquery('TtrbImpuesto', 'valorfijo', 'valorfijo', 'i.pk = t.cimpuesto');
        consultaRetencion.addSubquery('TtrbImpuesto', 'clegal', 'clegal', 'i.pk = t.cimpuesto');
        consultaRetencion.addSubquery('TtrbImpuesto', 'ordenpresentacion', 'ordenpresentacion', 'i.pk = t.cimpuesto');
        consultaRetencion.addSubquery('TtrbImpuesto', 'ctipoimpuestoretiene', 'ctipoimpuestoretiene', 'i.pk = t.cimpuesto');

        this.addConsultaCatalogos('RETENCIONCONTRIBUYENTE', consultaRetencion, null, super.llenaListaCatalogo, 'pk');
        this.ejecutarConsultaCatalogos();
    }
}
