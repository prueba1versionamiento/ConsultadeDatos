import { FileUpload } from 'primeng/fileupload';
import { ConfirmationService } from 'primeng/api';
import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { CimaUtil } from '@cima/libreria/util/componentes/cima-util.component';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovProductosComponent } from '@cima/modulos/inventario/lov/productos/componentes/lov.productos.component';
import { LovImpuestosComponent } from '@cima/modulos/tributario/lov/impuestos/componentes/lov.impuestos.component';
import { LovProductoacfComponent } from '@cima/modulos/activosfijos/lov/productoacf/componentes/lov.productoacf.component';
import { ImpuestoDetalleComponent } from '@cima/modulos/compras/originacion/ingresocompra/submodulos/impuestos/componentes/_impuestoDetalle.component';
import { ImpuestoConsolidadoComponent } from '@cima/modulos/compras/originacion/ingresocompra/submodulos/impuestos/componentes/_impuestoConsolidado.component';
import { LovComprobanteCompraComponent } from '@cima/modulos/compras/lov/comprobantes/componentes/lov.comprobanteCompra.component';
import { environment } from 'src/environments/environment';
import { LovProductoInvGadComponent } from '@cima/modulos/gastosdiferidos/lov/productoinvgad/componentes/lov.productoinvgad.component';
import { FileUploadModule } from 'primeng/fileupload';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ListamultipleComponent } from '@cima/util/componentes/listamultiple/componentes/listamultiple.component';
import { DataViewModule } from 'primeng/dataview';
@Component({
    selector: 'app-comprobante-detalle',
    templateUrl: '_comprobanteCompraDetalle.html',
    standalone: true,
    imports: [SharedModule, ListamultipleComponent,
        LovProductosComponent, LovImpuestosComponent, DataViewModule, FileUploadModule, LovProductoacfComponent, ImpuestoDetalleComponent, ImpuestoConsolidadoComponent, LovComprobanteCompraComponent, LovProductoInvGadComponent]
})
export class ComprobanteCompraDetalleComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('lovProductos', { static: true })
    public lovproductos: LovProductosComponent;

    @ViewChild(ImpuestoDetalleComponent, { static: true })
    public impuestos: ImpuestoDetalleComponent;

    @ViewChild(LovImpuestosComponent, { static: true })
    private lovImpuesto: LovImpuestosComponent;

    @ViewChild(ImpuestoConsolidadoComponent, { static: true })
    impuestoConsolidado: ImpuestoConsolidadoComponent;

    @ViewChild(LovProductoacfComponent, { static: false })
    public lovproductoctivo: LovProductoacfComponent;

    @ViewChild(LovComprobanteCompraComponent, { static: true })
    lovfacturareembolso: LovComprobanteCompraComponent;

    @ViewChild('lovProductoInvGad', { static: true })
    public lovProductoInvGad: LovProductoInvGadComponent;

    @Input()
    ingresocompra: any;

    ltotalimpuestos: any = [];

    cantidadminima = 1;

    mimpuestosubtotaliva: any = {};

    mimpuestodescuento: any = {};

    mimpuestopropina: any = {};

    mimpuestototal: any = {};

    impuestoivavigente: any = {};

    ctipoimpuestoretencionrenta;

    ctipoimpuestoretencioniva;

    public habilitaringresodetalle = true;

    diferenciagastosdiferidos: any = null;

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'TadqFacturaDetalle', 'COMPROBANTEDETALLECOMPRA', false, true)
        this.componentehijo = this;
    }

    ngOnInit(): void {
        super.init();

        this.impuestoivavigente = { nombre: 'IVA 12%', porcentaje: 12, cimpuesto: 2, ctipoimpuesto: 1 }; // TODO obtener desde base de datos
        this.ctipoimpuestoretencionrenta = 4; // TODO obtener desde base de datos
        this.ctipoimpuestoretencioniva = 5; // TODO obtener desde base de datos
    }

    ngAfterViewInit(): void {
        // propina
        this.mimpuestopropina = {};
        this.mimpuestopropina.ctipoimpuesto = null;
        this.mimpuestopropina.cimpuesto = null;
        this.mimpuestopropina.ordenpresentacion = 13;
        this.mimpuestopropina.nombre = 'Propina';
        this.mimpuestopropina.valorpresentacion = 0;
        this.mimpuestopropina.valorpresentacionfact = 0;
        this.mimpuestopropina.editable = true;
    }

    crearNuevo() {
        super.crearNuevo();
        if (!this.estaVacio(this.ingresocompra.comprobante.registro.pk.cfacturacompra)) {
            this.registro.pk.cfacturacompra = this.ingresocompra.comprobante.registro.pk.cfacturacompra;
            this.registro.pk.ccompania = this.ingresocompra.comprobante.registro.pk.ccompania;
        }
    }

    actualizar() {
        super.actualizar();
    }

    eliminar() {
        let limpuestostmp = [...this.impuestos.lregistros];
        for (const item of limpuestostmp) {
            if (item.pk.cdetalle === this.registro.pk.cdetalle) {
                this.impuestos.selectRegistro(item);
                this.impuestos.eliminar();
            }
        }

        super.eliminar();

        this.calcularTotalFactura();
    }

    editarImpuesto(data: any) {
        this.impuestos.selectRegistro(data.registro);
    }

    eliminarImpuesto(data: any) {
        this.impuestos.selectRegistro(data.registro);
        this.impuestos.eliminar();

        this.calcularTotalFactura();
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    consultar() {
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cfacturacompra', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TgenProducto', 'nombre', 'ncategoria', 'i.pk.cmodulo = t.cmodulo and i.pk.cproducto = t.cproducto');
        consulta.addSubquery('TinvOperacion', 'nombre', 'nombre', 'i.pk = t.coperacion');
        consulta.addSubquery('TinvOperacion', 'esinventario', 'esinventarioproducto', 'i.pk = t.coperacion');
        consulta.addSubquery('TinvOperacion', 'esgastosdiferidos', 'esgastosdiferidos', 'i.pk = t.coperacion');
        consulta.addSubquery('TgenModulo', 'nombre', 'nmodulo', 'i.pk = t.cmodulo');
        consulta.addSubquery('TadqFactura', 'descripcion', 'ndescripcionliquidacion', 'i.pk.ccompania = t.pk.ccompania and i.pk.cfacturacompra = t.cfacturareembolso');
        consulta.cantidad = 500;

        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    grabar(): void {
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    validaGrabar() {
        for (const item of this.lregistros) {
            if (this.estaVacio(item.preciounitario) || item.preciounitario <= 0) {
                this.mostrarMensajeError(`PRECIO UNITARIO REQUERIDO: ${item.mdatos.nombre}`);
                return false;
            }
        }
        return true;
    }

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }

    mostrarLovImpuesto(itemdetalle): void {
        this.selectRegistro(itemdetalle);

        this.lovImpuesto.showDialog();
        if (!this.lovImpuesto.consulto) {
            this.lovImpuesto.consultar();
        }
    }

    fijarLovImpuestoSelec(reg: any): void {
        if (reg.registro !== undefined) {
            let existeimpuesto = false;
            if (this.existeTipoImpuestoItemDetalle(this.registro, reg.registro.ctipoimpuesto)) {
                existeimpuesto = true;
                this.mostrarMensajeError(`YA EXISTE UN IMPUESTO DE TIPO: [${reg.registro.mdatos.ntipoimpuesto} ]`);
            }
            if (existeimpuesto) {
                return;
            }

            this.impuestos.crearNuevo();
            this.impuestos.registro.pk.cdetalle = this.registro.pk.cdetalle;
            this.impuestos.registro.pk.cimpuesto = reg.registro.pk;

            this.impuestos.registro.mdatos.ctipoimpuesto = reg.registro.ctipoimpuesto;
            this.impuestos.registro.mdatos.ntipoimpuesto = reg.registro.mdatos.ntipoimpuesto;
            this.impuestos.registro.mdatos.clegal = reg.registro.clegal;
            this.impuestos.registro.mdatos.clegaltipoimpuesto = reg.registro.clegaltipoimpuesto;

            this.impuestos.registro.mdatos.esretencion = reg.registro.mdatos.esretencion;
            this.impuestos.registro.mdatos.ctipoimpuestoretiene = reg.registro.ctipoimpuestoretiene;
            this.impuestos.registro.mdatos.ntipoimpuestoretiene = reg.registro.mdatos.ntipoimpuestoretiene;

            this.impuestos.registro.mdatos.ordenpresentacion = reg.registro.ordenpresentacion;
            this.impuestos.registro.mdatos.nombre = reg.registro.mdatos.nombreporcentaje;
            this.impuestos.registro.porcentaje = reg.registro.porcentaje;
            this.impuestos.registro.mdatos.valorfijo = reg.registro.valorfijo;
            this.impuestos.registro.permiteeditar = false;
            this.impuestos.registro.permiteeliminar = true;

            this.impuestos.actualizar();
        }

        this.calcularTotalItem(this.registro);
    }

    mostrarLovProducto(event: any) {
        if (this.ingresocompra.personaDetalleComponent.validaGrabar()) {
            this.lovproductos.escompra = 'C';
            if (!this.lovproductos.consulto) {
                this.lovproductos.consultar();
            }
            this.lovproductos.showDialog();
        }
    }

    fijarLovProductoSelec(reg: any) {
        if (reg.registro !== undefined) {
            this.crearNuevo();
            this.registro.pk.cdetalle = this.obtenerSiguienteNumDetalle();
            this.registro.coperacion = reg.registro.coperacion;
            this.registro.cmodulo = reg.registro.cmodulo;
            this.registro.cproducto = reg.registro.cproducto;
            this.registro.ctipoproducto = reg.registro.ctipoproducto;
            this.registro.mdatos.nombre = reg.registro.nombre;
            this.registro.mdatos.ntipo = reg.registro.ntipo;
            this.registro.mdatos.ncategoria = reg.registro.ncategoria;
            this.registro.mdatos.nmodulo = reg.registro.nmodulo;
            this.registro.preciounitario = reg.registro.precioventa;
            this.registro.cantidad = 1;
            this.registro.mdatos.esinventario = this.estaVacio(reg.registro.esinventario) ? false : reg.registro.esinventario;
            this.registro.mdatos.esgastosdiferidos = this.estaVacio(reg.registro.esgastosdiferidos) ? false : reg.registro.esgastosdiferidos;
            this.registro.recibidoengastosdiferidos = false;

            if (this.estaVacio(this.registro.preciounitario)) {
                this.registro.preciounitario = 0;
            }
            this.registro.descuento = reg.registro.descuento;
            if (this.estaVacio(this.registro.descuento)) {
                this.registro.descuento = 0;
            }

            // insertar impuestos producto
            let limpuestos = reg.registro.limpuestos;
            for (const item of limpuestos) {
                this.creaImpuestoProductoDetalle(this.registro, item);
            }

            // insertar impuestos tipo contribuyente
            this.llenarImpuestosTipoContribuyente(this.registro);

            this.actualizar();
            this.calcularTotalItem(this.registro);
        }
    }

    mostrarLovProductoActivos(event: any) {
        if (this.ingresocompra.personaDetalleComponent.validaGrabar()) {
            if (!this.lovproductoctivo.consulto) {
                this.lovproductoctivo.consultar();
            }
            this.lovproductoctivo.showDialog();
        }
    }


    fijarLovProductoActivoSelec(reg: any) {
        if (reg.registro !== undefined) {
            this.crearNuevo();
            this.registro.pk.cdetalle = this.obtenerSiguienteNumDetalle();
            this.registro.cmodulo = reg.registro.cmodulo;
            this.registro.cproducto = reg.registro.cproducto;
            this.registro.ctipoproducto = reg.registro.ctipoproducto;
            this.registro.mdatos.nombre = reg.registro.nombre;
            this.registro.mdatos.ntipo = reg.registro.ntipo;
            this.registro.mdatos.ncategoria = reg.registro.ncategoria;
            this.registro.mdatos.nmodulo = reg.registro.nmodulo;
            this.registro.preciounitario = 0;
            this.registro.cantidad = 1;
            this.registro.mdatos.esinventario = this.estaVacio(reg.registro.esinventario) ? false : reg.registro.esinventario;
            this.registro.mdatos.esgastosdiferidos = this.estaVacio(reg?.registro?.esgastosdiferidos) ? false : reg.registro.esgastosdiferidos;
            this.registro.recibidoengastosdiferidos = false;

            if (this.estaVacio(this.registro.descuento)) {
                this.registro.descuento = 0;
            }

            // insertar impuestos producto
            let limpuestos = reg.registro.limpuestos;
            for (const item of limpuestos) {
                this.creaImpuestoProductoDetalle(this.registro, item);
            }

            // insertar impuestos tipo contribuyente
            this.llenarImpuestosTipoContribuyente(this.registro);

            this.actualizar();
            this.calcularTotalItem(this.registro);
        }
    }

    mostrarLovFacturaReembolso(): void {
        // this.lovfacturareembolso.mfiltrosigual.cestatus = 'ING';
        this.lovfacturareembolso.filtrarListaEstado(['ING']);
        this.lovfacturareembolso.mfiltrosigual.cpersonaintermediario = this.ingresocompra.comprobante.registro.cpersonaproveedor;
        this.lovfacturareembolso.mfiltrosigual.esreembolso = true;
        this.lovfacturareembolso.consultar();
        this.lovfacturareembolso.showDialog();
    }

    fijarLovFacturaReembolso(reg: any): void {
        for (const factremmbolso of this.ingresocompra.facturasreembolso.lregistros) {
            if (factremmbolso.pk.cfacturareembolso == reg.registro.pk.cfacturacompra) {
                this.mostrarMensajeError('LA FACTURA DE REEMBOLSO YA SE ENCUENTRA AGREGADA');
                return;
            }
        }

        this.confirmationService.confirm({
            message: 'Está seguro que desea cargar items de la orden de compra?',
            header: 'Confirmación',
            acceptLabel: 'Sí',
            rejectLabel: 'No',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                this.consultarInformacionOrdenCompra(reg.registro);
            }
        });
    }

    public consultarInformacionOrdenCompra(reg): void {
        this.ingresocompra.facturasreembolso.crearNuevo();
        this.ingresocompra.facturasreembolso.registro.pk.cfacturareembolso = reg.pk.cfacturacompra;
        this.ingresocompra.facturasreembolso.registro.mdatos.ntipocomprobante = reg.mdatos.ntipocomprobante;
        this.ingresocompra.facturasreembolso.registro.mdatos.numcomprobante = reg.numcomprobante;
        this.ingresocompra.facturasreembolso.registro.mdatos.totalfact = reg.totalfact;
        this.ingresocompra.facturasreembolso.actualizar();

        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'CONSULTAFACTURAREEMBOLSO';
        rqConsulta.cfacturareembolso = reg.pk.cfacturacompra;
        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }

                    let ldetalle = resp.ldetalle;
                    let limpuestosfactura = resp.limpuestos;

                    for (const detallefact of ldetalle) {
                        this.crearNuevo();
                        this.registro.pk.cdetalle = this.obtenerSiguienteNumDetalle();
                        this.registro.coperacion = detallefact.coperacion;
                        this.registro.cmodulo = detallefact.cmodulo;
                        this.registro.cproducto = detallefact.cproducto;
                        this.registro.ctipoproducto = detallefact.ctipoproducto;
                        this.registro.mdatos.nombre = detallefact.mdatos.nombre;
                        this.registro.mdatos.ntipo = detallefact.mdatos.ntipo;
                        this.registro.mdatos.ncategoria = detallefact.mdatos.ncategoria;
                        this.registro.mdatos.nmodulo = detallefact.mdatos.nmodulo;
                        this.registro.mdatos.ndescripcionliquidacion = resp.ndescripcionliquidacion;
                        this.registro.preciounitario = detallefact.preciounitario;
                        this.registro.cantidad = detallefact.cantidad;
                        this.registro.mdatos.esinventario = this.estaVacio(detallefact.mdatos.esinventario) ? false : detallefact.mdatos.esinventario;
                        this.registro.mdatos.esgastosdiferidos = this.estaVacio(detallefact?.mdatos?.esgastosdiferidos) ? false : detallefact.mdatos.esgastosdiferidos;
                        this.registro.recibidoengastosdiferidos = false;

                        if (this.estaVacio(this.registro.preciounitario)) {
                            this.registro.preciounitario = 0;
                        }
                        this.registro.descuento = detallefact.descuento;
                        if (this.estaVacio(this.registro.descuento)) {
                            this.registro.descuento = 0;
                        }

                        this.registro.cfacturareembolso = reg.pk.cfacturacompra;

                        // insertar impuestos producto
                        let limpuestos = this.obtenerImpuestosOrdenDetalle(limpuestosfactura, detallefact.pk.cdetalle);
                        for (const item of limpuestos) {
                            this.creaImpuestoProductoDetalle(this.registro, item);
                        }

                        this.actualizar();
                        this.calcularTotalItem(this.registro);
                    }
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    obtenerImpuestosOrdenDetalle(limpuestosfactura, cdetalle) {
        let limpuestos = [];
        for (const impuesto of limpuestosfactura) {
            if (impuesto.cdetalle == cdetalle) {
                limpuestos.push(impuesto);
            }
        }
        return limpuestos;
    }

    creaImpuestoProductoDetalle(itemdetalle, itemimpuesto) {
        if (this.existeTipoImpuestoItemDetalle(itemdetalle, itemimpuesto.ctipoimpuesto)) {
            return;
        }

        this.impuestos.crearNuevo();
        this.impuestos.registro.pk.cdetalle = itemdetalle.pk.cdetalle;
        this.impuestos.registro.pk.cimpuesto = itemimpuesto.cimpuesto;

        this.impuestos.registro.mdatos.ctipoimpuesto = itemimpuesto.ctipoimpuesto;
        this.impuestos.registro.mdatos.ntipoimpuesto = itemimpuesto.ntipoimpuesto;
        this.impuestos.registro.mdatos.clegal = itemimpuesto.clegal;
        this.impuestos.registro.mdatos.clegaltipoimpuesto = itemimpuesto.clegaltipoimpuesto;

        this.impuestos.registro.mdatos.esretencion = itemimpuesto.esretencion;
        this.impuestos.registro.mdatos.ctipoimpuestoretiene = itemimpuesto.ctipoimpuestoretiene;
        this.impuestos.registro.mdatos.ntipoimpuestoretiene = itemimpuesto.ntipoimpuestoretiene;

        this.impuestos.registro.mdatos.ordenpresentacion = itemimpuesto.ordenpresentacion;
        this.impuestos.registro.mdatos.nombre = itemimpuesto.nombre;
        this.impuestos.registro.porcentaje = itemimpuesto.porcentaje;
        this.impuestos.registro.mdatos.valorfijo = itemimpuesto.valorfijo;

        this.impuestos.registro.baseimponibleeditable = itemimpuesto.baseimponibleeditable;
        this.impuestos.registro.baseimponibleporcentaje = itemimpuesto.baseimponibleporcentaje;
        this.impuestos.registro.permiteeditar = this.impuestos.registro.mdatos.esretencion && (itemimpuesto.baseimponibleeditable || itemimpuesto.baseimponibleporcentaje != 100);
        this.impuestos.registro.permiteeliminar = true;

        this.impuestos.actualizar();
    }

    llenarImpuestosTipoContribuyente(itemdetalle) {
        let lretencionescompradorparam = this.ingresocompra.retencionConsolidado.obtenerRetencionesComprador();
        // obtiene la lista de retenciones a aplicar al item: verifica si es por producto o servicio de inventario o activo fijo
        let lretencionesaplicablesitem = this.ingresocompra.retencionConsolidado.obtenerRetencionesAplicablesItem(itemdetalle, lretencionescompradorparam);

        for (const itemretencionparam of lretencionesaplicablesitem) {
            const existetiporetencion = this.existeTipoImpuestoItemDetalle(itemdetalle, itemretencionparam.mdatos.ctipoimpuesto);

            // si no existe el tipo de retencion para el itemdetalle entonces lo genera
            if (!existetiporetencion) {
                this.creaImpuestoRetencionDetalle(itemdetalle, itemretencionparam);
            }
        }
    }

    creaImpuestoRetencionDetalle(itemdetalle, itemimpuesto) {
        this.impuestos.crearNuevo();
        this.impuestos.registro.pk.cdetalle = itemdetalle.pk.cdetalle;
        this.impuestos.registro.pk.cimpuesto = itemimpuesto.cimpuesto;

        this.impuestos.registro.mdatos.ctipoimpuesto = itemimpuesto.mdatos.ctipoimpuesto;
        this.impuestos.registro.mdatos.ntipoimpuesto = itemimpuesto.mdatos.ntipoimpuesto;
        this.impuestos.registro.mdatos.clegal = itemimpuesto.mdatos.clegal;
        this.impuestos.registro.mdatos.clegaltipoimpuesto = itemimpuesto.clegaltipoimpuesto;

        this.impuestos.registro.mdatos.esretencion = itemimpuesto.mdatos.esretencion;
        this.impuestos.registro.mdatos.ctipoimpuestoretiene = itemimpuesto.mdatos.ctipoimpuestoretiene;
        this.impuestos.registro.mdatos.ntipoimpuestoretiene = itemimpuesto.mdatos.ntipoimpuestoretiene;

        this.impuestos.registro.mdatos.ordenpresentacion = itemimpuesto.mdatos.ordenpresentacion;
        this.impuestos.registro.mdatos.nombre = itemimpuesto.mdatos.nimpuesto;
        this.impuestos.registro.porcentaje = itemimpuesto.mdatos.porcentaje;
        this.impuestos.registro.mdatos.valorfijo = itemimpuesto.mdatos.valorfijo;

        this.impuestos.registro.baseimponibleeditable = false;
        this.impuestos.registro.baseimponibleporcentaje = 100;
        this.impuestos.registro.permiteeditar = false;
        this.impuestos.registro.permiteeliminar = true;

        this.impuestos.actualizar();
    }

    /**
      * Verifica si existe el tipo de impuesto(retencion) en la lista de retenciones final de items
      */
    existeTipoImpuestoItemDetalle(itemdetalle, ctipoimpuesto) {
        let existe = false;
        for (const itemimp of this.impuestos.lregistros) {
            if (itemimp.pk.cdetalle == itemdetalle.pk.cdetalle && itemimp.mdatos.ctipoimpuesto == ctipoimpuesto) {
                existe = true;
                break;
            }
        }
        return existe;
    }

    existeItemDetalle(itemlov) {
        let coperacion = itemlov.coperacion;
        let existe = false;
        for (const item of this.lregistros) {
            // si tiene coperacion es inventario, de lo contrario es activo fijo
            if (!this.estaVacio(coperacion)) {
                if (itemlov.cmodulo == item.cmodulo && itemlov.cproducto == item.cproducto && itemlov.ctipoproducto == item.ctipoproducto && itemlov.coperacion == item.coperacion) {
                    existe = true;
                    break;
                }
            } else {
                if (itemlov.cmodulo == item.cmodulo && itemlov.cproducto == item.cproducto && itemlov.ctipoproducto == item.ctipoproducto) {
                    existe = true;
                    break;
                }
            }
        }
        return existe;
    }

    /**
     *   totalizar por item
     * @param item
     */
    calcularTotalItem(item) {
        item.subtotal = 0;
        item.total = 0;
        if (item.preciounitario) {
            item.subtotal = CimaUtil.redondear(Number(item.preciounitario) * Number(item.cantidad));
            item.total = CimaUtil.redondear(item.subtotal - Number(item.descuento));
            item.totalfact = item.total;
        }

        this.calcularTotalImuestosItem(item);
    }

    /**
     * calcular impuestos por item
     * @param item
     */
    calcularTotalImuestosItem(item) {
        for (const itemimpuesto of this.impuestos.lregistros) {
            if (item.pk.cdetalle !== itemimpuesto.pk.cdetalle) {
                continue;
            }

            // las retenciones por item no se calculan
            if (itemimpuesto.mdatos.esretencion) {
                itemimpuesto.baseimponible = itemimpuesto.total;
                itemimpuesto.baseimponiblefact = itemimpuesto.total;
                continue;
            }

            itemimpuesto.baseimponible = item.total;
            let valorporcentaje = !this.estaVacio(itemimpuesto.porcentaje) ? CimaUtil.redondear((itemimpuesto.baseimponible * itemimpuesto.porcentaje) / 100) : 0;
            let valorfijo = !this.estaVacio(itemimpuesto.mdatos.valorfijo) ? itemimpuesto.mdatos.valorfijo : 0;
            itemimpuesto.valor = CimaUtil.redondear(Number(valorporcentaje) + Number(valorfijo));

            itemimpuesto.baseimponiblefact = itemimpuesto.baseimponible;
            itemimpuesto.valorfact = itemimpuesto.valor;
        }

        this.calcularTotalFactura();
    }

    /**
    * totalizar factura
    * 
    * @param esCargaEdicionFactura Cuando se carga una factura ya grabada para edicion
    */
    calcularTotalFactura(esCargaEdicionFactura = false) {
        this.ltotalimpuestos = [];
        let limpuestosiva = this.llenarImpuestos(true); // llena impuestos iva
        let limpuestosotros = this.llenarImpuestos(false); // llena impuestos que no son iva

        // si llena iva totaliza por total base imponible
        for (const item of limpuestosiva) {
            if (item.cimpuesto == this.impuestoivavigente.cimpuesto) {
                item.valor = this.calcularTarifaIvaVigente(item.baseimponible, limpuestosotros);
            } else {
                item.valor = CimaUtil.redondear((item.baseimponible * item.porcentaje) / 100);
            }
        }

        for (const item of limpuestosiva) {
            item.valorfact = item.valor;
            item.baseimponiblefact = item.baseimponible;

            item.valorpresentacion = item.baseimponible;
            item.valorpresentacionfact = item.baseimponiblefact;
            if (item.valorpresentacion != item.valorpresentacionfact) {
                item.error = true;
            }
        }
        for (const item of limpuestosotros) {
            item.valorfact = item.valor;
            item.baseimponiblefact = item.baseimponible;

            item.valorpresentacion = item.valor;
            item.valorpresentacionfact = item.valorfact;
            if (item.valorpresentacion != item.valorpresentacionfact) {
                item.error = true;
            }
        }

        this.ltotalimpuestos = this.ltotalimpuestos.concat(limpuestosiva);

        // agrega subtotal iva
        this.mimpuestosubtotaliva = {};
        this.mimpuestosubtotaliva.ctipoimpuesto = null;
        this.mimpuestosubtotaliva.cimpuesto = null;
        this.mimpuestosubtotaliva.ordenpresentacion = 10;
        this.mimpuestosubtotaliva.nombre = 'Sub total';
        this.mimpuestosubtotaliva.valorpresentacion = this.sumarImpuestosBaseImp(limpuestosiva);
        this.mimpuestosubtotaliva.valorpresentacionfact = this.mimpuestosubtotaliva.valorpresentacion;
        if (this.mimpuestosubtotaliva.valorpresentacion != this.mimpuestosubtotaliva.valorpresentacionfact) {
            this.mimpuestosubtotaliva.error = true;
        }
        this.ltotalimpuestos.push(this.mimpuestosubtotaliva);

        // agrega descuentos
        this.mimpuestodescuento.ctipoimpuesto = null;
        this.mimpuestodescuento.cimpuesto = null;
        this.mimpuestodescuento.ordenpresentacion = 12;
        this.mimpuestodescuento.nombre = 'Total descuento';
        this.mimpuestodescuento.editable = true;
        if (!esCargaEdicionFactura) {
            this.mimpuestodescuento.valorpresentacion = this.sumarDescuentos();
            this.mimpuestodescuento.valorpresentacionfact = this.mimpuestodescuento.valorpresentacion;
        } else {
            this.mimpuestodescuento.valorpresentacion = this.ingresocompra.comprobante.registro.totaldescuento;
            this.mimpuestodescuento.valorpresentacionfact = this.ingresocompra.comprobante.registro.totaldescuentofact;
        }
        if (this.mimpuestodescuento.valorpresentacion != this.mimpuestodescuento.valorpresentacionfact) {
            this.mimpuestodescuento.error = true;
        }
        this.ltotalimpuestos.push(this.mimpuestodescuento);


        // Adicionar otros impuestos
        this.ltotalimpuestos = this.ltotalimpuestos.concat(limpuestosotros);

        // agrega ice, en caso de que no exista
        if (!this.existeTipoImpuesto(2)) {
            let mimpuestoice: any = {};
            mimpuestoice.ctipoimpuesto = 2;
            mimpuestoice.cimpuesto = null;
            mimpuestoice.ordenpresentacion = 10;
            mimpuestoice.nombre = 'Valor ICE';
            mimpuestoice.valorpresentacion = 0;
            mimpuestoice.valorpresentacionfact = 0;
            this.ltotalimpuestos.push(mimpuestoice);
        }

        // agrega irbpnr, en caso de que no exista
        if (!this.existeTipoImpuesto(3)) {
            let mimpuestoirbpnr: any = {};
            mimpuestoirbpnr.ctipoimpuesto = 3;
            mimpuestoirbpnr.cimpuesto = null;
            mimpuestoirbpnr.ordenpresentacion = 11;
            mimpuestoirbpnr.nombre = 'Valor IRBPNR';
            mimpuestoirbpnr.valorpresentacion = 0;
            mimpuestoirbpnr.valorpresentacionfact = 0;
            this.ltotalimpuestos.push(mimpuestoirbpnr);
        }

        // agrega valores iva
        this.agregarIvaTotalesPresentacion(limpuestosiva, esCargaEdicionFactura);

        // Propina
        this.ltotalimpuestos.push(this.mimpuestopropina);

        // totales factura
        if (!esCargaEdicionFactura) {
            this.ingresocompra.comprobante.registro.totaldescuento = this.mimpuestodescuento.valorpresentacion;
            this.ingresocompra.comprobante.registro.totaldescuentofact = this.mimpuestodescuento.valorpresentacionfact;
            this.ingresocompra.comprobante.registro.subtotal = this.mimpuestosubtotaliva.valorpresentacion;
            this.ingresocompra.comprobante.registro.subtotalfact = this.mimpuestosubtotaliva.valorpresentacionfact;
            this.ingresocompra.comprobante.registro.propina = this.mimpuestopropina.valorpresentacion;
            this.impuestoConsolidado.registraImpuestosConsolidado(this.ltotalimpuestos);
        }
        this.ingresocompra.retencionConsolidado.calcularRetencion(esCargaEdicionFactura);
        if (!esCargaEdicionFactura) {
            this.actualizaInfoFactura();
        }

        // total
        this.mimpuestototal = {};
        this.mimpuestototal.ctipoimpuesto = null;
        this.mimpuestototal.cimpuesto = null;
        this.mimpuestototal.ordenpresentacion = 30;
        this.mimpuestototal.nombre = 'VALOR TOTAL';
        this.mimpuestototal.valorpresentacion = this.ingresocompra.comprobante.registro.total;
        this.mimpuestototal.valorpresentacionfact = this.ingresocompra.comprobante.registro.totalfact;
        this.mimpuestototal.editable = true;

        if (this.ingresocompra.comprobante.registro.total != this.ingresocompra.comprobante.registro.totalfact || (this.ingresocompra.comprobante.registro.subtotalfact + this.ingresocompra.comprobante.registro.totalimpuestosfact + this.ingresocompra.comprobante.registro.propina) != this.ingresocompra.comprobante.registro.totalfact) {
            this.mimpuestototal.error = true;
        }
        this.ltotalimpuestos.push(this.mimpuestototal);

        // Aqui se valida la diferencia entre el total de la factura sumarizados (baseimponiblefact + valorfact)
        // y el total de la factura (totalfact) solo si existe algun producto de gastos diferidos
        this.procesoParaValidarDiferenciasGastosDiferidos();
    }

    actualizaInfoFactura() {
        let tieneactivofijo = false;
        for (const itemdetalle of this.ingresocompra.detalle.lregistros) {
            if (this.estaVacio(itemdetalle.coperacion)) {
                tieneactivofijo = true;
                break;
            }
        }
        let esinventario = false
        for (const itemdetalle of this.ingresocompra.detalle.lregistros) {
            if (itemdetalle.mdatos.esinventario == true) {
                esinventario = true;
                break;
            }
        }

        let esgastosdiferidos = false
        for (const itemdetalle of this.ingresocompra.detalle.lregistros) {
            if (itemdetalle.mdatos.esgastosdiferidos == true) {
                esgastosdiferidos = true;
                break;
            }
        }

        let totalimpuestos = 0;
        for (const item of this.impuestoConsolidado.lregistros) {
            totalimpuestos += item.valorfact;
        }

        this.ingresocompra.comprobante.selectRegistro(this.ingresocompra.comprobante.registro);
        this.ingresocompra.comprobante.registro.esactivofijo = tieneactivofijo;
        this.ingresocompra.comprobante.registro.esinventario = esinventario;
        this.ingresocompra.comprobante.registro.esgastosdiferidos = esgastosdiferidos;
        this.ingresocompra.comprobante.registro.recibioenbodega = false;
        this.ingresocompra.comprobante.registro.recibiotodoengastosdiferidos = false;

        this.ingresocompra.comprobante.registro.totalimpuestos = totalimpuestos;
        this.ingresocompra.comprobante.registro.totalimpuestosfact = totalimpuestos;
        this.ingresocompra.comprobante.registro.totalretenciones = this.ingresocompra.retencionConsolidado.totalretencion;
        this.ingresocompra.comprobante.registro.total =
            (this.ingresocompra.comprobante.registro.subtotal + this.ingresocompra.comprobante.registro.totalimpuestos + this.ingresocompra.comprobante.registro.propina);
        this.ingresocompra.comprobante.registro.totalfact = this.ingresocompra.comprobante.registro.total;
        this.ingresocompra.comprobante.registro.totalapagar = this.ingresocompra.comprobante.registro.totalfact - this.ingresocompra.comprobante.registro.totalretenciones;
        this.ingresocompra.comprobante.actualizar();
    }


    /**
    *  totalizar factura
    */
    calcularEdicionTotales() {
        // agrega descuentos
        this.ingresocompra.comprobante.registro.totaldescuentofact = this.mimpuestodescuento.valorpresentacionfact;

        // agrega valores iva
        //this.agregarIvaTotalesPresentacion(mtotalitemsiva);

        // Propina
        this.mimpuestopropina.valorpresentacion = this.mimpuestopropina.valorpresentacionfact;
        this.ingresocompra.comprobante.registro.propina = this.mimpuestopropina.valorpresentacionfact;

        this.impuestoConsolidado.registraImpuestosConsolidado(this.ltotalimpuestos);
        this.ingresocompra.retencionConsolidado.calcularRetencion();


        // total
        this.ingresocompra.comprobante.registro.totalfact = this.mimpuestototal.valorpresentacionfact;
        this.ingresocompra.comprobante.registro.totalapagar = this.ingresocompra.comprobante.registro.totalfact - this.ingresocompra.comprobante.registro.totalretenciones;
        if (this.ingresocompra.comprobante.registro.total != this.ingresocompra.comprobante.registro.totalfact || (this.ingresocompra.comprobante.registro.subtotalfact + this.ingresocompra.comprobante.registro.totalimpuestosfact + this.ingresocompra.comprobante.registro.propina) != this.ingresocompra.comprobante.registro.totalfact) {
            this.mimpuestototal.error = true;
        }

        //Si modifican solo el total o solo el iva realizar la misma logica de la diferencia de totalfact y totalfactgastosdiferidos
        this.procesoParaValidarDiferenciasGastosDiferidos();
    }

    completaInfoFactura() {
        let tieneactivofijo = false;
        for (const itemdetalle of this.ingresocompra.detalle.lregistros) {
            if (this.estaVacio(itemdetalle.coperacion)) {
                tieneactivofijo = true;
                break;
            }
        }
        let esinventario = false
        for (const itemdetalle of this.ingresocompra.detalle.lregistros) {
            if (itemdetalle.mdatos.esinventario == true) {
                esinventario = true;
                break;
            }
        }

        let totalimpuestos = 0;
        for (const item of this.impuestoConsolidado.lregistros) {
            totalimpuestos += item.valorfact;
        }

        this.ingresocompra.comprobante.selectRegistro(this.ingresocompra.comprobante.registro);
        this.ingresocompra.comprobante.registro.esactivofijo = tieneactivofijo;
        this.ingresocompra.comprobante.registro.esinventario = esinventario;
        this.ingresocompra.comprobante.registro.recibioenbodega = false;

        this.ingresocompra.comprobante.registro.totalimpuestos = totalimpuestos;
        this.ingresocompra.comprobante.registro.totalimpuestosfact = totalimpuestos;
        this.ingresocompra.comprobante.registro.totalretenciones = this.ingresocompra.retencionConsolidado.totalretencion;
        this.ingresocompra.comprobante.registro.total =
            (this.ingresocompra.comprobante.registro.subtotal + this.ingresocompra.comprobante.registro.totalimpuestos + this.ingresocompra.comprobante.registro.propina);
        this.ingresocompra.comprobante.registro.totalfact = this.ingresocompra.comprobante.registro.total;
        this.ingresocompra.comprobante.registro.totalapagar = this.ingresocompra.comprobante.registro.totalfact - this.ingresocompra.comprobante.registro.totalretenciones;

        this.ingresocompra.comprobante.actualizar();
    }

    llenarImpuestos(esllenariva) {
        let mtotalitems: any = {};
        for (const itemimpuesto of this.impuestos.lregistros) {
            if (itemimpuesto.mdatos.esretencion) {
                continue;
            }
            // no llenar otros elementos cuando esllenariva=true
            if (esllenariva && itemimpuesto.mdatos.ctipoimpuesto != 1) {
                continue;
            }
            // no llenar iva cuando esllenariva=false
            if (!esllenariva && itemimpuesto.mdatos.ctipoimpuesto == 1) {
                continue;
            }

            let mimpuesto = mtotalitems[itemimpuesto.pk.cimpuesto];
            if (this.estaVacio(mimpuesto)) {
                mtotalitems[itemimpuesto.pk.cimpuesto] = {};
                mimpuesto = mtotalitems[itemimpuesto.pk.cimpuesto];
                mimpuesto.ctipoimpuesto = itemimpuesto.mdatos.ctipoimpuesto;
                mimpuesto.cimpuesto = itemimpuesto.pk.cimpuesto;
                mimpuesto.clegal = itemimpuesto.mdatos.clegal;
                mimpuesto.clegaltipoimpuesto = itemimpuesto.mdatos.clegaltipoimpuesto;
                mimpuesto.ordenpresentacion = itemimpuesto.mdatos.ordenpresentacion;
                mimpuesto.porcentaje = itemimpuesto.porcentaje;
                mimpuesto.baseimponible = 0;
                mimpuesto.valor = 0;
                mimpuesto.baseimponiblefact = 0;
                mimpuesto.valorfact = 0;

                // al totalizar -> cuando es IVA colocar etiqueta 'Sub total '
                if (mimpuesto.ctipoimpuesto == 1) {
                    mimpuesto.nombre = 'Sub total ' + itemimpuesto.mdatos.nombre;
                } else {
                    mimpuesto.nombre = 'Valor ' + itemimpuesto.mdatos.nombre;
                }
            }

            mimpuesto.baseimponible = CimaUtil.redondear(mimpuesto.baseimponible + itemimpuesto.baseimponible);
            mimpuesto.valor = CimaUtil.redondear(mimpuesto.valor + itemimpuesto.valor);

            mimpuesto.baseimponiblefact = CimaUtil.redondear(mimpuesto.baseimponiblefact + itemimpuesto.baseimponiblefact);
            mimpuesto.valorfact = CimaUtil.redondear(mimpuesto.valorfact + itemimpuesto.valorfact);
        }

        let limpuestosiva = this.obtenerListaFromObjeto(mtotalitems, true, false, 'ordenpresentacion');
        return limpuestosiva;
    }

    calcularTarifaIvaVigente(baseimpiva, limpuestosotros) {
        let valorice = 0;
        for (const mimpuesto of limpuestosotros) {
            if (mimpuesto.ctipoimpuesto == 2) {
                if (!this.estaVacio(mimpuesto.valor)) {
                    valorice = CimaUtil.redondear(valorice + mimpuesto.valor);
                }
            }
        }

        let tarifaiva = CimaUtil.redondear(baseimpiva + valorice);
        tarifaiva = CimaUtil.redondear((tarifaiva * this.impuestoivavigente.porcentaje) / 100);

        return tarifaiva;
    }

    sumarImpuestosBaseImp(limpuestosiva, isfact = false) {
        let total = 0;
        for (const item of limpuestosiva) {
            if (isfact) {
                total = CimaUtil.redondear(total + Number(item.baseimponiblefact));
            } else {
                total = CimaUtil.redondear(total + Number(item.baseimponible));
            }
        }
        return total;
    }

    sumarDescuentos() {
        let total = 0;
        for (const item of this.lregistros) {
            if (!this.estaVacio(item.descuento)) {
                total = CimaUtil.redondear(total + Number(item.descuento));
            }
        }
        return total;
    }

    agregarIvaTotalesPresentacion(limpuestosiva, esCargaEdicionFactura) {
        for (const item of limpuestosiva) {
            if (this.estaVacio(item.ctipoimpuesto) || this.estaVacio(item.cimpuesto)) {
                continue;
            }

            let mimpuestotarifaiva: any = this.clone(item);
            mimpuestotarifaiva.ctipoimpuesto = item.ctipoimpuesto;
            mimpuestotarifaiva.cimpuesto = item.cimpuesto;
            mimpuestotarifaiva.ordenpresentacion = 10;
            mimpuestotarifaiva.nombre = 'Valor ' + item.nombre.replace('Sub total ', '');
            mimpuestotarifaiva.editable = true;

            if (!esCargaEdicionFactura) {
                mimpuestotarifaiva.valorpresentacion = item.valor;
                mimpuestotarifaiva.valorpresentacionfact = item.valorfact;
            }
            // De lo contrario se toma de los impuestos consolidados cargados al editar la factura
            else {
                let itemimpcons = this.impuestoConsolidado.lregistros.filter(x => x.pk.cimpuesto === item.cimpuesto)[0];
                if (itemimpcons) {
                    mimpuestotarifaiva.valorpresentacion = itemimpcons.valor;
                    mimpuestotarifaiva.valorpresentacionfact = itemimpcons.valorfact;
                }
            }

            if (mimpuestotarifaiva.valorpresentacion != mimpuestotarifaiva.valorpresentacionfact) {
                mimpuestotarifaiva.error = true;
            }

            item.ctipoimpuesto = null;
            item.cimpuesto = null;
            this.ltotalimpuestos.push(mimpuestotarifaiva);
        }
    }

    existeTipoImpuesto(ctipoimpuesto) {
        let existeimpuesto = false;
        for (const itemimpuesto of this.impuestos.lregistros) {
            if (itemimpuesto.mdatos.ctipoimpuesto === ctipoimpuesto) {
                existeimpuesto = true;
                break;
            }
        }
        return existeimpuesto;
    }

    obtenerSiguienteNumDetalle() {
        let max = 0;
        for (const item of this.lregistros) {
            if (item.pk.cdetalle > max) {
                max = item.pk.cdetalle;
            }
        }
        max = max + 1;
        return max;
    }

    mostrarLovProductoInvGad(event: any) {
        if (this.ingresocompra.personaDetalleComponent.validaGrabar()) {
            this.lovProductoInvGad.escompra = 'C';
            if (!this.lovProductoInvGad.consulto) {
                this.lovProductoInvGad.consultar();
            }
            this.lovProductoInvGad.showDialog();
        }
    }

    /**
     * Metodo que realiza el proceso para validar si existe alguna diferencia entre el total de la factura y el total de la factura de gastos diferidos
     */
    procesoParaValidarDiferenciasGastosDiferidos() {
        if (this.existeAlgunProductoGastosDiferidos()) {
            let totalfact = this.ingresocompra.comprobante.registro.totalfact;
            let totalfactGastos = 0;

            for (const item of this.impuestos.lregistros) {
                if (item.mdatos.ctipoimpuesto == 1) {
                    const sumarizado = item.baseimponiblefact + item.valorfact;
                    totalfactGastos += sumarizado;
                }
            }

            this.existeDiferenciaTotalFactYTotalFactGastosDiferidos(totalfact, totalfactGastos);
        }
    }

    /**
     * Metodo que valida si existe algun producto de gastos diferidos
     * @returns true si existe algun producto de gastos diferidos, de lo contrario false
     */
    existeAlgunProductoGastosDiferidos() {
        return this.lregistros.some(item => item?.mdatos?.esgastosdiferidos === true);
    }

    /**
     * Metodo que retorna una lista de cdetalles de los gastos diferidos
     * @returns Lista de cdetalles de los gastos diferidos
     */
    obtenerLosDetalleDeGastosDiferidos() {
        const registrosGastos: any[] = this.lregistros.filter(reg => reg?.mdatos?.esgastosdiferidos === true);

        if (registrosGastos.length === 0) return null; // Si no hay coincidencias, retornar `null`

        // Buscar en `this.impuestos.lregistros` el que coincida con `pk.cdetalle` y `mdatos.ctipoimpuesto === 1`
        return registrosGastos.map(reg => this.impuestos.lregistros.find(x => x.pk.cdetalle === reg.pk.cdetalle && x.mdatos?.ctipoimpuesto === 1)?.pk);
    }

    /**
     * Metodo que valida si existe alguna diferencia entre el total de la factura y el total de la factura de gastos diferidos
     */
    existeDiferenciaTotalFactYTotalFactGastosDiferidos(totalfact: number, totalfactGastos: number) {

        if ([totalfact, totalfactGastos].some(val => val == null || isNaN(val))) {
            return;
        }

        totalfact = CimaUtil.redondear(totalfact);
        totalfactGastos = CimaUtil.redondear(totalfactGastos);

        const pk = this.obtenerUltimoDetalleGastosDiferidos();
        const lcdetalle = this.obtenerLosDetalleDeGastosDiferidos();


        if (totalfact == totalfactGastos) {
            this.diferenciagastosdiferidos = {
                diferencia: null,
                signo: null,
                cdetalleultimo: null,
                lcdetalle: lcdetalle
            };
            return;
        }

        if (totalfact < totalfactGastos) {
            const diferencia = CimaUtil.redondear(totalfactGastos - totalfact);
            this.diferenciagastosdiferidos = {
                diferencia: diferencia,
                signo: '-',
                cdetalleultimo: pk?.cdetalle,
                lcdetalle: lcdetalle
            }
        } else {
            const diferencia = CimaUtil.redondear(totalfact - totalfactGastos);
            this.diferenciagastosdiferidos = {
                diferencia: diferencia,
                signo: '+',
                cdetalleultimo: pk?.cdetalle,
                lcdetalle: lcdetalle
            }
        }
    }

    /**
     * Metodo que obtiene el ultimo registro de gastos diferidos
     * @returns El detalle de gastos diferidos más reciente
     */
    obtenerUltimoDetalleGastosDiferidos(): any | null {
        // Ordenar por `pk.cdetalle` de menor a mayor
        const registrosOrdenados = this.lregistros.sort((a, b) => a.pk.cdetalle - b.pk.cdetalle);

        // Buscar el último registro que cumple la condición usando `findLast`
        const ultimoRegistro = registrosOrdenados.findLast(reg => reg?.mdatos?.esgastosdiferidos === true);

        if (!ultimoRegistro) return null; // Si no hay coincidencias, retornar `null`

        // Buscar en `this.impuestos.lregistros` el que coincida con `pk.cdetalle` y `mdatos.ctipoimpuesto === 1`
        return this.impuestos.lregistros.find(x => x.pk.cdetalle === ultimoRegistro.pk.cdetalle && x.mdatos?.ctipoimpuesto === 1)?.pk || null;
    }
}
