import { FileUpload, FileUploadModule } from 'primeng/fileupload';
import { ConfirmationService, MenuItem } from 'primeng/api';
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
import { IngresoCompraXmlComponent } from '../../../componentes/ingresoCompraXml.component';
import { environment } from 'src/environments/environment';
import { LovProductoInvGadComponent } from '@cima/modulos/gastosdiferidos/lov/productoinvgad/componentes/lov.productoinvgad.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ListamultipleComponent } from '@cima/util/componentes/listamultiple/componentes/listamultiple.component';
import { DataViewModule } from 'primeng/dataview';
import { MenuModule } from 'primeng/menu';


@Component({
    selector: 'app-comprobante-detalle',
    templateUrl: '_comprobanteCompraDetalle.html',
    standalone: true,
    imports: [SharedModule, ListamultipleComponent,
        LovProductosComponent, LovImpuestosComponent, DataViewModule, FileUploadModule, LovProductoacfComponent, MenuModule, ImpuestoDetalleComponent, ImpuestoConsolidadoComponent, LovProductoInvGadComponent],
})
export class ComprobanteCompraDetalleComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('lovProductosMapeo', { static: true })
    public lovproductosmapeo: LovProductosComponent;

    @ViewChild('fileuploadcomprobante', { static: false })
    private fileuploadcomprobante: FileUpload;

    @ViewChild(ImpuestoDetalleComponent, { static: true })
    public impuestos: ImpuestoDetalleComponent;

    @ViewChild(LovImpuestosComponent, { static: true })
    private lovImpuesto: LovImpuestosComponent;

    @ViewChild(ImpuestoConsolidadoComponent, { static: true })
    impuestoConsolidado: ImpuestoConsolidadoComponent;

    @ViewChild(LovProductoacfComponent, { static: false })
    public lovproductoctivo: LovProductoacfComponent;

    @ViewChild('lovProductoInvGad', { static: true })
    public lovProductoInvGad: LovProductoInvGadComponent;

    @Input()
    ingresocompra: IngresoCompraXmlComponent;

    ltotalimpuestos: any = [];

    cantidadminima = 1;

    mimpuestosubtotaliva: any = {};

    mimpuestodescuento: any = {};

    mimpuestopropina: any = {};

    mimpuestototal: any = {};

    impuestoivavigente: any = {};

    ctipoimpuestoretencionrenta;

    ctipoimpuestoretencioniva;

    comprobantejson: any = {};

    nombrearchivo;

    public habilitaringresodetalle = true;

    accionesitems: MenuItem[];

    esmasivo = false;

    diferenciagastosdiferidos: any = null;

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'TadqFacturaDetalle', 'COMPROBANTEDETALLECOMPRA', false, true)
        this.componentehijo = this;
    }

    ngOnInit(): void {
        super.init();
        this.accionesitems = [
            {
                label: 'Seleccionar todo', icon: 'fa fa-check', command: () => {
                    this.seleccionarTodo(true);
                }
            },
            {
                label: 'Deseleccionar todo', icon: 'fa fa-close', command: () => {
                    this.seleccionarTodo(false);
                }
            },
            {
                label: 'Asignar inventario', icon: 'fa fa-clipboard', command: () => {
                    this.mostrarLovProductoMapeo(null, true);
                }
            },
            {
                label: 'Asignar activo fijo', icon: 'fa fa-bank', command: () => {
                    this.mostrarLovProductoActivos(null, true);
                }
            },
            {
                label: 'Asignar gastos diferidos', icon: 'fa fa-briefcase', command: () => {
                    this.mostrarLovProductoInvGad(null, true);
                }
            },
        ];

        this.impuestoivavigente = { nombre: 'IVA 12%', porcentaje: 12, cimpuesto: 2, ctipoimpuesto: 1 }; // TODO obtener desde base de datos
        this.ctipoimpuestoretencionrenta = 4; // TODO obtener desde base de datos
        this.ctipoimpuestoretencioniva = 5; // TODO obtener desde base de datos
    }

    ngAfterViewInit(): void {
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
        consulta.addSubquery('TadqProductoProveedor', 'nombre', 'nproductoproveedor', `i.pk.ccompania = t.pk.ccompania  and i.pk.cproductoproveedor = t.cproductoproveedor and i.pk.cpersonaproveedor=(select f.cpersonaproveedor from TadqFactura f where f.pk.ccompania=t.pk.ccompania and f.pk.cfacturacompra=t.pk.cfacturacompra)`);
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
        this.ingresocompra.filtroTipoComprobante(this.ingresocompra.comprobante.registro.csustento, this.ingresocompra.comprobante.registro.ctipocomprobante);
    }

    grabar(): void {
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    validaGrabar() {
        for (const item of this.lregistros) {
            if (this.estaVacio(item.ctipoproducto)) {
                this.mostrarMensajeError("ASOCIAR CATERGORIAS Y PRODUCTOS DEL PROVEEDOR");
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

        this.calcularTotalFactura();
    }

    seleccionarTodo(selecciona) {
        for (const item of this.lregistros) {
            item.mdatos.seleccionado = selecciona;
        }
    }

    mostrarLovProductoMapeo(reg: any, masivo = false) {
        this.esmasivo = masivo;

        this.selectRegistro(reg);
        this.lovproductosmapeo.escompra = 'C';
        if (!this.lovproductosmapeo.consulto) {
            this.lovproductosmapeo.consultar();
        }
        this.lovproductosmapeo.showDialog();
    }

    fijarLovProductoSelecMapeo(data: any) {
        if (this.esmasivo) {
            for (const item of this.lregistros) {
                if (item.mdatos.seleccionado) {
                    this.selectRegistro(item);
                    this.actualizaRegistroMapeoInventario(data);
                }
            }
        } else {
            this.actualizaRegistroMapeoInventario(data);
        }

        this.esmasivo = false;
        this.seleccionarTodo(false);
        this.calcularTotalFactura();
    }

    actualizaRegistroMapeoInventario(data) {
        this.registro.coperacion = data.registro.coperacion;
        this.registro.cmodulo = data.registro.cmodulo;
        this.registro.cproducto = data.registro.cproducto;
        this.registro.ctipoproducto = data.registro.ctipoproducto;
        this.registro.mdatos.nombre = data.registro.nombre;
        this.registro.mdatos.ntipo = data.registro.ntipo;
        this.registro.mdatos.ncategoria = data.registro.ncategoria;
        this.registro.mdatos.nmodulo = data.registro.nmodulo;
        this.registro.mdatos.esinventario = data.registro.esinventario;
        this.registro.mdatos.esgastosdiferidos = data.registro.esgastosdiferidos;
        this.registro.recibidoengastosdiferidos = false;

        // primero elimina los impuestos agregados desde el sistema, no los que provienen del xml
        this.eliminarImpuestosnoXML(this.registro);

        // insertar impuestos producto
        let limpuestos = data.registro.limpuestos;
        for (const item of limpuestos) {
            this.creaImpuestoProductoDetalle(this.registro, item);
        }

        // insertar impuestos tipo contribuyente
        this.llenarImpuestosTipoContribuyente(this.registro);

        this.actualizar();
    }

    mostrarLovProductoActivos(reg: any, masivo = false): void {
        this.esmasivo = masivo;

        this.selectRegistro(reg);
        if (!this.lovproductoctivo.consulto) {
            this.lovproductoctivo.consultar();
        }
        this.lovproductoctivo.showDialog();
    }

    fijarLovProductoActivoSelec(data: any): void {
        if (this.esmasivo) {
            for (const item of this.lregistros) {
                if (item.mdatos.seleccionado) {
                    this.selectRegistro(item);
                    this.actualizaRegistroMapeoActivoFijo(data);
                }
            }
        } else {
            this.actualizaRegistroMapeoActivoFijo(data);
        }

        this.esmasivo = false;
        this.seleccionarTodo(false);
        this.calcularTotalFactura();
    }

    actualizaRegistroMapeoActivoFijo(reg) {
        this.registro.coperacion = null;
        this.registro.cmodulo = reg.registro.cmodulo;
        this.registro.cproducto = reg.registro.cproducto;
        this.registro.ctipoproducto = reg.registro.ctipoproducto;
        this.registro.mdatos.nombre = reg.registro.nombre;
        this.registro.mdatos.ntipo = reg.registro.ntipo;
        this.registro.mdatos.ncategoria = reg.registro.ncategoria;
        this.registro.mdatos.nmodulo = reg.registro.nmodulo;
        this.registro.recibidoengastosdiferidos = false;

        // primero elimina los impuestos agregados desde el sistema, no los que provienen del xml
        this.eliminarImpuestosnoXML(this.registro);

        // insertar impuestos producto
        let limpuestos = reg.registro.limpuestos;
        for (const item of limpuestos) {
            this.creaImpuestoProductoDetalle(this.registro, item);
        }

        // insertar impuestos tipo contribuyente
        this.llenarImpuestosTipoContribuyente(this.registro);

        this.actualizar();
    }

    eliminarImpuestosnoXML(itemdetalle) {
        for (const itemimp of this.impuestos.lregistros) {
            if (itemimp.pk.cdetalle == itemdetalle.pk.cdetalle && (this.estaVacio(itemimp.esimpuestoxml) || itemimp.esimpuestoxml != true)) {
                this.impuestos.selectRegistro(itemimp);
                this.impuestos.eliminar();
            }
        }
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

    existeItemDetalleProveedor(itemdetalle) {
        let existe = false;
        for (const item of this.lregistros) {
            if (item.cproductoproveedor == itemdetalle.codigoPrincipal) {
                existe = true;
                break;
            }
        }
        return existe;
    }

    /**
    * totalizar factura
    *
    * @param esCargaEdicionFactura Cuando se carga una factura ya grabada para edicion
    */
    calcularTotalFactura(params?: { esCargaEdicionFactura?: boolean }) {
        if (this.estaVacio(params)) {
            params = { esCargaEdicionFactura: false };
        }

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

        // Coloca como presentacion la base imponible del iva, esto no se guarda en la base, se clona mas abajo y se guarda
        for (const item of limpuestosiva) {
            item.valorpresentacion = item.baseimponible;
            item.valorpresentacionfact = item.baseimponiblefact;
            if (item.valorpresentacion != item.valorpresentacionfact) {
                item.error = true;
            }
        }

        for (const item of limpuestosotros) {
            item.valorpresentacion = item.valor;
            item.valorpresentacionfact = item.valorfact;
            if (item.valorpresentacion != item.valorpresentacionfact) {
                item.error = true;
            }
        }

        this.ltotalimpuestos = this.ltotalimpuestos.concat(limpuestosiva);

        // agrega subtotal base imponible iva
        this.mimpuestosubtotaliva = {};
        this.mimpuestosubtotaliva.ctipoimpuesto = null;
        this.mimpuestosubtotaliva.cimpuesto = null;
        this.mimpuestosubtotaliva.ordenpresentacion = 10;
        this.mimpuestosubtotaliva.nombre = 'Sub total';
        this.mimpuestosubtotaliva.valorpresentacion = this.sumarImpuestosBaseImp(limpuestosiva);
        this.mimpuestosubtotaliva.valorpresentacionfact = this.ingresocompra.comprobante.registro.subtotalfact;
        if (this.mimpuestosubtotaliva.valorpresentacion != this.mimpuestosubtotaliva.valorpresentacionfact) {
            this.mimpuestosubtotaliva.error = true;
        }
        this.ltotalimpuestos.push(this.mimpuestosubtotaliva);

        // agrega descuentos
        this.mimpuestodescuento = {};
        this.mimpuestodescuento.ctipoimpuesto = null;
        this.mimpuestodescuento.cimpuesto = null;
        this.mimpuestodescuento.ordenpresentacion = 12;
        this.mimpuestodescuento.nombre = 'Total descuento';
        this.mimpuestodescuento.valorpresentacion = this.sumarDescuentos();
        this.mimpuestodescuento.valorpresentacionfact = this.ingresocompra.comprobante.registro.totaldescuentofact;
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

        // clona del listado de limpuestosiva para mostrar y agrega valores iva
        this.agregarIvaTotalesPresentacion(limpuestosiva, params.esCargaEdicionFactura);

        // Propina
        this.mimpuestopropina = {};
        this.mimpuestopropina.ctipoimpuesto = null;
        this.mimpuestopropina.cimpuesto = null;
        this.mimpuestopropina.ordenpresentacion = 13;
        this.mimpuestopropina.nombre = 'Propina';
        this.mimpuestopropina.valorpresentacion = this.ingresocompra.comprobante.registro.propina;
        this.mimpuestopropina.valorpresentacionfact = this.ingresocompra.comprobante.registro.propina;
        this.ltotalimpuestos.push(this.mimpuestopropina);

        if (!params.esCargaEdicionFactura) {
            this.impuestoConsolidado.registraImpuestosConsolidado(this.ltotalimpuestos);
        }
        this.ingresocompra.retencionConsolidado.calcularRetencion(params.esCargaEdicionFactura);
        if (!params.esCargaEdicionFactura) {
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

        this.ingresocompra.comprobante.registro.totaldescuento = this.mimpuestodescuento.valorpresentacion;
        this.ingresocompra.comprobante.registro.subtotal = this.mimpuestosubtotaliva.valorpresentacion;
        this.ingresocompra.comprobante.registro.totalimpuestos = totalimpuestos;
        this.ingresocompra.comprobante.registro.totalretenciones = this.ingresocompra.retencionConsolidado.totalretencion;
        this.ingresocompra.comprobante.registro.total =
            (this.ingresocompra.comprobante.registro.subtotal + this.ingresocompra.comprobante.registro.totalimpuestos + this.ingresocompra.comprobante.registro.propina);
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

        // Llena las tarifa iva de la factura, aunque este metodo se puede llamar por item, se llena el iva y la base imponible total de la factura
        if (esllenariva) {
            for (const i in mtotalitems) {
                let item = mtotalitems[i];
                let objvalorfact = this.obtenerTotalIvaFact(item);
                if (!this.estaVacio(objvalorfact)) {
                    item.valorfact = objvalorfact.valorfact;
                    item.baseimponiblefact = objvalorfact.baseimponiblefact;
                }
            }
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

    onSelectArchivoComprobante(event) {
        const file = event.files[0];
        this.nombrearchivo = file.name;
        const fReader = new FileReader();
        fReader.addEventListener('loadend', this.actualizaArchivoComprobante);
        fReader.readAsDataURL(file);
    }

    actualizaArchivoComprobante = (event) => {
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'CARGARCOMPROBANTEXML';
        rqConsulta.comprobantexml = event.srcElement.result.split('base64,')[1];
        rqConsulta.cproveedor = this.ingresocompra.comprobante.registro.cpersonaproveedor;
        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }

                    this.comprobantejson = resp.comprobantejson;
                    this.procesarComprobante();
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
        this.fileuploadcomprobante.clear();
    }

    procesarComprobante() {
        this.ingresocompra.filtroTipoComprobante(this.ingresocompra.comprobante.registro.csustento, this.comprobantejson.factura.infoTributaria.ctipocomprobante);

        this.ingresocompra.comprobante.selectRegistro(this.ingresocompra.comprobante.registro);
        this.ingresocompra.comprobante.registro.ctipocomprobante = this.comprobantejson.factura.infoTributaria.ctipocomprobante;
        this.ingresocompra.comprobante.registro.mdatos.ntipocomprobante = this.comprobantejson.factura.infoTributaria.ntipocomprobante;
        this.ingresocompra.comprobante.registro.numautorizacionsri = String(this.comprobantejson.factura.infoTributaria.claveAcceso);
        this.ingresocompra.comprobante.registro.numcomprobante = this.comprobantejson.factura.infoTributaria.estab + this.comprobantejson.factura.infoTributaria.ptoEmi + this.comprobantejson.factura.infoTributaria.secuencial;
        this.ingresocompra.comprobante.registro.totaldescuentofact = Number(this.comprobantejson.factura.infoFactura.totalDescuento);
        this.ingresocompra.comprobante.registro.subtotalfact = Number(this.comprobantejson.factura.infoFactura.totalSinImpuestos);
        this.ingresocompra.comprobante.registro.totalfact = Number(this.comprobantejson.factura.infoFactura.importeTotal);
        this.ingresocompra.comprobante.registro.propina = Number(this.comprobantejson.factura.infoFactura.propina);
        this.ingresocompra.comprobante.registro.totalimpuestosfact = this.obtenerTotalImpuestosFact();;

        this.mimpuestopropina.valorpresentacion = this.ingresocompra.comprobante.registro.propina;
        this.mimpuestopropina.valorpresentacionfact = this.ingresocompra.comprobante.registro.propina;

        let fechaEmision = this.comprobantejson.factura.infoFactura.fechaEmision;
        let fsplit = fechaEmision.split("/");
        this.ingresocompra.comprobante.registro.mdatos.fcomprobante = new Date(fsplit[2], Number(fsplit[1]) - 1, fsplit[0]);

        this.ingresocompra.comprobante.actualizar();

        let detalleobj = this.comprobantejson.factura.detalles.detalle;
        if (Array.isArray(detalleobj)) {
            for (const itemdetalle of detalleobj) {
                this.procesaItemComprobante(itemdetalle);
            }
        } else {
            this.procesaItemComprobante(detalleobj);
        }

        this.calcularTotalFactura();
    }

    procesaItemComprobante(itemdetalle) {
        this.crearNuevo();
        this.registro.pk.cdetalle = this.obtenerSiguienteNumDetalle();
        this.registro.cproductoproveedor = itemdetalle.codigoPrincipal;
        this.registro.mdatos.nproductoproveedor = itemdetalle.descripcion;
        this.registro.cmodulo = itemdetalle.cmodulo;
        this.registro.cproducto = itemdetalle.cproducto;
        this.registro.ctipoproducto = itemdetalle.ctipoproducto;
        this.registro.coperacion = itemdetalle.coperacion;
        this.registro.mdatos.nombre = itemdetalle.nombre;
        this.registro.mdatos.ntipo = itemdetalle.ntipo;
        this.registro.mdatos.ncategoria = itemdetalle.ncategoria;
        this.registro.mdatos.nmodulo = itemdetalle.nmodulo;
        this.registro.preciounitario = this.estaVacio(itemdetalle.precioUnitario) ? 0 : Number(itemdetalle.precioUnitario);
        this.registro.cantidad = this.estaVacio(itemdetalle.cantidad) ? 0 : Number(itemdetalle.cantidad);
        this.registro.descuento = this.estaVacio(itemdetalle.descuento) ? 0 : Number(itemdetalle.descuento);
        this.registro.subtotal = CimaUtil.redondear(Number(this.registro.preciounitario) * Number(this.registro.cantidad));
        this.registro.total = CimaUtil.redondear(this.registro.subtotal - this.registro.descuento);
        this.registro.totalfact = Number(itemdetalle.precioTotalSinImpuesto);
        this.registro.mdatos.esinventario = this.estaVacio(itemdetalle.esinventario) ? false : itemdetalle.esinventario;
        this.registro.mdatos.esgastosdiferidos = this.estaVacio(itemdetalle.esgastosdiferidos) ? false : itemdetalle.esgastosdiferidos;
        this.registro.recibidoengastosdiferidos = false;

        // procesa impuestos comprobante
        let impuestoobj = itemdetalle.impuestos.impuesto;
        if (Array.isArray(impuestoobj)) {
            for (const itemimpuesto of impuestoobj) {
                this.procesaItemImpuesto(this.registro, itemimpuesto, true);
            }
        } else {
            this.procesaItemImpuesto(this.registro, impuestoobj, true);
        }
        // procesa retenciones sistema
        let lretencionesporproductosistema = itemdetalle.lretencionesporproductosistema;
        if (!this.estaVacio(lretencionesporproductosistema)) {
            for (const itemretencion of lretencionesporproductosistema) {
                this.procesaItemImpuesto(this.registro, itemretencion, false);
            }
        }

        // insertar impuestos tipo contribuyente
        this.llenarImpuestosTipoContribuyente(this.registro);

        this.actualizar();
    }

    procesaItemImpuesto(itemdetalle, itemimpuesto, esimpuestoxml = true) {
        let existeimpuesto = false;
        for (const itemimp of this.impuestos.lregistros) {
            if (itemdetalle.pk.cdetalle === itemimp.pk.cdetalle) {
                if (itemimp.mdatos.ctipoimpuesto === itemimpuesto.ctipoimpuesto) {
                    this.mostrarMensajeError(`YA EXISTE UN IMPUESTO DE TIPO: [${itemimpuesto.ntipoimpuesto} ]`);
                    existeimpuesto = true;
                    break;
                }
            }
        }

        if (existeimpuesto) {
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
        this.impuestos.registro.porcentaje = !this.estaVacio(itemimpuesto.porcentaje) ? Number(itemimpuesto.porcentaje) : null;
        this.impuestos.registro.esimpuestoxml = esimpuestoxml;

        if (!this.impuestos.registro.mdatos.esretencion) {
            this.impuestos.registro.baseimponible = itemdetalle.total;
            if (this.impuestos.registro.mdatos.clegal == '5001') {// Impuestos IRBPNR
                this.impuestos.registro.baseimponible = itemdetalle.cantidad;
            }
            this.impuestos.registro.baseimponiblefact = Number(itemimpuesto.baseImponible);
            this.impuestos.registro.valor = CimaUtil.redondear(this.impuestos.registro.baseimponible * this.impuestos.registro.porcentaje / 100);
            this.impuestos.registro.valorfact = Number(itemimpuesto.valor);
        }

        this.impuestos.registro.baseimponibleeditable = itemimpuesto.baseimponibleeditable;
        this.impuestos.registro.baseimponibleporcentaje = itemimpuesto.baseimponibleporcentaje;
        this.impuestos.registro.permiteeditar = !esimpuestoxml && this.impuestos.registro.mdatos.esretencion && (itemimpuesto.baseimponibleeditable || itemimpuesto.baseimponibleporcentaje != 100);
        this.impuestos.registro.permiteeliminar = !esimpuestoxml;
        this.impuestos.actualizar();
    }

    obtenerTotalIvaFact(itemiva): any {
        let valor = 0;
        let baseimponible = 0;

        // Si esta vacio: this.comprobantejson, se toma del consolidado de la factura
        if (this.estaVacio(this.comprobantejson)) {
            let itemimpcons = this.impuestoConsolidado.lregistros.filter(x => x.pk.cimpuesto === itemiva.cimpuesto)[0];
            if (itemimpcons) {
                valor = itemimpcons.valorfact;
                baseimponible = itemimpcons.baseimponiblefact;
            } else
                return null;
        } else {
            let impuestoobj = this.comprobantejson.factura.infoFactura.totalConImpuestos.totalImpuesto;
            if (Array.isArray(impuestoobj)) {
                for (const itemimpuesto of impuestoobj) {
                    if (Number(itemimpuesto.codigo) == Number(itemiva.clegaltipoimpuesto) && Number(itemimpuesto.codigoPorcentaje) == Number(itemiva.clegal)) {
                        valor = itemimpuesto.valor;
                        baseimponible = itemimpuesto.baseImponible;
                        break;
                    }
                }
            } else {
                if (Number(impuestoobj.codigo) == Number(itemiva.clegaltipoimpuesto) && Number(impuestoobj.codigoPorcentaje) == Number(itemiva.clegal)) {
                    valor = impuestoobj.valor;
                }
            }
        }

        return { valorfact: Number(valor), baseimponiblefact: Number(baseimponible) };
    }

    obtenerTotalImpuestosFact(): number {
        let valor = 0;
        let impuestoobj = this.comprobantejson.factura.infoFactura.totalConImpuestos.totalImpuesto;
        if (Array.isArray(impuestoobj)) {
            for (const itemimpuesto of impuestoobj) {
                valor = CimaUtil.redondear(valor + itemimpuesto.valor);
            }
        } else {
            valor = Number(impuestoobj.valor);
        }

        return valor;
    }

    mostrarLovProductoInvGad(reg: any, masivo: boolean = false) {
        this.esmasivo = masivo;

        this.selectRegistro(reg);
        this.lovProductoInvGad.escompra = 'C';
        if (!this.lovProductoInvGad.consulto) {
            this.lovProductoInvGad.consultar();
        }
        this.lovProductoInvGad.showDialog();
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
                    console.log(`Sumarizando para gasto diferido - baseimponiblefact: ${item.baseimponiblefact}, valorfact: ${item.valorfact}`);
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
        console.log('Validando existencia de productos de gastos diferidos...');
        const valor = this.lregistros.some(item => item?.mdatos?.esgastosdiferidos === true);
        console.log('Resultado de la validación:', valor);
        return valor;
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
