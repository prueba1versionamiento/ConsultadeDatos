
import { ConfirmationService } from 'primeng/api';
import { Component, OnInit, AfterViewInit, Input, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { IngresoFacturaComponent } from '../../../componentes/ingresoFactura.component';
import { FileUpload } from 'primeng/fileupload';
import { environment } from 'src/environments/environment';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { CimaUtil } from '@cima/libreria/util/componentes/cima-util.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-retencion-consolidado',
    templateUrl: '_retencionConsolidado.html',
    standalone: true,
    imports: [SharedModule]
})
export class RetencionConsolidadoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @Input()
    ingresoventa: IngresoFacturaComponent;

    @ViewChild('fileuploadcomprobante', { static: false })
    private fileuploadcomprobante: FileUpload;

    public lretencionescontributentes = [];

    public lretencionesfinalitems = [];

    public lretencionesfinalagrupado = [];

    totalretencion = 0;

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'TvenRetConsolidado', 'RETENCIONCONSOLIDADOVENTA', false, true)
    }

    ngOnInit(): void {
        this.componentehijo = this;
        super.init();
    }

    ngAfterViewInit(): void {
    }

    crearNuevo() {
        super.crearNuevo();
        if (!this.estaVacio(this.ingresoventa.retencion.registro.pk.cretencion)) {
            this.registro.pk.cretencion = this.ingresoventa.retencion.registro.pk.cretencion;
            this.registro.pk.cfactura = this.ingresoventa.retencion.registro.pk.cfactura;
            this.registro.pk.ccompania = this.ingresoventa.retencion.registro.pk.ccompania;
        }
    }

    actualizar() {
        super.actualizar();
    }

    eliminar() {
        super.eliminar();
    }

    eliminarImpuesto(reg: any) {
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    consultar() {
        if (this.estaVacio(this.mfiltros.pk_cfactura)) {
            return;
        }
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cfactura', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TtrbTipoImpuesto', 'nombre', 'ntipoimpuesto', 'i.pk = (select a.ctipoimpuesto from TtrbImpuesto a where a.pk = t.pk.cimpuesto)');
        consulta.addSubquery('TtrbImpuesto', 'clegal', 'clegal', 'i.pk = t.pk.cimpuesto');

        consulta.cantidad = 100;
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
        this.sumarTotales();
    }

    grabar(): void {
        this.actualizar();
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    validaGrabar() {
        return super.validaGrabar('NO HA REALIZADO LA VALIDACIÓN DEL FORMULARIO[INFORMACION GENERAL]');
    }

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }

    /**
     * Calcula la retencion de la factura
     */
    calcularRetencion(esCargaEdicionFactura = false) {
        this.lretencionesfinalitems = [];

        for (const itemdetalle of this.ingresoventa.detalle.lregistros) {
            let lretencionesimpuestositem = this.obtenerImpuestosDetalle(itemdetalle, true);
            this.calcularRetencionesItemDetalle(itemdetalle, lretencionesimpuestositem)
        }

        // agrupar retenciones por cimpuesto
        this.agruparRetencionesAgrupado();
        // actualiza lista de retenciones
        if (!esCargaEdicionFactura) {
            this.actualizarRetencionesAgrupado();
            this.ingresoventa.retencionDetalle.actualizarRetencionesDetalle(this.lretencionesfinalitems);
        }
        this.sumarTotales();
    }

    /**
     * agrupa las retenciones que se calcularon por item
     */
    agruparRetencionesAgrupado() {
        let mretenciones = {};
        for (const itemretencion of this.lretencionesfinalitems) {
            let mretenciongrupo = mretenciones[itemretencion.cimpuesto];
            if (this.estaVacio(mretenciongrupo)) {
                mretenciongrupo = {
                    ctipoimpuesto: itemretencion.ctipoimpuesto,
                    ntipoimpuesto: itemretencion.ntipoimpuesto,
                    cimpuesto: itemretencion.cimpuesto,
                    clegal: itemretencion.clegal,
                    ctipoimpuestoretiene: itemretencion.ctipoimpuestoretiene,
                    ntipoimpuestoretiene: null,
                    baseimponible: 0,
                    porcentaje: itemretencion.porcentaje,
                    valorretenido: 0
                };

                mretenciones[itemretencion.cimpuesto] = mretenciongrupo;
            }

            mretenciongrupo.baseimponible = parseFloat((mretenciongrupo.baseimponible + itemretencion.baseimponible).toFixed(2));
            mretenciongrupo.valorretenido = parseFloat((mretenciongrupo.valorretenido + itemretencion.valorretenido).toFixed(2));
        }

        // VALIDA CAMBIO BASE IMP AL TOTAL DE LA FACTURA
        // Valida si calcula retenciones en base a totales
        let cambiabaseimpiva = this.esCambioBaseImponibleIva(this.ingresoventa.detalle.ctipoimpuestoretencioniva, mretenciones);
        let cambiabaseimprenta = this.esCambioBaseImponible(this.ingresoventa.detalle.ctipoimpuestoretencionrenta, mretenciones);
        for (const i in mretenciones) {
            let retencioncons = mretenciones[i];
            // Si la retencion es de IVA y la variable "cambiabaseimpiva==true"
            // Entonces se busca y se suma los impuestos consolidado IVA en "impuestoConsolidado"
            // y cambia base imponible al total de la factura siempre y cuando exista un solo % retencion iva
            if (retencioncons.ctipoimpuestoretiene == this.ingresoventa.detalle.impuestoivavigente.ctipoimpuesto && cambiabaseimpiva) {
                let sumaIvaConsolidadoFact = 0;
                for (const item of this.ingresoventa.detalle.impuestoConsolidado.lregistros) {
                    if (item.mdatos.ctipoimpuesto == retencioncons.ctipoimpuestoretiene && item.porcentaje > 0) {
                        sumaIvaConsolidadoFact += item.valor;
                    }
                }
                retencioncons.baseimponible = sumaIvaConsolidadoFact;
                retencioncons.valorretenido = CimaUtil.redondear((retencioncons.baseimponible * retencioncons.porcentaje) / 100);

            }
            else if (retencioncons.ctipoimpuesto == this.ingresoventa.detalle.ctipoimpuestoretencionrenta && cambiabaseimprenta) {
                retencioncons.baseimponible = this.ingresoventa.comprobante.registro.subtotal;
                retencioncons.valorretenido = CimaUtil.redondear((retencioncons.baseimponible * retencioncons.porcentaje) / 100);
            }

            retencioncons.valorretenido = CimaUtil.redondear((retencioncons.baseimponible * retencioncons.porcentaje) / 100);
        }
        // FIN VALIDA CAMBIO BASE IMP AL TOTAL DE LA FACTURA

        this.lretencionesfinalagrupado = this.obtenerListaFromObjeto(mretenciones);
    }

    /**
     * Verifica si cambia la base imponible. 
     * Para esto verifica que todos los items de la factura tengan un solo %(codigo) de retención y que no exista algun item
     * con con retencion editable
     */
    esCambioBaseImponible(ctipoimpuesto, mretenciones) {
        let tieneretencionallitems = true;
        for (const itemdetalle of this.ingresoventa.detalle.lregistros) {
            let lretencionesitem = this.obtenerImpuestosDetalle(itemdetalle, true);
            let tieneretitem = false;
            for (const itemretencion of lretencionesitem) {
                if (itemretencion.mdatos.ctipoimpuesto == ctipoimpuesto) {
                    tieneretitem = true;
                    break
                }
            }

            if (!tieneretitem) {
                tieneretencionallitems = false;
                break;
            }
        }

        let cantidadporcentajes = 0; // Cantidad de codigos de retencion
        for (const i in mretenciones) {
            let retencioncons = mretenciones[i];
            if (retencioncons.ctipoimpuesto == ctipoimpuesto) {
                cantidadporcentajes++;
            }
        }

        return tieneretencionallitems && cantidadporcentajes == 1 && !this.existeRetencionEditable(ctipoimpuesto);
    }

    /**
     * Verifica si cambia la base imponible.
     */
    esCambioBaseImponibleIva(ctipoimpuesto, mretenciones) {
        let esporitem = false;
        for (const itemdetalle of this.ingresoventa.detalle.lregistros) {
            let lretencionesitem = this.obtenerImpuestosDetalle(itemdetalle, true);
            let limpuestositem = this.obtenerImpuestosDetalle(itemdetalle, false);

            let tieneretencioniva = false;
            for (const itemretencion of lretencionesitem) {
                let ctipoimpuestoretiene = itemretencion.mdatos.ctipoimpuestoretiene;
                if (!this.estaVacio(ctipoimpuestoretiene)) {
                    for (const itemimpuesto of limpuestositem) {
                        if (itemimpuesto.mdatos.ctipoimpuesto === ctipoimpuestoretiene) {
                            tieneretencioniva = true
                            if (itemimpuesto.porcentaje > 0 && itemretencion.porcentaje <= 0) {
                                esporitem = true;
                                break;
                            }
                        }
                    }
                }
                if (esporitem) {
                    break;
                }
            }

            if (!tieneretencioniva) {
                esporitem = true;
                break;
            }
        }

        let cantidadporcentajes = 0; // Cantidad de codigos de retencion IVA
        let tieneporcentajecero = false;
        for (const i in mretenciones) {
            let retencioncons = mretenciones[i];
            if (retencioncons.ctipoimpuesto == ctipoimpuesto) {
                cantidadporcentajes++;

                if (mretenciones.porcentaje <= 0) {
                    tieneporcentajecero = true;
                }
            }
        }

        return !esporitem && (cantidadporcentajes == 1 || (cantidadporcentajes == 2 && tieneporcentajecero));
    }

    /**
     * Verifica si existe alguna retencion editable o con porcentaje !100
     */
    existeRetencionEditable(ctipoimpuesto) {
        let tieneeditable = false;
        let lretenciones = [];
        for (const item of this.ingresoventa.detalle.impuestos.lregistros) {
            if (item.mdatos.esretencion && item.mdatos.ctipoimpuesto == ctipoimpuesto) {
                lretenciones.push(item);
            }
        }

        for (const retencion of lretenciones) {
            if (retencion.baseimponibleeditable || (!this.estaVacio(retencion.baseimponibleporcentaje) && retencion.baseimponibleporcentaje != 100)) {
                tieneeditable = true;
                break;
            }
        }

        return tieneeditable;
    }

    /**
     * actualiza las retenciones calculadas
     */
    actualizarRetencionesAgrupado() {
        // elimina todos los registros actuales
        for (const itemretencion of this.lregistros) {
            this.selectRegistro(itemretencion);
            this.eliminar()
        }

        // inserta los nuevos registros calculados
        for (const mretenciongrupo of this.lretencionesfinalagrupado) {
            this.crearNuevo();
            this.registro.pk.cimpuesto = mretenciongrupo.cimpuesto;
            this.registro.baseimponible = mretenciongrupo.baseimponible;
            this.registro.porcentaje = mretenciongrupo.porcentaje;
            this.registro.valorretenido = mretenciongrupo.valorretenido;

            this.registro.mdatos.ntipoimpuesto = mretenciongrupo.ntipoimpuesto;
            this.registro.mdatos.ntipoimpuestoretiene = mretenciongrupo.ntipoimpuestoretiene;
            this.registro.mdatos.clegal = mretenciongrupo.clegal;
            this.actualizar();
        }
    }

    sumarTotales() {
        this.totalretencion = 0;
        for (const item of this.lregistros) {
            this.totalretencion += item.valorretenido;
        }
    }

    /**
     * Obtiene las retenciones por item de factura
     *
     * @param itemdetalle
     * @returns
     */
    obtenerImpuestosDetalle(itemdetalle, esretencion) {
        let lretenciones = [];
        for (const itemimpuesto of this.ingresoventa.detalle.impuestos.lregistros) {
            let esretencionitem = this.estaVacio(itemimpuesto.mdatos.esretencion) ? false : itemimpuesto.mdatos.esretencion;
            if (itemdetalle.pk.cdetalle == itemimpuesto.pk.cdetalle && esretencionitem == esretencion) {
                lretenciones.push(itemimpuesto);
            }
        }

        return lretenciones;
    }

    /**
     * Obtiene la parametrizacion de retenciones a realizar por parte del proveedor(vende) al comprador
     *
     * @returns
     */
    obtenerRetencionesComprador() {
        const ctipocontribuyentecompra = this.ingresoventa.personaCliente.registro.ctipocontribuyente; // tipo de conttribuyente del proveedor(vende)
        let lretenciones = [];
        if (this.lretencionescontributentes) {
            for (const itemretencion of this.lretencionescontributentes) {
                if (itemretencion.ctipocontribuyentecompra == ctipocontribuyentecompra && itemretencion.ctipocontribuyentevende == this.mcampos.ctipocontribuyentevendedor) {
                    lretenciones.push(itemretencion);
                }
            }
        }

        return lretenciones;
    }

    /**
     * Calcula las retenciones por item de factura
     *
     * @param itemdetalle
     * @param lretencionescompradorparam
     * @param limpuestositemdetalle
     */
    calcularRetencionesItemDetalle(itemdetalle, lretencionesimpuestositem) {
        // primero genera las retenciones a nivel de item de factura
        for (const retencionimpuestoitem of lretencionesimpuestositem) {
            const existetiporetencion = this.existeTipoRetencionItemDetalle(itemdetalle, retencionimpuestoitem.mdatos.ctipoimpuesto);

            // si no existe el tipo de retencion para el itemdetalle entonces lo genera
            if (!existetiporetencion) {
                this.generarRetencionItemDetalle(itemdetalle, retencionimpuestoitem);
            }
        }

        // // obtiene la lista de retenciones a aplicar al item: verifica si es por producto o servicio de inventario o activo fijo
        // let lretencionesaplicablesitem = this.obtenerRetencionesAplicablesItem(itemdetalle, lretencionescompradorparam)

        // // genera las retenciones a partir de la lista de retenciones aplicables al item, si lel tipo de retencion ya se genero anteriormente ya no genera
        // for (const itemretencionparam of lretencionesaplicablesitem) {
        //     const existetiporetencion = this.existeTipoRetencionItemDetalle(itemdetalle, itemretencionparam.mdatos.ctipoimpuesto);

        //     // si no existe el tipo de retencion para el itemdetalle entonces lo genera
        //     if (!existetiporetencion) {
        //         this.generarRetencionItemParam(itemdetalle, itemretencionparam);
        //     }
        // }
    }

    /**
     * Filtra las retenciones aplicables al modulo, producto a partir de la lista de parametros de retenciones por comprador
     * @param itemdetalle
     * @param lretencionescompradorparam
     * @returns
     */
    obtenerRetencionesAplicablesItem(itemdetalle, lretencionescompradorparam) {
        let lretenciones = [];
        for (const itemretencionparam of lretencionescompradorparam) {
            if (itemdetalle.cmodulo === itemretencionparam.cmodulo && itemdetalle.cproducto === itemretencionparam.cproducto) {
                lretenciones.push(itemretencionparam);
            }
        }
        return lretenciones;
    }

    /**
     * Verifica si existe el tipo de impuesto(retencion) en la lista de retenciones final de items
     * @param itemdetalle
     * @param ctipoimpuesto
     * @returns
     */
    existeTipoRetencionItemDetalle(itemdetalle, ctipoimpuesto) {
        let existe = false;
        for (const itemretencion of this.lretencionesfinalitems) {
            if (itemretencion.cdetalle == itemdetalle.pk.cdetalle && itemretencion.ctipoimpuesto == ctipoimpuesto) {
                existe = true;
                break;
            }
        }
        return existe;
    }

    /**
     * Genera la retencion desde el item detalle de la factura
     */
    generarRetencionItemDetalle(itemdetalle, itemretencionimpuesto) {
        let ctipoimpuestoretiene = itemretencionimpuesto.mdatos.ctipoimpuestoretiene;
        let limpuestositem = this.obtenerImpuestosDetalle(itemdetalle, false);

        // si tiene ctipoimpuestoretiene, busca los impuestos a retener
        if (!this.estaVacio(ctipoimpuestoretiene)) {
            for (const itemimpuesto of limpuestositem) {
                if (itemimpuesto.mdatos.ctipoimpuesto === ctipoimpuestoretiene) {
                    let baseimponibleretencion = itemimpuesto.valor;
                    if (this.estaVacio(baseimponibleretencion) || baseimponibleretencion <= 0) {
                        itemretencionimpuesto.baseimponible = 0;
                        itemretencionimpuesto.valor = 0;
                        continue;
                    }

                    let mretencion = {
                        cdetalle: null,
                        ctipoimpuesto: null,
                        cimpuesto: null,
                        clegal: null,
                        ntipoimpuesto: null,
                        ctipoimpuestoretiene: null,
                        ntipoimpuestoretiene: null,
                        baseimponible: 0,
                        porcentaje: null,
                        valorretenido: 0
                    };

                    mretencion.cdetalle = itemretencionimpuesto.pk.cdetalle;
                    mretencion.cimpuesto = itemretencionimpuesto.pk.cimpuesto;
                    mretencion.clegal = itemretencionimpuesto.mdatos.clegal;

                    mretencion.ctipoimpuesto = itemretencionimpuesto.mdatos.ctipoimpuesto;
                    mretencion.ntipoimpuesto = itemretencionimpuesto.mdatos.ntipoimpuesto;
                    mretencion.ctipoimpuestoretiene = ctipoimpuestoretiene;
                    mretencion.ntipoimpuestoretiene = itemretencionimpuesto.mdatos.ntipoimpuestoretiene;

                    mretencion.baseimponible = baseimponibleretencion;
                    mretencion.porcentaje = itemretencionimpuesto.porcentaje;

                    if (itemretencionimpuesto.baseimponibleeditable) {
                        if (this.estaVacio(itemretencionimpuesto.baseimponible)) {
                            itemretencionimpuesto.baseimponible = baseimponibleretencion;
                        }
                    } else {
                        itemretencionimpuesto.baseimponible = baseimponibleretencion;
                        if (!this.estaVacio(itemretencionimpuesto.baseimponibleporcentaje) && itemretencionimpuesto.baseimponibleporcentaje != 100) {
                            itemretencionimpuesto.baseimponible = CimaUtil.redondear((itemretencionimpuesto.baseimponible * itemretencionimpuesto.baseimponibleporcentaje) / 100);
                        }
                    }
                    mretencion.baseimponible = itemretencionimpuesto.baseimponible;
                    mretencion.valorretenido = CimaUtil.redondear((itemretencionimpuesto.baseimponible * itemretencionimpuesto.porcentaje) / 100);
                    itemretencionimpuesto.valor = mretencion.valorretenido;

                    this.lretencionesfinalitems.push(mretencion);
                }
            }
        } else {
            // de lo contrario retiene la base imponible
            let baseimponibleretencion = itemdetalle.total;

            let mretencion = {
                cdetalle: null,
                ctipoimpuesto: null,
                cimpuesto: null,
                clegal: null,
                ntipoimpuesto: null,
                ctipoimpuestoretiene: null,
                ntipoimpuestoretiene: null,
                baseimponible: 0,
                porcentaje: null,
                valorretenido: 0
            };

            mretencion.cdetalle = itemdetalle.pk.cdetalle;
            mretencion.cimpuesto = itemretencionimpuesto.pk.cimpuesto;
            mretencion.clegal = itemretencionimpuesto.mdatos.clegal;

            mretencion.ctipoimpuesto = itemretencionimpuesto.mdatos.ctipoimpuesto;
            mretencion.ntipoimpuesto = itemretencionimpuesto.mdatos.ntipoimpuesto;

            mretencion.baseimponible = baseimponibleretencion;
            mretencion.porcentaje = itemretencionimpuesto.porcentaje;

            if (itemretencionimpuesto.baseimponibleeditable) {
                if (this.estaVacio(itemretencionimpuesto.baseimponible)) {
                    itemretencionimpuesto.baseimponible = baseimponibleretencion;
                }
            } else {
                itemretencionimpuesto.baseimponible = baseimponibleretencion;
                if (!this.estaVacio(itemretencionimpuesto.baseimponibleporcentaje) && itemretencionimpuesto.baseimponibleporcentaje != 100) {
                    itemretencionimpuesto.baseimponible = CimaUtil.redondear((itemretencionimpuesto.baseimponible * itemretencionimpuesto.baseimponibleporcentaje) / 100);
                }
            }
            mretencion.valorretenido = CimaUtil.redondear((itemretencionimpuesto.baseimponible * itemretencionimpuesto.porcentaje) / 100);
            itemretencionimpuesto.valor = mretencion.valorretenido;

            this.lretencionesfinalitems.push(mretencion);
        }
    }

    /**
    * Genera la retencion desde la parametrizacion de retenciones
    */
    generarRetencionItemParam(itemdetalle, itemretencionparam) {
        let ctipoimpuestoretiene = itemretencionparam.mdatos.ctipoimpuestoretiene;
        let limpuestositem = this.obtenerImpuestosDetalle(itemdetalle, false);

        // si tiene ctipoimpuestoretiene, busca los impuestos a retener
        if (!this.estaVacio(ctipoimpuestoretiene)) {
            for (const itemimpuesto of limpuestositem) {
                if (itemimpuesto.mdatos.ctipoimpuesto === ctipoimpuestoretiene) {
                    let baseimponibleretencion = itemimpuesto.valor;
                    if (this.estaVacio(baseimponibleretencion) || baseimponibleretencion <= 0) {
                        continue;
                    }

                    let mretencion = {
                        cdetalle: null,
                        ctipoimpuesto: null,
                        cimpuesto: null,
                        clegal: null,
                        ntipoimpuesto: null,
                        ctipoimpuestoretiene: null,
                        ntipoimpuestoretiene: null,
                        baseimponible: 0,
                        porcentaje: null,
                        valorretenido: 0
                    };

                    mretencion.cdetalle = itemimpuesto.pk.cdetalle;
                    mretencion.cimpuesto = itemretencionparam.cimpuesto;
                    mretencion.clegal = itemretencionparam.mdatos.clegal;

                    mretencion.ctipoimpuesto = itemretencionparam.mdatos.ctipoimpuesto;
                    mretencion.ntipoimpuesto = itemretencionparam.mdatos.ntipoimpuesto;

                    mretencion.baseimponible = baseimponibleretencion;
                    mretencion.porcentaje = itemretencionparam.mdatos.porcentaje;
                    mretencion.valorretenido = parseFloat(((mretencion.baseimponible * mretencion.porcentaje) / 100).toFixed(2));

                    this.lretencionesfinalitems.push(mretencion);

                    itemretencionparam.baseimponible = baseimponibleretencion;
                }
            }
        } else {
            // de lo contrario retiene la base imponible
            let baseimponibleretencion = itemdetalle.total;

            let mretencion = {
                cdetalle: null,
                ctipoimpuesto: null,
                cimpuesto: null,
                clegal: null,
                ntipoimpuesto: null,
                ctipoimpuestoretiene: null,
                ntipoimpuestoretiene: null,
                baseimponible: 0,
                porcentaje: null,
                valorretenido: 0
            };

            mretencion.cdetalle = itemdetalle.pk.cdetalle;
            mretencion.cimpuesto = itemretencionparam.cimpuesto;
            mretencion.clegal = itemretencionparam.mdatos.clegal;

            mretencion.ctipoimpuesto = itemretencionparam.mdatos.ctipoimpuesto;
            mretencion.ntipoimpuesto = itemretencionparam.mdatos.ntipoimpuesto;

            mretencion.baseimponible = baseimponibleretencion;
            mretencion.porcentaje = itemretencionparam.mdatos.porcentaje;
            mretencion.valorretenido = parseFloat(((mretencion.baseimponible * mretencion.porcentaje) / 100).toFixed(2));

            this.lretencionesfinalitems.push(mretencion);

            itemretencionparam.baseimponible = baseimponibleretencion;
        }
    }

    onSelectArchivoComprobante(event) {
        const file = event.files[0];
        this.nombreArchivoGeneral = file.name;
        const fReader = new FileReader();
        fReader.addEventListener('loadend', this.validarArchivoRetencion);
        fReader.readAsDataURL(file);
    }

    validarArchivoRetencion = (event) => {
        const rqMant: any = new Object();
        rqMant.CODMODULOORIGEN = this.mod;
        rqMant.CODTRANSACCIONORIGEN = this.tran;
        rqMant.cmodulo = 15;
        rqMant.ctransaccion = 14;
        rqMant.cfactura = this.ingresoventa.comprobante.registro.pk.cfactura;
        rqMant.comprobantexml = event.srcElement.result.split('base64,')[1];

        this.appService.dtoServicios.ejecutarRestMantenimiento(rqMant, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(
            resp => {
                this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: true }); // solo presenta errores.
                if (resp.cod == 'OK') {
                    this.ingresoventa.retencion.consultar();
                    this.ingresoventa.movContab.consultar();
                }

                this.fileuploadcomprobante.clear();
            },
            error => {
                this.appService.dtoServicios.manejoError(this.tabid, error);
                this.grabo = false;
                this.fileuploadcomprobante.clear();
            }
        );
    }
}
