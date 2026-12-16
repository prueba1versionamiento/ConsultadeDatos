import { Component, OnInit, AfterViewInit, ViewChild, Input, DoCheck } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService } from 'primeng/api';
import { PersonaDetalleComponent } from '../submodulos/infgeneral/componentes/_personaDetalle.component';
import { ComprobanteCompraComponent } from '../submodulos/comprobante/componentes/_comprobanteCompra.component';
import { ComprobanteCompraDetalleComponent } from '../submodulos/comprobante/componentes/_comprobanteCompraDetalle.component';
import { AdquisicionProveedorComponent } from '../submodulos/infgeneral/componentes/_adquisicionProveedor.component';
import { InformacionGeneralComponent } from '../submodulos/infgeneral/componentes/_informacionGeneral.component';
import { RetencionComponent } from '../../ingresocompra/submodulos/retencion/componentes/_retencion.component';
import { RetencionDetalleComponent } from '../../ingresocompra/submodulos/retencion/componentes/_retencionDetalle.component';
import { RetencionConsolidadoComponent } from '../../ingresocompra/submodulos/retencion/componentes/_retencionConsolidado.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { PersonaNaturalComponent } from '../submodulos/infgeneral/componentes/_personaNatural.component';
import { DataViewModule } from 'primeng/dataview';

@Component({
    selector: 'app-ingreso-compra-xml',
    templateUrl: 'ingresoCompraXml.html',
    standalone: true,
    imports: [SharedModule, InformacionGeneralComponent, PersonaDetalleComponent, PersonaNaturalComponent, AdquisicionProveedorComponent,
        ComprobanteCompraComponent, ComprobanteCompraDetalleComponent, RetencionComponent, RetencionConsolidadoComponent, RetencionDetalleComponent, DataViewModule],
})
export class IngresoCompraXmlComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(PersonaDetalleComponent, { static: true })
    personaDetalleComponent: PersonaDetalleComponent;

    @ViewChild(InformacionGeneralComponent, { static: true })
    informacionGeneralComponent: InformacionGeneralComponent;

    @ViewChild(AdquisicionProveedorComponent, { static: true })
    adquisicionProveedorComponent: AdquisicionProveedorComponent;

    @ViewChild(ComprobanteCompraComponent, { static: true })
    comprobante: ComprobanteCompraComponent;

    @ViewChild(ComprobanteCompraDetalleComponent, { static: true })
    detalle: ComprobanteCompraDetalleComponent;

    @ViewChild(RetencionComponent, { static: true })
    retencion: RetencionComponent;

    @ViewChild(RetencionConsolidadoComponent, { static: true })
    retencionConsolidado: RetencionConsolidadoComponent;

    @ViewChild(RetencionDetalleComponent, { static: true })
    retencionDetalle: RetencionDetalleComponent;

    public cfactura_compra_pk = null;

    public cretencion_pk = null;

    public esconsultainicial: boolean = false;

    public esCrear: boolean = true;

    private csustentoinicial = null;

    constructor(router: Router, appService: AppService, public route: ActivatedRoute, private confirmationService: ConfirmationService) {
        super(router, appService, 'ABSTRACT', 'INGRESOCOMPROBANTE', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros, this.route);
    }

    ngAfterViewInit() {
        // this.consultarCatalogos();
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
        if (this.estaVacio(this.mcampos.cfacturacompra)) {
            this.mostrarMensajeError('FACTURA REQUERIDA');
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

        const conComprobante = this.comprobante.crearDtoConsulta();
        this.addConsultaPorAlias(this.comprobante.alias, conComprobante);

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

        this.comprobante.mfiltros.pk_cfacturacompra = this.mcampos.cfacturacompra;
        this.detalle.mfiltros.pk_cfacturacompra = this.mcampos.cfacturacompra;
        this.detalle.impuestos.mfiltros.pk_cfacturacompra = this.mcampos.cfacturacompra;
        this.detalle.impuestoConsolidado.mfiltros.pk_cfacturacompra = this.mcampos.cfacturacompra;

        this.retencion.mfiltros.pk_cfacturacompra = this.mcampos.cfacturacompra;
        this.retencionConsolidado.mfiltros.pk_cfacturacompra = this.mcampos.cfacturacompra;
        this.retencionDetalle.mfiltros.pk_cfacturacompra = this.mcampos.cfacturacompra;

        this.personaDetalleComponent.fijarFiltrosConsulta();
        this.adquisicionProveedorComponent.fijarFiltrosConsulta();

        this.comprobante.fijarFiltrosConsulta();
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

        this.comprobante.postQuery(resp);
        this.detalle.postQuery(resp);
        this.detalle.impuestos.postQuery(resp);
        this.detalle.impuestoConsolidado.postQuery(resp);

        this.retencion.postQuery(resp);
        this.retencionConsolidado.postQuery(resp);
        this.retencionDetalle.postQuery(resp);

        this.detalle.calcularTotalFactura({ esCargaEdicionFactura: true });

        this.cfactura_compra_pk = this.comprobante.registro.pk.cfacturacompra;
        this.cretencion_pk = this.retencion.registro.pk.cretencion;
    }

    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento

        this.rqMantenimiento.cfactura_compra_pk = this.cfactura_compra_pk;
        this.rqMantenimiento.cretencion_pk = this.cretencion_pk;
        this.rqMantenimiento.diferenciagastosdiferidos = this.detalle.diferenciagastosdiferidos;

        super.addMantenimientoPorAlias(this.comprobante.alias, this.comprobante.getMantenimiento(1));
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
        this.comprobante.postCommit(resp, this.getDtoMantenimiento(this.comprobante.alias));
        this.detalle.postCommit(resp, this.getDtoMantenimiento(this.detalle.alias));
        this.detalle.impuestos.postCommit(resp, this.getDtoMantenimiento(this.detalle.impuestos.alias));
        this.detalle.impuestoConsolidado.postCommit(resp, this.getDtoMantenimiento(this.detalle.impuestoConsolidado.alias));

        this.retencion.postCommit(resp, this.getDtoMantenimiento(this.retencion.alias));
        this.retencionConsolidado.postCommit(resp, this.getDtoMantenimiento(this.retencionConsolidado.alias));
        this.retencionDetalle.postCommit(resp, this.getDtoMantenimiento(this.retencionDetalle.alias));

        if (this.estaVacio(this.cfactura_compra_pk) && !this.estaVacio(resp.cfactura_compra_pk)) {
            this.cfactura_compra_pk = resp.cfactura_compra_pk;
        }

        if (this.estaVacio(this.cretencion_pk) && !this.estaVacio(resp.cretencion_pk)) {
            this.cretencion_pk = resp.cretencion_pk;
        }
    }

    consultarCatalogos(esCrear): any {
        this.esCrear = esCrear;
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

        let mfiltropunto: any = {};
        mfiltropunto.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        mfiltropunto.pk_csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        mfiltropunto.pk_cagencia = this.appService.dtoServicios.mradicacion.cagencia;
        mfiltropunto.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
        const conspuntoemision = super.crearConsulta('TtrbPuntoEmision', 'Y', 't.nombre', null, null, mfiltropunto);
        conspuntoemision.cantidad = 10;
        this.addConsultaCatalogos('PUNTOEMISIONUSUARIO', conspuntoemision, null, super.llenaListaCatalogo, 'pk.csucursal');

        const consformapago = super.crearConsulta('TadqTipoPago', 'Y', 't.nombre', null, null);
        consformapago.cantidad = 50;
        this.addConsultaCatalogos('FORMASPAGO', consformapago, this.comprobante.lformapago, super.llenaListaCatalogo, 'pk', null, false);

        const consparam = super.crearConsulta('TtrbParametros', 'Y', 't.nombre', null, null, { pk_codigo: 'VERSION_RETENCION' });
        consparam.cantidad = 50;
        this.addConsultaCatalogos('PARAMETROS', consparam, null, super.llenaListaCatalogo, 'pk.codigo', null, false);

        const consultaVentanilla = super.crearConsulta("TgenVentanillaExtension", "Y", "t.pk.cventanillaextension", {}, {});
        consultaVentanilla.cantidad = 500;
        this.addConsultaCatalogos("VENTANILLA", consultaVentanilla, this.informacionGeneralComponent.lventanillastotal, this.llenarVetanillasTodas, null, this.componentehijo);

        this.ejecutarConsultaCatalogos();
    }

    filtroTipoComprobante(csustento, ctipocomprobante): any {
        this.csustentoinicial = csustento;
        this.esconsultainicial = false;
        this.encerarConsultaCatalogos();
        let filtroesp: any = { "pk": 'in(select s.pk.csustento from TtrbTipoComprobanteSustento s where s.pk.ctipocomprobante = ' + ctipocomprobante + ')' }
        const consultaSustento = super.crearConsulta('TtrbSustentoTributario', 'Y', 't.pk', null, filtroesp);
        consultaSustento.cantidad = 50;
        this.addConsultaCatalogos('TIPOSUSTENTOTRIBUTARIO', consultaSustento, this.informacionGeneralComponent.ltiposustento, super.llenaListaCatalogo, 'pk');

        this.ejecutarConsultaCatalogos();
    }

    public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.informacionGeneralComponent.lagenciastotal = pListaResp;
    }

    public llenarVetanillasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.informacionGeneralComponent.lventanillastotal = pListaResp;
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

        if (!this.estaVacio(this.comprobante.registro.csucursal) && !this.estaVacio(this.comprobante.registro.cagencia)) {
            this.fijasVentanillas(this.comprobante.registro.csucursal, this.comprobante.registro.cagencia);
        }
    }

    fijasVentanillas(csucursal: any, cagencia: any) {
        const ccompania = this.appService.dtoServicios.mradicacion.ccompania;

        this.informacionGeneralComponent.lventanillas = [
            ...this.informacionGeneralComponent.lventanillastotal
                .filter((reg: any) => reg?.pk?.csucursal === csucursal && reg?.pk?.cagencia === cagencia && reg?.pk?.ccompania === ccompania) // Filtrar por sucursal
                .map((reg: any) => ({ label: reg.nombre, value: reg.pk.cventanillaextension })) // Transformar al formato deseado
        ];

    }

    postQueryCatalogos(resp) {
        if (!this.estaVacio(resp.TIPOSUSTENTOTRIBUTARIO)) {
            // const lregistrosaux = [...this.informacionGeneralComponent.ltiposustento];
            // this.informacionGeneralComponent.ltiposustento = lregistrosaux;
            this.comprobante.registro.csustento = this.csustentoinicial;
        }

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

            if (this.detalle.habilitaringresodetalle) {
                if (this.estaVacio(resp.PUNTOEMISIONUSUARIO) || resp.PUNTOEMISIONUSUARIO.length <= 0) {
                    this.mostrarMensajeError(`EL USUARIO: ${this.appService.dtoServicios.mradicacion.cusuario} NO TIENE ASIGNADO UN PUNTO DE EMISIÓN EN LA SUCURSAL: ${this.appService.dtoServicios.mradicacion.nsucursal}`);
                } else if (!this.estaVacio(resp.PUNTOEMISIONUSUARIO) && resp.PUNTOEMISIONUSUARIO.length > 1) {
                    this.mostrarMensajeError(`EL USUARIO: ${this.appService.dtoServicios.mradicacion.cusuario} DEBE TENER ASIGNADO UN SOLO PUNTO DE EMISIÓN EN LA SUCURSAL: ${this.appService.dtoServicios.mradicacion.nsucursal}, NUM. PUNTOS ASIGNADOS: [${resp.PUNTOEMISIONUSUARIO.length}]`);
                }
            }
        }

        if (resp.PARAMETROS) {
            if (this.esCrear) {
                this.retencion.versionRetencion = resp.PARAMETROS[0].texto;
                // this.retencion.crearNuevo();
                this.retencion.selectRegistro(this.retencion.registro);
                this.retencion.registro.version = this.retencion.versionRetencion;
                this.retencion.actualizar();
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
