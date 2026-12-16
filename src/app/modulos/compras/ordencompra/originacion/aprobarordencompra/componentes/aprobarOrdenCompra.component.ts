import { Component, OnInit, AfterViewInit, ViewChild, Input, DoCheck } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService } from 'primeng/api';
import { PersonaNaturalOrdenCompraComponent } from '../../ingresoordencompra/submodulos/infgeneral/componentes/_personaNatural.component';
import { PersonaDetalleOrdenCompraComponent } from '../../ingresoordencompra/submodulos/infgeneral/componentes/_personaDetalle.component';
import { OrdenCompraComponent } from '../../ingresoordencompra/submodulos/orden/componentes/_ordenCompra.component';
import { OrdenCompraDetalleComponent } from '../../ingresoordencompra/submodulos/orden/componentes/_ordenCompraDetalle.component';
import { AdquisicionProveedorOrdenCompraComponent } from '../../ingresoordencompra/submodulos/infgeneral/componentes/_adquisicionProveedor.component';
import { InformacionGeneralOrdenCompraComponent } from '../../ingresoordencompra/submodulos/infgeneral/componentes/_informacionGeneral.component';
import { RetencionOrdenCompraComponent } from '../../ingresoordencompra/submodulos/retencion/componentes/_retencion.component';
import { RetencionDetalleOrdenCompraComponent } from '../../ingresoordencompra/submodulos/retencion/componentes/_retencionDetalle.component';
import { RetencionConsolidadoOrdenCompraComponent } from '../../ingresoordencompra/submodulos/retencion/componentes/_retencionConsolidado.component';
import { LovOrdenCompraComponent } from '@cima/modulos/compras/lov/ordencompra/componentes/lov.ordenCompra.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { DataViewModule } from 'primeng/dataview';

@Component({
    selector: 'app-aprobar-ordencompra',
    templateUrl: 'aprobarOrdenCompra.html',
    standalone: true,
    imports: [SharedModule, InformacionGeneralOrdenCompraComponent, PersonaDetalleOrdenCompraComponent, PersonaNaturalOrdenCompraComponent, AdquisicionProveedorOrdenCompraComponent,
        OrdenCompraComponent, OrdenCompraDetalleComponent, RetencionOrdenCompraComponent, RetencionDetalleOrdenCompraComponent, RetencionConsolidadoOrdenCompraComponent, DataViewModule, LovOrdenCompraComponent],
})
export class AprobarOrdenCompraComponent extends BaseComponent implements OnInit, AfterViewInit {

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

    @ViewChild(LovOrdenCompraComponent, { static: true })
    lovorden: LovOrdenCompraComponent;

    public cordencompra_pk = null;

    public esconsultainicial: boolean = false;

    constructor(router: Router, appService: AppService, public route: ActivatedRoute, private confirmationService: ConfirmationService) {
        super(router, appService, 'ABSTRACT', 'APROBARORDENCOMPRA', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros, this.route);
    }

    ngAfterViewInit() {
        this.detalle.habilitaringresodetalle = false;
        this.informacionGeneralComponent.accionesEditar.mostrarEditar = false;
        this.informacionGeneralComponent.editarorg = false;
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
        if (this.estaVacio(this.mcampos.cpersonaproveedor)) {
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
        this.retencionConsolidado.mfiltros.pk_cordencompra = this.mcampos.cordencompra;
        this.retencionDetalle.mfiltros.pk_cordencompra = this.mcampos.cordencompra;

        this.personaDetalleComponent.fijarFiltrosConsulta();
        this.adquisicionProveedorComponent.fijarFiltrosConsulta();
        this.orden.fijarFiltrosConsulta();
        this.detalle.fijarFiltrosConsulta();
        this.detalle.impuestos.fijarFiltrosConsulta();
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
        this.retencionConsolidado.postQuery(resp);
        this.retencionDetalle.postQuery(resp);

        this.detalle.calcularTotalFactura();
    }

    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.cordencompra_pk = this.orden.registro.pk.cordencompra;
        super.grabar();
    }

    aprobar() {
        this.confirmationService.confirm({
            message: 'Está seguro  de aprobar la orden de compra?',
            header: 'Confirmación',
            acceptLabel: 'Sí',
            rejectLabel: 'No',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                this.rqMantenimiento.aprobarordencompra = true;
                this.grabar();
            }
        });
    }

    anular() {
        this.confirmationService.confirm({
            message: 'Está seguro de devolver a: REGISTRO CONTABLE?',
            header: 'Confirmación',
            acceptLabel: 'Sí',
            rejectLabel: 'No',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                this.rqMantenimiento.aprobarordencompra = false;
                this.grabar();
            }
        });
    }


    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    validaGrabar() {
        return this.personaDetalleComponent.validaGrabar() && this.detalle.validaGrabar();
    }

    public postCommit(resp: any) {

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

        const consformapago = super.crearConsulta('TadqTipoPago', 'Y', 't.nombre', null, null);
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

    mostrarLovOrdenCompra(): void {
        this.lovorden.mfiltrosigual.cestadoorden = 'ING';
        this.lovorden.showDialog();
    }

    fijarLovOrdenCompra(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersonaproveedor = reg.registro.cpersonaproveedor;
            this.mcampos.cordencompra = reg.registro.pk.cordencompra;
            this.mcampos.nproveedor = reg.registro.mdatos.nproveedor;
            this.consultar();
        }
    }
}
