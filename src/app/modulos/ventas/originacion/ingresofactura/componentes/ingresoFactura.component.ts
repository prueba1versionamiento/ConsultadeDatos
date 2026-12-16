import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService } from 'primeng/api';
import { PersonaDetalleComponent } from '../submodulos/infgeneral/componentes/_personaDetalle.component';
import { ComprobanteComponent } from '../submodulos/comprobante/componentes/_comprobante.component';
import { ComprobanteDetalleComponent } from '../submodulos/comprobante/componentes/_comprobanteDetalle.component';
import { PersonaClienteComponent } from '../submodulos/infgeneral/componentes/_personaCliente.component';
import { InformacionGeneralComponent } from '../submodulos/infgeneral/componentes/_informacionGeneral.component';
import { RetencionComponent } from '../submodulos/retencion/componentes/_retencion.component';
import { RetencionDetalleComponent } from '../submodulos/retencion/componentes/_retencionDetalle.component';
import { RetencionConsolidadoComponent } from '../submodulos/retencion/componentes/_retencionConsolidado.component';
import { FormaPagoComponent } from '../submodulos/formapago/componentes/_formaPago.component';
import { MovContaVentaComponent } from '../submodulos/movimientosContables/componentes/movimientosContablesVenta.component';
import { CompElectronicoComponent } from '../submodulos/compelectronico/componentes/_compElectronico.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { PersonaNaturalComponent } from '../submodulos/infgeneral/componentes/_personaNatural.component';
import { DataViewModule } from 'primeng/dataview';

@Component({
    selector: 'app-ingreso-factura',
    templateUrl: 'ingresoFactura.html',
    standalone: true,
    imports: [SharedModule, PersonaDetalleComponent, PersonaNaturalComponent, InformacionGeneralComponent, PersonaClienteComponent, ComprobanteComponent,
        ComprobanteDetalleComponent, RetencionComponent, RetencionConsolidadoComponent, RetencionDetalleComponent, FormaPagoComponent,
        MovContaVentaComponent, CompElectronicoComponent, DataViewModule],
})
export class IngresoFacturaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @Input()
    principal: any;

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(PersonaDetalleComponent, { static: true })
    personaDetalle: PersonaDetalleComponent;

    @ViewChild(InformacionGeneralComponent, { static: true })
    infGeneral: InformacionGeneralComponent;

    @ViewChild(PersonaClienteComponent, { static: true })
    personaCliente: PersonaClienteComponent;

    @ViewChild(ComprobanteComponent, { static: true })
    comprobante: ComprobanteComponent;

    @ViewChild(ComprobanteDetalleComponent, { static: true })
    detalle: ComprobanteDetalleComponent;

    @ViewChild(RetencionComponent, { static: true })
    retencion: RetencionComponent;

    @ViewChild(RetencionConsolidadoComponent, { static: true })
    retencionConsolidado: RetencionConsolidadoComponent;

    @ViewChild(RetencionDetalleComponent, { static: true })
    retencionDetalle: RetencionDetalleComponent;

    @ViewChild(FormaPagoComponent, { static: true })
    formapago: FormaPagoComponent;

    @ViewChild(MovContaVentaComponent, { static: true })
    movContab: MovContaVentaComponent;

    @ViewChild(CompElectronicoComponent, { static: true })
    compelectronicos: CompElectronicoComponent;

    public cfactura_venta_pk = null;

    public cretencion_pk = null;

    public esconsultainicial: boolean = false;

    public esCrear: boolean = true;

    public tipoCompFactura = null;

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
        if (this.estaVacio(this.mcampos.cfactura)) {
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

        const conPersonaDetalle = this.personaDetalle.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaDetalle.alias, conPersonaDetalle);

        const conAdquisicionProveedor = this.personaCliente.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaCliente.alias, conAdquisicionProveedor);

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

        const consFormaPago = this.formapago.crearDtoConsulta();
        this.addConsultaPorAlias(this.formapago.alias, consFormaPago);
    }

    private fijarFiltrosConsulta() {
        this.personaDetalle.mfiltros.pk_cpersona = this.mcampos.cpersonacliente;
        this.personaCliente.mfiltros.pk_cpersona = this.mcampos.cpersonacliente;

        this.comprobante.mfiltros.pk_cfactura = this.mcampos.cfactura;
        this.detalle.mfiltros.pk_cfactura = this.mcampos.cfactura;
        this.detalle.impuestos.mfiltros.pk_cfactura = this.mcampos.cfactura;
        this.detalle.impuestoConsolidado.mfiltros.pk_cfactura = this.mcampos.cfactura;

        this.retencion.mfiltros.pk_cfactura = this.mcampos.cfactura;
        this.retencionConsolidado.mfiltros.pk_cfactura = this.mcampos.cfactura;
        this.retencionDetalle.mfiltros.pk_cfactura = this.mcampos.cfactura;
        this.formapago.mfiltros.pk_cfactura = this.mcampos.cfactura;

        this.movContab.mfiltrosigual.pk_coperacion = this.mcampos.cfactura;
        this.compelectronicos.mcampos.cfactura = this.mcampos.cfactura;
        this.compelectronicos.procesados.mcampos.cfactura = this.mcampos.cfactura;

        this.personaDetalle.fijarFiltrosConsulta();
        this.personaCliente.fijarFiltrosConsulta();

        this.comprobante.fijarFiltrosConsulta();
        this.detalle.fijarFiltrosConsulta();
        this.detalle.impuestos.fijarFiltrosConsulta();
        this.detalle.impuestoConsolidado.fijarFiltrosConsulta();

        this.retencion.fijarFiltrosConsulta();
        this.retencionConsolidado.fijarFiltrosConsulta();
        this.retencionDetalle.fijarFiltrosConsulta();
        this.formapago.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return this.personaDetalle.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
        this.personaDetalle.postQuery(resp);
        this.personaCliente.postQuery(resp);

        this.comprobante.postQuery(resp);
        this.detalle.postQuery(resp);
        this.detalle.impuestos.postQuery(resp);
        this.detalle.impuestoConsolidado.postQuery(resp);

        this.retencion.postQuery(resp);
        this.retencionConsolidado.postQuery(resp);
        this.retencionDetalle.postQuery(resp);
        this.formapago.postQuery(resp);

        this.detalle.calcularTotalFactura(true);

        this.movContab.consultar();
        this.compelectronicos.consultarComprobantesElectronicos();

        this.cfactura_venta_pk = this.comprobante.registro.pk.cfactura;
        this.cretencion_pk = this.retencion.registro.pk.cretencion;
    }

    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento

        this.rqMantenimiento.cfactura_venta_pk = this.cfactura_venta_pk;
        this.rqMantenimiento.cretencion_pk = this.cretencion_pk;

        super.addMantenimientoPorAlias(this.comprobante.alias, this.comprobante.getMantenimiento(1));
        super.addMantenimientoPorAlias(this.detalle.alias, this.detalle.getMantenimiento(2));
        super.addMantenimientoPorAlias(this.detalle.impuestos.alias, this.detalle.impuestos.getMantenimiento(3));
        super.addMantenimientoPorAlias(this.detalle.impuestoConsolidado.alias, this.detalle.impuestoConsolidado.getMantenimiento(4));

        super.addMantenimientoPorAlias(this.retencion.alias, this.retencion.getMantenimiento(5));
        super.addMantenimientoPorAlias(this.retencionConsolidado.alias, this.retencionConsolidado.getMantenimiento(6));
        super.addMantenimientoPorAlias(this.retencionDetalle.alias, this.retencionDetalle.getMantenimiento(7));
        super.addMantenimientoPorAlias(this.formapago.alias, this.formapago.getMantenimiento(7));

        super.grabar();
    }


    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    validaGrabar() {
        return this.personaDetalle.validaGrabar() && this.detalle.validaGrabar();
    }

    public postCommit(resp: any) {
        this.comprobante.postCommit(resp, this.getDtoMantenimiento(this.comprobante.alias));
        this.detalle.postCommit(resp, this.getDtoMantenimiento(this.detalle.alias));
        this.detalle.impuestos.postCommit(resp, this.getDtoMantenimiento(this.detalle.impuestos.alias));
        this.detalle.impuestoConsolidado.postCommit(resp, this.getDtoMantenimiento(this.detalle.impuestoConsolidado.alias));

        this.retencion.postCommit(resp, this.getDtoMantenimiento(this.retencion.alias));
        this.retencionConsolidado.postCommit(resp, this.getDtoMantenimiento(this.retencionConsolidado.alias));
        this.retencionDetalle.postCommit(resp, this.getDtoMantenimiento(this.retencionDetalle.alias));
        this.formapago.postCommit(resp, this.getDtoMantenimiento(this.formapago.alias));

        if (this.estaVacio(this.cfactura_venta_pk) && !this.estaVacio(resp.cfactura_venta_pk)) {
            this.cfactura_venta_pk = resp.cfactura_venta_pk;
        }

        if (this.estaVacio(this.cretencion_pk) && !this.estaVacio(resp.cretencion_pk)) {
            this.cretencion_pk = resp.cretencion_pk;
        }
    }

    consultarCatalogos(esCrear): any {
        this.esCrear = esCrear;
        this.esconsultainicial = true;
        this.encerarConsultaCatalogos();

        const consCompania = super.crearConsulta('TtrbCompania', 'N', 't.pk', { pk: this.appService.dtoServicios.mradicacion.ccompania }, null);
        consCompania.cantidad = 1;
        consCompania.addSubquery('TperPersonaDetalle', 'nombre', 'ncontribuyente', 'i.pk.cpersona=(select c.cpersona from TgenCompania c where c.pk=t.pk)');
        consCompania.addSubquery('TtrbTipoContribuyente', 'nombre', 'ntipocontribuyente', 'i.pk=t.ctipocontribuyente');
        consCompania.addSubqueryPorSentencia('select tr.nombre from TtrbTipoRegimen tr where tr.pk = (select tc.ctiporegimen from TtrbTipoContribuyente tc where tc.pk=t.ctipocontribuyente)', 'ntiporegimen');
        this.addConsultaCatalogos('INFOTRIBCOMPANIA', consCompania, null, super.llenaListaCatalogo, 'pk');

        let mfiltropunto: any = {};
        mfiltropunto.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        mfiltropunto.pk_csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        mfiltropunto.pk_cagencia = this.appService.dtoServicios.mradicacion.cagencia;
        mfiltropunto.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
        const conspuntoemision = super.crearConsulta('TtrbPuntoEmision', 'Y', 't.nombre', null, null, mfiltropunto);
        conspuntoemision.cantidad = 10;
        this.addConsultaCatalogos('PUNTOEMISIONUSUARIO', conspuntoemision, null, super.llenaListaCatalogo, 'pk.csucursal');

        const consformapago = super.crearConsulta('TvenTipoPago', 'Y', 't.nombre', null, null);
        consformapago.addSubquery('TtrbFormaPago', 'nombre', 'nformapago', 'i.pk=t.cformapago');
        consformapago.cantidad = 50;
        this.addConsultaCatalogos('FORMASPAGO', consformapago, null, null);

        const consTipoComprobante = super.crearConsulta('TtrbTipoComprobante', 'Y', '', null, null, { pk: 1 }); // Factura
        consTipoComprobante.cantidad = 1;
        this.addConsultaCatalogos('TIPOCOMPFACTURA', consTipoComprobante, null, null, 'pk.codigo', null, false);

        const consultaInsFin = super.crearConsulta('TcomSpiParticipantes', 'Y', 't.nombre', {}, {}, {});
        consultaInsFin.cantidad = 500;
        this.addConsultaCatalogos('INSFINAN', consultaInsFin, this.formapago.linstfinanciera, super.llenaListaCatalogo, 'pk');

        const consCuentasBancos = super.crearConsulta('TcajBancoCuentas', 'Y', 'pk.numerocuenta', null, null, { activo: 1 });
        consCuentasBancos.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.csucursal=t.csucursal');
        consCuentasBancos.cantidad = 500;
        this.addConsultaCatalogos('CUENTASBANCO', consCuentasBancos, null, null);

        this.ejecutarConsultaCatalogos();
    }

    fijarListaAgencias(csucursal: any) {
        this.infGeneral.lagencias = [];
        for (const i in this.infGeneral.lagenciastotal) {
            if (this.infGeneral.lagenciastotal.hasOwnProperty(i)) {
                const reg: any = this.infGeneral.lagenciastotal[i];
                if (reg !== undefined && reg.value !== null && reg.pk.csucursal === Number(csucursal)) {
                    this.infGeneral.lagencias.push({ label: reg.nombre, value: reg.pk.cagencia });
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
            let infocia = resp.INFOTRIBCOMPANIA;
            if (this.estaVacio(infocia)) {
                this.mostrarMensajeError('PARAMETRICE LA INFORMACIÓN TRIBUTARIA DE LA COMPANIA, TRANSACCIÓN: 18-17');
            } else {
                this.infGeneral.mcampos.nvendedor = infocia.mdatos.ncontribuyente;
                this.retencionConsolidado.mcampos.ctipocontribuyentevendedor = infocia.ctipocontribuyente;
                this.infGeneral.mcampos.ntiporegimenvendedor = infocia.mdatos.ntiporegimen;
                this.infGeneral.mcampos.ntipocontribuyentevendedor = infocia.mdatos.ntipocontribuyente;
            }

            if (this.detalle.habilitaringresodetalle) {
                if (this.estaVacio(resp.PUNTOEMISIONUSUARIO) || resp.PUNTOEMISIONUSUARIO.length <= 0) {
                    this.mostrarMensajeError(`EL USUARIO: ${this.appService.dtoServicios.mradicacion.cusuario} NO TIENE ASIGNADO UN PUNTO DE EMISIÓN EN LA SUCURSAL: ${this.appService.dtoServicios.mradicacion.nsucursal}`);
                } else if (!this.estaVacio(resp.PUNTOEMISIONUSUARIO) && resp.PUNTOEMISIONUSUARIO.length > 1) {
                    this.mostrarMensajeError(`EL USUARIO: ${this.appService.dtoServicios.mradicacion.cusuario} DEBE TENER ASIGNADO UN SOLO PUNTO DE EMISIÓN EN LA SUCURSAL: ${this.appService.dtoServicios.mradicacion.nsucursal}, NUM. PUNTOS ASIGNADOS: [${resp.PUNTOEMISIONUSUARIO.length}]`);
                }
            }
        }

        if (resp.TIPOCOMPFACTURA) {
            this.tipoCompFactura = resp.TIPOCOMPFACTURA[0];
        }

        if (resp.FORMASPAGO) {
            this.formapago.ltipopago = [];
            resp.FORMASPAGO.forEach(item => {
                // let label = item.nombre + ' (' + item.mdatos.nformapago.toLowerCase() + ')';
                // if (['3', '6'].includes(item.cformapago)) {
                //     label = item.nombre;
                // }
                this.formapago.ltipopago.push({ label: item.nombre, value: item.pk });
            });

            console.error('FACTURA FORMAS DE PAGO: ', this.formapago.ltipopago);
        }

        this.formapago.lcuentasbancototal = resp.CUENTASBANCO;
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

    fijarListaAgenciasContabilidad(csucursal: any) {
        this.movContab.paramContab.lagencias = [];
        for (const i in this.infGeneral.lagenciastotal) {
            if (this.infGeneral.lagenciastotal.hasOwnProperty(i)) {
                const reg: any = this.infGeneral.lagenciastotal[i];
                if (reg !== undefined && reg.value !== null && reg.pk.csucursal === Number(csucursal)) {
                    this.movContab.paramContab.lagencias.push({ label: reg.nombre, value: reg.pk.cagencia });
                }
            }
        }
        this.movContab.paramContab.registro.cagencia = this.movContab.paramContab.lagencias[0].value;
    }
}
