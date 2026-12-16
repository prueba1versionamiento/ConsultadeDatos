import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovComprobanteCompraInventarioComponent } from '@cima/modulos/inventarios/lov/comprobantes/componentes/lov.comprobanteCompra.component';
import { FacturaCompraDetalleComponent } from '../submodulos/_facturaCompraDetalle.component';
import { SelectItem } from 'primeng/api';
import { FacturaCompraComponent } from '../submodulos/_facturaCompra.component';
import { LovComprobanteDetalleCompraComponent } from '@cima/modulos/inventarios/lov/comprobantedetalle/componentes/lov.comprobanteDetalleCompra.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { DataViewModule } from 'primeng/dataview';

@Component({
    selector: 'app-factura-gastos-diferidos',
    templateUrl: 'facturagastosdiferidos.html',
    standalone: true,
    imports: [SharedModule, LovComprobanteCompraInventarioComponent, DataViewModule, LovComprobanteDetalleCompraComponent, FacturaCompraComponent, FacturaCompraDetalleComponent],
})
export class FacturaGastosDiferidosComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(FacturaCompraComponent, { static: true })
    facturaCompraComponent: FacturaCompraComponent;

    @ViewChild(FacturaCompraDetalleComponent, { static: true })
    facturaCompraDetalleComponent: FacturaCompraDetalleComponent;

    @ViewChild(LovComprobanteCompraInventarioComponent, { static: true })
    lovComprobantes: LovComprobanteCompraInventarioComponent;

    @ViewChild(LovComprobanteDetalleCompraComponent, { static: true })
    lovComprobanteDetalle: LovComprobanteDetalleCompraComponent;

    public lbodega: SelectItem[] = [{ label: '...', value: null }];

    public lmonedas: SelectItem[] = [{ label: '...', value: null }];

    habilitar: boolean = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'RECEPCIONPRODUCTO', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
        this.consultarCatalogos();
    }

    crearNuevo() {
        super.crearNuevo();
    }

    actualizar() {
        super.actualizar();
    }

    eliminar() {
    }

    cancelar() {
        super.cancelar();
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.rqConsulta.CODIGOCONSULTA = 'LOVFACTURADETALLEIVA';

        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();
        // Consulta datos.
        const conComprobante = this.facturaCompraComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.facturaCompraComponent.alias, conComprobante);

        const conComprobanteDetalle = this.facturaCompraDetalleComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.facturaCompraDetalleComponent.alias, conComprobanteDetalle);

    }

    private fijarFiltrosConsulta() {
        this.facturaCompraComponent.mfiltrosigual.pk_cfacturacompra = this.mcampos.ccomprobante;
        this.facturaCompraDetalleComponent.mfiltrosigual.pk_cfacturacompra = this.mcampos.ccomprobante;
        this.facturaCompraDetalleComponent.mfiltrosigual.pk_cdetalle = this.mcampos.cdetalle;
        this.facturaCompraDetalleComponent.mfiltrosesp.coperacion = ` in (select i.pk from TinvOperacion i where i.esgastosdiferidos = 1 )`;

        this.facturaCompraComponent.fijarFiltrosConsulta();
        this.facturaCompraDetalleComponent.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return this.facturaCompraComponent.validaFiltrosConsulta() && this.facturaCompraDetalleComponent.validaFiltrosConsulta();
    }

    /** Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.facturaCompraComponent.postQuery(resp);
        this.facturaCompraDetalleComponent.postQuery(resp);

        this.habilitar = resp.cod === 'OK';
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.limpiarMensajes();
        this.lmantenimiento = []; // Encerar Mantenimiento

        const reg = this.facturaCompraDetalleComponent.lregistros.filter(o => o.recibidoengastosdiferidos);

        if (reg.length === 0) {
            return this.mostrarMensajeError("SELECCIONE LA OPCIÓN RECIBIDO DEL DETALLE DE LA FACTURA PARA RECIBIRLO");
        }

        this.rqMantenimiento.cpersonaproveedor = this.mcampos.cpersonaproveedor;
        this.rqMantenimiento.cfacturacompra = this.facturaCompraComponent.registro.pk.cfacturacompra;

        this.facturaCompraDetalleComponent?.operacion?.lregistros.forEach(reg => {
            if (!this.estaVacio(reg.mdatos.finiciodepreciacion)) {
                reg.mdatos.finicio = this.fechaToInteger(reg.mdatos.finiciodepreciacion);
            }
            if (!this.estaVacio(reg.mdatos.ffindepreciacion)) {
                reg.mdatos.ffin = this.fechaToInteger(reg.mdatos.ffindepreciacion);
            }
        });

        super.addMantenimientoPorAlias(this.facturaCompraComponent.alias, this.facturaCompraComponent.getMantenimiento(1));
        super.addMantenimientoPorAlias(this.facturaCompraDetalleComponent.alias, this.facturaCompraDetalleComponent.getMantenimiento(2));
        super.addMantenimientoPorAlias(this.facturaCompraDetalleComponent.operacion.alias, this.facturaCompraDetalleComponent.operacion.getMantenimiento(3));

        if (!this.facturaCompraDetalleComponent?.operacion?.lregistros || this.facturaCompraDetalleComponent?.operacion?.lregistros.length === 0) {
            return this.mostrarMensajeError("INGRESE LA INFORMACIÓN DE GASTOS DIFERIDOS DEL PRODUCTO A RECIBIR");
        }

        const gastos = this.facturaCompraDetalleComponent?.operacion?.lregistros;
        const facturadetalle = this.facturaCompraDetalleComponent?.lregistros;

        const valorgastos = gastos.reduce((acc, item) => acc + item.valorcompra, 0)?.toFixed(2);
        const valordetalle = facturadetalle.reduce((acc, item) => acc + item.mdatos.valordetfac, 0)?.toFixed(2);

        console.log('valorDetalle', valorgastos, valordetalle);

        if (valorgastos !== valordetalle) {
            return this.mostrarMensajeError("EL VALOR TOTAL DE LOS GASTOS DIFERIDOS NO COINCIDE CON EL VALOR DE LA FACTURA");
        }

        //Se aplica validacion de minino un anio de depreciacion
        if (this.registro.cfrecuenciadeprec === 4) {
            const gastosInvalidos = gastos.filter(registro => registro.mesesvidautil < 1);
            const gastosVidaMaxima = gastos.filter(registro => registro.mesesvidautil > 60); // 5 anios

            if (gastosInvalidos.length > 0) {
                return this.mostrarMensajeError("EL PRDUCTO  " + gastosInvalidos[0].mdatos.ntipoactivo +
                    " NO CUMPLE CON EL TIEMPO MÍNIMO DE DEPRECIACIÓN DE 1 MES");
            }

            if (gastosVidaMaxima.length > 0) {
                return this.mostrarMensajeError("EL PRDUCTO  " + gastosInvalidos[0].mdatos.ntipoactivo +
                    " NO CUMPLE CON EL TIEMPO MÁXIMO DE DEPRECIACIÓN DE 60 MESES");
            }
        }

        super.grabar();
    }

    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    validaGrabar() {
        return this.facturaCompraComponent.validaGrabar() && this.facturaCompraDetalleComponent.validaGrabar();
    }

    public postCommit(resp: any) {
        this.facturaCompraComponent.postCommit(resp, this.getDtoMantenimiento(this.facturaCompraComponent.alias));
        this.facturaCompraDetalleComponent.postCommit(resp, this.getDtoMantenimiento(this.facturaCompraDetalleComponent.alias));
        this.facturaCompraDetalleComponent.operacion.postCommit(resp, this.getDtoMantenimiento(this.facturaCompraDetalleComponent.operacion.alias));
        this.facturaCompraDetalleComponent.grabo = this.grabo;
        this.facturaCompraDetalleComponent.operacion.grabo = this.grabo;
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consultaBodega = super.crearConsulta('TinvBodega', 'Y', 't.nombre', {}, {});
        consultaBodega.cantidad = 100;
        this.addConsultaCatalogos('BODEGA', consultaBodega, this.lbodega, super.llenaListaCatalogo, 'pk', this.componentehijo, true);

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.pk.csucursal', {}, {});
        consultaSucursal.cantidad = 100;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.facturaCompraComponent.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 500;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.facturaCompraComponent.lagencias, this.llenarAgenciasTodas, null, this.componentehijo);

        const consultaMoneda = super.crearConsulta("TgenMoneda", "Y", "t.nombre", {}, {});
        this.addConsultaCatalogos("MONEDAS", consultaMoneda, this.lmonedas, this.llenaListaCatalogo, "pk", this.componentehijo);

        const consformapago = super.crearConsulta('TadqTipoPago', 'Y', 't.nombre', null, null);
        consformapago.cantidad = 50;
        this.addConsultaCatalogos('FORMASPAGO', consformapago, this.facturaCompraComponent.lformapago, super.llenaListaCatalogo, 'pk', null, false);

        const consultaProf = super.crearConsulta("TgenCatalogoDetalle", "Y", "t.nombre", null, null, { pk_ccatalogo: 9373, activo: true });
        consultaProf.cantidad = 20;
        this.addConsultaCatalogos("METODODEPREC", consultaProf, this.facturaCompraDetalleComponent.operacion.lmetodosdepreciacion, super.llenaListaCatalogo, "pk.cdetalle");

        const consultaFrec = super.crearConsulta('TgenFrecuencia', 'Y', 't.nombre', {}, { pk: ' in (0, 4) ' },);
        consultaFrec.cantidad = 100;
        this.addConsultaCatalogos('FRECUENCIA', consultaFrec, this.facturaCompraDetalleComponent.operacion.lfrecuenciaAux, super.llenaListaCatalogo, 'pk');

        const consultaArea = super.crearConsulta("TgenArea", "Y", "t.nombre", {}, {}, { activo: true });
        consultaArea.cantidad = 1000;
        this.addConsultaCatalogos("AREA", consultaArea, this.facturaCompraDetalleComponent.operacion.lareas, super.llenaListaCatalogo, "pk.carea");

        const consultaVentanilla = super.crearConsulta("TgenVentanillaExtension", "Y", "t.pk.cventanillaextension", {}, {});
        consultaVentanilla.cantidad = 500;
        this.addConsultaCatalogos("VENTANILLA", consultaVentanilla, this.facturaCompraDetalleComponent.operacion.lventanillastotal, this.llenarVetanillasTodas, null, this.componentehijo);

        const consultaSustento = super.crearConsulta('TtrbSustentoTributario', 'Y', 't.pk', null, null);
        consultaSustento.cantidad = 50;
        this.addConsultaCatalogos('TIPOSUSTENTOTRIBUTARIO', consultaSustento, this.facturaCompraComponent.ltiposustento, super.llenaListaCatalogo, 'pk');

        this.ejecutarConsultaCatalogos();
    }

    public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.facturaCompraComponent.lagenciastotal = pListaResp;
        componente.facturaCompraDetalleComponent.operacion.lagenciastotal = pListaResp;
    }

    public llenarVetanillasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.facturaCompraDetalleComponent.operacion.lventanillastotal = pListaResp;
    }

    mostrarLovComprobante(): void {
        this.lovComprobantes.mfiltrosesp.cestatus = "in ('CON', 'PAG') ";
        this.lovComprobantes.mfiltrosigual.cmodulo = 17;
        this.lovComprobantes.mfiltrosigual.esgastosdiferidos = true;
        this.lovComprobantes.mfiltrosigual.recibiotodoengastosdiferidos = false;
        this.lovComprobantes.mfiltrosesp.ctipocomprobante = 'in (1, 3)';
        this.lovComprobantes.showDialog();
    }

    fijarLovComprobante(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersonaproveedor = reg.registro.cpersonaproveedor;
            this.mcampos.ccomprobante = reg.registro.pk.cfacturacompra;
            this.mcampos.numcomprobante = reg.registro.numcomprobante;
            this.mcampos.nproveedor = reg.registro.mdatos.nproveedor;
            this.mcampos.ntipocomprobante = reg.registro.mdatos.ntipocomprobante;
            this.mostrarLovDetalleComprobante(reg);
        }
    }

    mostrarLovDetalleComprobante(reg: any): void {
        //Varibles para el lov de comprobante detalle
        this.lovComprobanteDetalle.mfiltrosigual.pk_ccompania = reg.registro.pk.ccompania;
        this.lovComprobanteDetalle.mfiltrosigual.pk_cfacturacompra = reg.registro.pk.cfacturacompra;
        this.lovComprobanteDetalle.mfiltrosigual.recibidoengastosdiferidos = false;
        this.lovComprobanteDetalle.mfiltrosesp.coperacion = ` in (select i.pk from TinvOperacion i where i.esgastosdiferidos = 1 )`;
        this.lovComprobanteDetalle.showDialog();
        this.lovComprobanteDetalle.consultar();
    }

    fijarLovComprobanteDetalle(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cdetalle = reg.registro.pk.cdetalle;
            this.consultar();
        }
    }

    postQueryCatalogos(resp) {
        if (resp?.SUCURSAL) {
            this.facturaCompraDetalleComponent.operacion.lsucursales = [...this.facturaCompraComponent.lsucursales];
        }
        if (resp?.MONEDAS) {
            this.facturaCompraDetalleComponent.operacion.lmonedas = [...this.lmonedas];
        }
    }

}
