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
import { SharedModule } from '@cima/util/shared/shared.module';
import { DataViewModule } from 'primeng/dataview';
import { PersonaNaturalComponent } from '../submodulos/infgeneral/componentes/_personaNatural.component';

@Component({
    selector: 'app-ingreso-compra-reembolso-xml',
    templateUrl: '_ingresoCompraReembolsoXml.html',
    standalone: true,
    imports: [SharedModule, InformacionGeneralComponent, PersonaDetalleComponent, PersonaNaturalComponent, AdquisicionProveedorComponent, ComprobanteCompraComponent, ComprobanteCompraDetalleComponent, DataViewModule],
})
export class IngresoCompraReembolsoXmlComponent extends BaseComponent implements OnInit, AfterViewInit {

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

    public cfactura_compra_pk = null;

    public ccomprobante = null;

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
        if (this.estaVacio(this.mcampos.cfacturacompra)) {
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

        const conComprobante = this.comprobante.crearDtoConsulta();
        this.addConsultaPorAlias(this.comprobante.alias, conComprobante);

        const conDetalle = this.detalle.crearDtoConsulta();
        this.addConsultaPorAlias(this.detalle.alias, conDetalle);

        const conDetalleImpuesto = this.detalle.impuestos.crearDtoConsulta();
        this.addConsultaPorAlias(this.detalle.impuestos.alias, conDetalleImpuesto);

        const conDetalleImpCons = this.detalle.impuestoConsolidado.crearDtoConsulta();
        this.addConsultaPorAlias(this.detalle.impuestoConsolidado.alias, conDetalleImpCons);

    }

    private fijarFiltrosConsulta() {
        this.personaDetalleComponent.mfiltros.pk_cpersona = this.mcampos.cpersonaproveedor;
        this.adquisicionProveedorComponent.mfiltros.pk_cpersona = this.mcampos.cpersonaproveedor;

        this.comprobante.mfiltros.pk_cfacturacompra = this.mcampos.cfacturacompra;
        this.detalle.mfiltros.pk_cfacturacompra = this.mcampos.cfacturacompra;
        this.detalle.impuestos.mfiltros.pk_cfacturacompra = this.mcampos.cfacturacompra;
        this.detalle.impuestoConsolidado.mfiltros.pk_cfacturacompra = this.mcampos.cfacturacompra;

        this.personaDetalleComponent.fijarFiltrosConsulta();
        this.adquisicionProveedorComponent.fijarFiltrosConsulta();

        this.comprobante.fijarFiltrosConsulta();
        this.detalle.fijarFiltrosConsulta();
        this.detalle.impuestos.fijarFiltrosConsulta();
        this.detalle.impuestoConsolidado.fijarFiltrosConsulta();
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

        this.detalle.calcularTotalFactura(true);

        this.cfactura_compra_pk = this.comprobante.registro.pk.cfacturacompra;
    }

    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento

        this.rqMantenimiento.cfactura_compra_pk = this.cfactura_compra_pk;

        super.addMantenimientoPorAlias(this.comprobante.alias, this.comprobante.getMantenimiento(1));
        super.addMantenimientoPorAlias(this.detalle.alias, this.detalle.getMantenimiento(2));
        super.addMantenimientoPorAlias(this.detalle.impuestos.alias, this.detalle.impuestos.getMantenimiento(3));
        super.addMantenimientoPorAlias(this.detalle.impuestoConsolidado.alias, this.detalle.impuestoConsolidado.getMantenimiento(4));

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

        if (this.estaVacio(this.cfactura_compra_pk) && !this.estaVacio(resp.cfactura_compra_pk)) {
            this.cfactura_compra_pk = resp.cfactura_compra_pk;
        }
    }

    consultarCatalogos(): any {
        this.esconsultainicial = true;
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.pk.csucursal', {}, {});
        consultaSucursal.cantidad = 100;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.informacionGeneralComponent.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 500;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.informacionGeneralComponent.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

        const consultaVentanilla = super.crearConsulta("TgenVentanillaExtension", "Y", "t.pk.cventanillaextension", {}, {});
        consultaVentanilla.cantidad = 500;
        this.addConsultaCatalogos("VENTANILLA", consultaVentanilla, this.informacionGeneralComponent.lventanillastotal, this.llenarVetanillasTodas, null, this.componentehijo);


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
    }
}
