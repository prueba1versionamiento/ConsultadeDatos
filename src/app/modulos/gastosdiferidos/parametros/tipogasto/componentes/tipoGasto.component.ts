import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { TreeNode } from 'primeng/api';
import { SelectItem } from 'primeng/api';
import { TipoProductoGadComponent } from './_tipoProductoGad.component';
import { LovCuentasContablesComponent } from '@cima/modulos/contabilidad/lov/cuentascontables/componentes/lov.cuentasContables.component';
import { TipoProductoGadCamposComponent } from './_tipoProductoGadCampos.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { TreeTableModule } from 'primeng/treetable';
import { SelectButtonModule } from 'primeng/selectbutton';
import { AccionesArbolComponent } from '@cima/util/componentes/accionesarbol/componentes/accionesArbol.component';

@Component({
    selector: 'app-tipoGasto',
    templateUrl: 'tipoGasto.html',
    standalone: true,
    imports: [SharedModule, AccionesArbolComponent, TreeTableModule, SelectButtonModule, LovCuentasContablesComponent,
        TipoProductoGadCamposComponent, TipoProductoGadComponent]
})
export class TipoGastoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(TipoProductoGadComponent, { static: true })
    public tipoprodgad: TipoProductoGadComponent;

    @ViewChild(TipoProductoGadCamposComponent, { static: false })
    public tipoprodacfcampos: TipoProductoGadCamposComponent;

    @ViewChild('lovctacompra', { static: false })
    private lovctacompra: LovCuentasContablesComponent;

    @ViewChild('ctaActivo', { static: false })
    private lovCtaActivo: LovCuentasContablesComponent;

    @ViewChild('ctaActivoDep', { static: false })
    private lovCtaActivoDep: LovCuentasContablesComponent;

    @ViewChild('ctaDepreciacion', { static: false })
    private lovCtaDepreciacion: LovCuentasContablesComponent;

    @ViewChild('ctaDepreciacionDep', { static: false })
    private lovCtaDepreciacionDep: LovCuentasContablesComponent;

    @ViewChild('ctaGasto', { static: false })
    private lovCtaGasto: LovCuentasContablesComponent;

    public root: any = [];

    public nodoSeleccionado: TreeNode;

    private nuevoNodo: TreeNode;

    public tiposnodo: SelectItem[];

    public lmetodosdepreciacion: SelectItem[] = [{ label: '...', value: null }];

    public ltipofechadepreciacion: SelectItem[] = [{ label: '...', value: null }];

    public lfrecuencia: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TgenTipoProducto', 'TGENTIPOPRODUCTO', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.llamarnuevo = false;
        this.mfiltrosigual.pk_cmodulo = this.mod;
        this.mfiltrosigual.pk_cproducto = 1;

        this.tiposnodo = [];
        this.tiposnodo.push({ label: 'Clase Padre', value: false });
        this.tiposnodo.push({ label: 'Clase Final', value: true });
    }

    ngAfterViewInit() {
        this.consultarCatalogos();
        this.consultar();
    }

    crearNuevo() {
        this.obtenerSecuenciaMenu();
    }

    actualizar() {
        if (this.registro.nivel === 1 && this.registro.eshoja) {
            this.registro.nombrebreadcrumb = this.registro.nombre;
        }
        super.actualizar();
        this.tipoprodgad.actualizar();

        // Si el nuevoNodo no es nulo, entonces se esta agregando un nodo a un nodo padre
        if (this.nuevoNodo != null) {
            this.nuevoNodo.data.nombre = this.registro.nombre;

            if (!this.registro.eshoja) {
                this.nuevoNodo.data.type = 'Folder';
                this.nuevoNodo.children = [];
            }
            this.nodoSeleccionado.children.push(this.clone(this.nuevoNodo));
        } else {
            // De lo contrario se esta editando un nodo cualquiera
            // Actualiza registro tgentipoproducto en nodo
            this.actualizaNodoSeleccionado(this.nodoSeleccionado, this.registro);
            // Actualiza registro tacftipoproducto en nodo
            this.actualizaNodoSeleccionado(this.nodoSeleccionado, this.tipoprodgad.registro, 'regGad');
        }

        // Actualiza arbol
        let breadcrumb = '';
        if (this.registro.nivel === 1) {
            this.actualizaDatosAcfNodoshijos(this.nodoSeleccionado, this.tipoprodgad.registro, breadcrumb);
        } else {
            if (this.nuevoNodo != null) {
                const nodoPadre: TreeNode = this.obtenerNodoPadreNivel1(this.nodoSeleccionado);
                this.actualizaDatosAcfNodoshijos(nodoPadre, nodoPadre.data.regGad, breadcrumb);
            }
        }

        this.nuevoNodo = null;
        this.root = [...this.root];
    }

    obtenerNodoPadreNivel1(nodo): TreeNode {
        if (nodo.data.reg.nivel === 1) {
            return nodo;
        } else {
            return this.obtenerNodoPadreNivel1(nodo.parent);
        }
    }

    eliminar() {
        super.eliminar();
        this.tipoprodgad.eliminar();
        // Se eliminan los registros hijos del nodo a eliminar
        this.eliminarRegistrosNodos(this.nodoSeleccionado);

        // Se eliminan los nodos hijos del nodo a eliminar
        this.nodoSeleccionado.parent.children = this.nodoSeleccionado.parent.children.filter(n => n.data.reg.idreg !== this.nodoSeleccionado.data.reg.idreg);
        this.root = [...this.root];
    }

    cancelar() {
        super.cancelar();
        this.tipoprodgad.cancelar();
        this.nuevoNodo = null;
    }

    public selectRegistro(nodo: TreeNode) {
        this.nodoSeleccionado = nodo;
        super.selectRegistro(this.nodoSeleccionado.data.reg);
        this.tipoprodgad.selectRegistro(this.nodoSeleccionado.data.regGad);
        this.tipoprodacfcampos.regActualTipo = this.tipoprodgad.registro;
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();

        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cproducto, t.pk.ctipoproducto', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.cantidad = 5000;
        this.addConsulta(consulta);

        const conTipoProdAcf = this.tipoprodgad.crearDtoConsulta();
        this.addConsultaPorAlias(this.tipoprodgad.alias, conTipoProdAcf);

        const conTipoProdAcfCampos = this.tipoprodacfcampos.crearDtoConsulta();
        this.addConsultaPorAlias(this.tipoprodacfcampos.alias, conTipoProdAcfCampos);

        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.tipoprodgad.mfiltrosigual.pk_cmodulo = this.mfiltrosigual.pk_cmodulo;
        this.tipoprodgad.mfiltrosigual.pk_cproducto = this.mfiltrosigual.pk_cproducto;
        this.tipoprodgad.fijarFiltrosConsulta();

        this.tipoprodacfcampos.mfiltrosigual.pk_cmodulo = this.mfiltrosigual.pk_cmodulo;
        this.tipoprodacfcampos.mfiltrosigual.pk_cproducto = this.mfiltrosigual.pk_cproducto;
        this.tipoprodacfcampos.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        this.tipoprodgad.postQuery(resp);
        this.tipoprodacfcampos.postQuery(resp);

        this.root = this.generarArbol();
        // Una vez que se ha generado el menu, se ha modificado la lista de registos de trabajo agregando el campo 'eshoja' en el mdatos de cada
        // registro, por tal motivo es necesario actualizar nuevamente la lista de registros originales
        // this.actualizaRegistrosOriginales();
    }

    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento

        super.addMantenimientoPorAlias(this.alias, this.getMantenimiento(1));
        super.addMantenimientoPorAlias(this.tipoprodgad.alias, this.tipoprodgad.getMantenimiento(2, false));
        super.addMantenimientoPorAlias(this.tipoprodacfcampos.alias, this.tipoprodacfcampos.getMantenimiento(3, false));

        super.grabar();
    }

    public crearDtoMantenimiento() {

    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        this.postCommitNodosArbol(resp, this.root[0]);

        this.tipoprodgad.postCommit(resp, this.getDtoMantenimiento(this.tipoprodgad.alias));
        this.tipoprodgad.postCommitNodosArbol(resp, this.root[0], 'regGad');

        this.tipoprodacfcampos.postCommit(resp, this.getDtoMantenimiento(this.tipoprodacfcampos.alias))
    }

    mostrarLovCtaCompra(): void {
        this.lovctacompra.mfiltros.movimiento = true;
        this.lovctacompra.consultar();
        this.lovctacompra.showDialog();
    }

    mostrarLovCtaActivo(): void {
        this.lovCtaActivo.mfiltros.movimiento = true;
        this.lovCtaActivo.consultar();
        this.lovCtaActivo.showDialog();
    }

    mostrarLovCtaActivoDep(): void {
        this.lovCtaActivoDep.mfiltros.movimiento = true;
        this.lovCtaActivoDep.consultar();
        this.lovCtaActivoDep.showDialog();
    }

    fijarLovCtaActivo(reg: any): void {
        this.tipoprodgad.registro.ccompania = reg.registro.pk.ccompania;
        this.tipoprodgad.registro.ccuenta = reg.registro.pk.ccuenta;
        this.tipoprodgad.registro.mdatos.ncuenta = reg.registro.nombre;
    }

    mostrarLovCtaDepreciacion(): void {
        this.lovCtaDepreciacion.mfiltros.movimiento = true;
        this.lovCtaDepreciacion.consultar();
        this.lovCtaDepreciacion.showDialog();
    }

    mostrarLovCtaDepreciacionDep(): void {
        this.lovCtaDepreciacionDep.mfiltros.movimiento = true;
        this.lovCtaDepreciacionDep.consultar();
        this.lovCtaDepreciacionDep.showDialog();
    }

    fijarLovCtaDepreciacion(reg: any): void {
        this.tipoprodgad.registro.cuentadepreciacion = reg.registro.pk.ccuenta;
        this.tipoprodgad.registro.mdatos.ncuentadepreciacion = reg.registro.nombre;
    }

    mostrarLovCtaGasto(): void {
        this.lovCtaGasto.mfiltros.movimiento = true;
        this.lovCtaGasto.consultar();
        this.lovCtaGasto.showDialog();
    }

    fijarLovCtaGasto(reg: any): void {
        this.tipoprodgad.registro.cuentagastodepreciacion = reg.registro.pk.ccuenta;
        this.tipoprodgad.registro.mdatos.ncuentagastodepreciacion = reg.registro.nombre;
    }

    private generarArbol(): TreeNode {
        const root = [
            {
                data: {
                    nombre: 'ROOT',
                    reg: { orden: '', mdatos: {}, pk: {} },
                    regGad: { orden: '', mdatos: {}, pk: {} },
                    type: 'Folder'
                },
                expanded: true,
                children: []
            }
        ];
        const lparents = this.getParents();
        for (const i in lparents) {
            if (lparents.hasOwnProperty(i)) {
                const item: any = lparents[i];
                const lchildren = this.getChildren(item);
                this.fillRecursively(root[0].children, item, lchildren);
            }
        }
        return root as TreeNode;
    }

    private getParents() {
        const lparents = [];
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const item: any = this.lregistros[i];
                if (this.estaVacio(item.cmodulopadre)) {
                    lparents.push(item);
                }
            }
        }
        return lparents;
    }

    private getChildren(parent: any) {
        const lchildren = [];
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const item: any = this.lregistros[i];
                if (!this.estaVacio(item.cmodulopadre) && (parent.pk.cmodulo === item.cmodulopadre && parent.pk.cproducto === item.cproductopadre && parent.pk.ctipoproducto === item.ctipoproductopadre)) {
                    lchildren.push(item);
                }
            }
        }
        return lchildren;
    }

    private obtenerAcfTipoProducto(parent) {
        let reg = null;
        for (const item of this.tipoprodgad.lregistros) {
            if (item.pk.cmodulo === parent.pk.cmodulo && item.pk.cproducto === parent.pk.cproducto && item.pk.ctipoproducto === parent.pk.ctipoproducto) {
                reg = item;
                break;
            }
        }
        if (reg == null) {
            this.tipoprodgad.crearNuevo();
            this.tipoprodgad.registro.pk.ctipoproducto = parent.pk.ctipoproducto;
            this.tipoprodgad.actualizar();
            for (const item of this.tipoprodgad.lregistros) {
                if (item.pk.cmodulo === parent.pk.cmodulo && item.pk.cproducto === parent.pk.cproducto && item.pk.ctipoproducto === parent.pk.ctipoproducto) {
                    reg = item;
                    break;
                }
            }
        }
        return reg;
    }

    private fillRecursively(rootlist: any[], parent: any, lchildren: any[]) {
        const itemTipoProd = this.obtenerAcfTipoProducto(parent);
        if (!parent.eshoja) {
            const treeparent = {
                data: {
                    nombre: parent.nombre,
                    reg: parent,
                    regGad: itemTipoProd,
                    type: 'Folder',
                },
                expanded: false,
                children: []
            };
            rootlist.push(treeparent);

            for (const i in lchildren) {
                if (lchildren.hasOwnProperty(i)) {
                    const item: any = lchildren[i];
                    const lchildrenin = this.getChildren(item);
                    this.fillRecursively(treeparent.children, item, lchildrenin);
                }
            }
        } else {
            const treeparent = {
                data: {
                    nombre: parent.nombre,
                    reg: parent,
                    regGad: itemTipoProd,
                    type: 'Document'
                }
            };
            rootlist.push(treeparent);
        }
    }

    eliminarRegistrosNodos(nodo: TreeNode) {
        if (!this.estaVacio(nodo.children)) {
            for (const i in nodo.children) {
                if (nodo.children.hasOwnProperty(i)) {
                    this.eliminarRegistrosNodos(nodo.children[i]);
                    // tgentipoproducto
                    super.selectRegistro(nodo.data.reg);
                    super.eliminar();

                    // tacftipoproducto
                    this.tipoprodgad.selectRegistro(nodo.data.regGad);
                    this.tipoprodgad.eliminar();
                }
            }
        } else {
            // tgentipoproducto
            super.selectRegistro(nodo.data.reg);
            super.eliminar();

            // tacftipoproducto
            this.tipoprodgad.selectRegistro(nodo.data.regGad);
            this.tipoprodgad.eliminar();
        }
    }

    actualizaDatosAcfNodoshijos(nodo: TreeNode, regAcfPadre, breadcrumb) {
        if (nodo.data.nombre && nodo.data.nombre === 'ROOT') {
            return;
        }

        if (this.estaVacio(breadcrumb)) {
            breadcrumb = nodo.data.reg.nombre.toUpperCase();
        }

        if (!this.estaVacio(nodo.children)) {
            for (const i in nodo.children) {
                if (nodo.children.hasOwnProperty(i)) {
                    // tacftipoproducto
                    this.actualizaDatosRegActf(nodo, regAcfPadre, breadcrumb);
                    this.actualizaDatosAcfNodoshijos(nodo.children[i], regAcfPadre, breadcrumb);
                }
            }
        } else {
            // tacftipoproducto
            this.actualizaDatosRegActf(nodo, regAcfPadre, breadcrumb);
        }
    }

    actualizaDatosRegActf(nodo, regAcfPadre, breadcrumb) {
        this.tipoprodgad.selectRegistro(nodo.data.regGad);
        this.tipoprodgad.registro.mesesvidautil = regAcfPadre.mesesvidautil;
        this.tipoprodgad.registro.cdetallemetododeprec = regAcfPadre.cdetallemetododeprec;
        this.tipoprodgad.registro.cdetallefechadeprec = regAcfPadre.cdetallefechadeprec;

        this.tipoprodgad.registro.ctipoproductocampo = regAcfPadre.pk.ctipoproducto;
        this.tipoprodgad.actualizar();

        // Actualiza registro tacftipoproducto en nodo
        // nodo.data.regGad = this.tipoprodgad.registro;
        this.actualizaNodoSeleccionado(nodo, this.tipoprodgad.registro, 'regGad');

        if (nodo.data.reg.eshoja) {
            super.selectRegistro(nodo.data.reg);
            this.registro.nombrebreadcrumb = breadcrumb;
            super.actualizar();

            // Actualiza registro tacftipoproducto en nodo
            this.actualizaNodoSeleccionado(nodo, this.registro, 'reg');
        }
    }

    private obtenerSecuenciaMenu() {
        const metadataMantenimiento: any = new Object();

        metadataMantenimiento.CODMODULOORIGEN = this.mod;
        metadataMantenimiento.CODTRANSACCIONORIGEN = this.tran;
        metadataMantenimiento.cmodulo = 0;
        metadataMantenimiento.ctransaccion = 101;
        metadataMantenimiento.NSECUENCIA = 'TIPOPRODGAD';

        this.appService.dtoServicios.ejecutarRestMantenimiento(metadataMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(
            resp => {
                this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: true }); // solo presenta errores.
                const secuencia = resp.secuencia;

                if (this.estaVacio(secuencia)) {
                    this.mostrarMensajeError('SECUENCIA NO GENERADA');
                    return;
                }

                /*Cuando se obtiene la secuencia se invoca al logica de nuevo*/
                super.crearNuevo();
                this.registro.optlock = 0;
                this.registro.activo = true;
                this.registro.pk.cmodulo = this.mfiltrosigual.pk_cmodulo;
                this.registro.pk.cproducto = this.mfiltrosigual.pk_cproducto;
                this.registro.pk.ctipoproducto = secuencia;

                if (!this.estaVacio(this.nodoSeleccionado.data.reg.pk.cmodulo)) {
                    this.registro.cmodulopadre = this.nodoSeleccionado.data.reg.pk.cmodulo;
                    this.registro.cproductopadre = this.nodoSeleccionado.data.reg.pk.cproducto;
                    this.registro.ctipoproductopadre = this.nodoSeleccionado.data.reg.pk.ctipoproducto;
                }
                this.registro.nivel = this.nodoSeleccionado.data.reg.nivel ? this.nodoSeleccionado.data.reg.nivel + 1 : 1;

                this.registro.eshoja = true;
                if (this.registro.nivel === 1) {
                    this.registro.eshoja = false;
                }

                this.tipoprodgad.crearNuevo();
                this.tipoprodgad.registro.pk.ctipoproducto = secuencia;
                if (this.nodoSeleccionado.data.regGad.mesesvidautil) {
                    this.tipoprodgad.registro.mesesvidautil = this.nodoSeleccionado.data.regGad.mesesvidautil;
                }

                this.nuevoNodo = {
                    data: {
                        nombre: '',
                        reg: this.registro,
                        regGad: this.tipoprodgad.registro,
                        type: 'Document'
                    }
                };
            },
            error => {
                this.appService.dtoServicios.manejoError(this.tabid, error);
                this.grabo = false;
            }
        );
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const mfiltrosMetodo: any = { pk_ccatalogo: 9373, activo: true };
        const consultaProf = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, mfiltrosMetodo);
        consultaProf.cantidad = 20;
        this.addConsultaCatalogos('METODODEPREC', consultaProf, this.lmetodosdepreciacion, super.llenaListaCatalogo, 'pk.cdetalle');


        const mfiltrosTipoFecha: any = { pk_ccatalogo: 9374, activo: true };
        const consultaEtnia = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, mfiltrosTipoFecha);
        consultaEtnia.cantidad = 20;
        this.addConsultaCatalogos('TIPOFECHADEPREC', consultaEtnia, this.ltipofechadepreciacion, super.llenaListaCatalogo, 'pk.cdetalle');

        // const consultaFrec = super.crearConsulta('TgenFrecuencia', 'Y', 't.nombre', {}, {});
        // consultaFrec.cantidad = 100;
        // this.addConsultaCatalogos('FRECUENCIA', consultaFrec, this.lfrecuencia, super.llenaListaCatalogo, 'pk');


        this.ejecutarConsultaCatalogos();
    }
}
