import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { TreeNode } from 'primeng/api';
import { SelectItem } from 'primeng/api';
import { CategoriasInvComponent } from './_categoriasInv.component';
import { LovCuentasContablesComponent } from '@cima/modulos/contabilidad/lov/cuentascontables/componentes/lov.cuentasContables.component';
import { CategoriasCamposComponent } from './_categoriasCampos.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { AccionesArbolComponent } from '@cima/util/componentes/accionesarbol/componentes/accionesArbol.component';
import { TreeTableModule } from 'primeng/treetable';
import { SelectButtonModule } from 'primeng/selectbutton';

@Component({
    selector: 'app-categorias',
    templateUrl: 'categorias.html',
    standalone: true,
    imports: [SharedModule, AccionesArbolComponent, TreeTableModule, SelectButtonModule, LovCuentasContablesComponent,
        CategoriasCamposComponent, CategoriasInvComponent]
})
export class CategoriasComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(CategoriasInvComponent, { static: true })
    public tipoprodinv: CategoriasInvComponent;

    @ViewChild(CategoriasCamposComponent, { static: false })
    public tipoprodinvcampos: CategoriasCamposComponent;

    @ViewChild('lovctacompra', { static: false })
    private lovctacompra: LovCuentasContablesComponent;

    @ViewChild('lovctagastoventa', { static: false })
    private lovctagastoventa: LovCuentasContablesComponent;

    public root: any = [];

    public nodoSeleccionado: TreeNode;

    private nuevoNodo: TreeNode;

    public tiposnodo: SelectItem[];

    public lproductos: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TgenTipoProducto', 'TGENTIPOPRODUCTO', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.llamarnuevo = false;
        this.mfiltrosigual.pk_cmodulo = this.mod;

        this.tiposnodo = [];
        this.tiposnodo.push({ label: 'Categoría padre', value: false });
        this.tiposnodo.push({ label: 'Categoría', value: true });
    }

    ngAfterViewInit() {
        this.consultarCatalogos();
    }

    crearNuevo() {
        this.obtenerSecuenciaMenu();
    }

    actualizar() {
        if (this.registro.nivel === 1 && this.registro.eshoja) {
            this.registro.nombrebreadcrumb = this.registro.nombre;
        }
        super.actualizar();
        this.tipoprodinv.actualizar();

        // Si el nuevoNodo no es nulo, entonces se esta agregando un nodo a un nodo padre
        if (this.nuevoNodo != null) {
            this.nuevoNodo.data.nombre = this.registro.nombre;

            if (!this.registro.eshoja) {
                this.nuevoNodo.data.type = 'Folder';
                this.nuevoNodo.children = [];
            }
            this.nodoSeleccionado.children.push(this.clone(this.nuevoNodo));
            this.nodoSeleccionado.expanded = true;
        } else {
            // De lo contrario se esta editando un nodo cualquiera
            // Actualiza registro tgentipoproducto en nodo
            this.actualizaNodoSeleccionado(this.nodoSeleccionado, this.registro);
            // Actualiza registro tacftipoproducto en nodo
            this.actualizaNodoSeleccionado(this.nodoSeleccionado, this.tipoprodinv.registro, 'regInv');
        }

        // Actualiza arbol
        let breadcrumb = '';
        if (this.registro.nivel === 1) {
            this.actualizaDatosAcfNodoshijos(this.nodoSeleccionado, this.tipoprodinv.registro, breadcrumb);
        } else {
            if (this.nuevoNodo != null) {
                const nodoPadre: TreeNode = this.obtenerNodoPadreNivel1(this.nodoSeleccionado);
                this.actualizaDatosAcfNodoshijos(nodoPadre, nodoPadre.data.regInv, breadcrumb);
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
        this.tipoprodinv.eliminar();
        // Se eliminan los registros hijos del nodo a eliminar
        this.eliminarRegistrosNodos(this.nodoSeleccionado);

        // Se eliminan los nodos hijos del nodo a eliminar
        this.nodoSeleccionado.parent.children = this.nodoSeleccionado.parent.children.filter(n => n.data.reg.idreg !== this.nodoSeleccionado.data.reg.idreg);
        this.root = [...this.root];
    }

    cancelar() {
        super.cancelar();
        this.tipoprodinv.cancelar();
        this.nuevoNodo = null;
    }

    public selectRegistro(nodo: TreeNode) {
        this.nodoSeleccionado = nodo;
        super.selectRegistro(this.nodoSeleccionado.data.reg);
        this.tipoprodinv.selectRegistro(this.nodoSeleccionado.data.regInv);
        this.tipoprodinvcampos.regActualTipo = this.tipoprodinv.registro;
    }

    consultar() {
        if (this.estaVacio(this.mfiltrosigual.pk_cproducto)) {
            this.mostrarMensajeError('FILTROS DE CONSULTA REQUERIDOS');
            return;
        }
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();

        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.cmodulopadre, t.pk.cproducto, t.pk.ctipoproducto', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.cantidad = 5000;
        this.addConsulta(consulta);

        const conTipoProdInv = this.tipoprodinv.crearDtoConsulta();
        this.addConsultaPorAlias(this.tipoprodinv.alias, conTipoProdInv);

        const conTipoProdInvCampos = this.tipoprodinvcampos.crearDtoConsulta();
        this.addConsultaPorAlias(this.tipoprodinvcampos.alias, conTipoProdInvCampos);

        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.tipoprodinv.mfiltrosigual.pk_cmodulo = this.mfiltrosigual.pk_cmodulo;
        this.tipoprodinv.mfiltrosigual.pk_cproducto = this.mfiltrosigual.pk_cproducto;
        this.tipoprodinv.fijarFiltrosConsulta();

        this.tipoprodinvcampos.mfiltrosigual.pk_cmodulo = this.mfiltrosigual.pk_cmodulo;
        this.tipoprodinvcampos.mfiltrosigual.pk_cproducto = this.mfiltrosigual.pk_cproducto;
        this.tipoprodinvcampos.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        this.tipoprodinv.postQuery(resp);
        this.tipoprodinvcampos.postQuery(resp);

        this.root = this.generarArbol();
        // Una vez que se ha generado el menu, se ha modificado la lista de registos de trabajo agregando el campo 'eshoja' en el mdatos de cada
        // registro, por tal motivo es necesario actualizar nuevamente la lista de registros originales
        // this.actualizaRegistrosOriginales();
    }

    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento

        super.addMantenimientoPorAlias(this.alias, this.getMantenimiento(1));
        super.addMantenimientoPorAlias(this.tipoprodinv.alias, this.tipoprodinv.getMantenimiento(2, false));
        super.addMantenimientoPorAlias(this.tipoprodinvcampos.alias, this.tipoprodinvcampos.getMantenimiento(3, false));

        super.grabar();
    }

    public crearDtoMantenimiento() {

    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        this.postCommitNodosArbol(resp, this.root[0]);

        this.tipoprodinv.postCommit(resp, this.getDtoMantenimiento(this.tipoprodinv.alias));
        this.tipoprodinv.postCommitNodosArbol(resp, this.root[0], 'regInv');

        this.tipoprodinvcampos.postCommit(resp, this.getDtoMantenimiento(this.tipoprodinvcampos.alias))
    }

    mostrarLovCtaCompra(): void {
        this.lovctacompra.mfiltros.movimiento = true;
        if (!this.lovctacompra.consulto) {
            this.lovctacompra.consultar();
        }
        this.lovctacompra.showDialog();
    }

    fijarLovCtaCompra(reg: any): void {
        this.tipoprodinv.registro.ccompania = reg.registro.pk.ccompania;
        this.tipoprodinv.registro.ccuentacompra = reg.registro.pk.ccuenta;
        this.tipoprodinv.registro.mdatos.ncuentacompra = reg.registro.nombre;
    }

    mostrarLovCtaGastoVenta(): void {
        this.lovctagastoventa.mfiltros.movimiento = true;
        if (!this.lovctagastoventa.consulto) {
            this.lovctagastoventa.consultar();
        }
        this.lovctagastoventa.showDialog();
    }

    fijarLovCtaGastoVenta(reg: any): void {
        this.tipoprodinv.registro.ccuentacostoventa = reg.registro.pk.ccuenta;
        this.tipoprodinv.registro.mdatos.ncuentacostoventa = reg.registro.nombre;
    }

    private generarArbol(): TreeNode {
        const root = [
            {
                data: {
                    nombre: 'ROOT',
                    reg: { orden: '', mdatos: {}, pk: {} },
                    regInv: { orden: '', mdatos: {}, pk: {} },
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
        for (const item of this.tipoprodinv.lregistros) {
            if (item.pk.cmodulo === parent.pk.cmodulo && item.pk.cproducto === parent.pk.cproducto && item.pk.ctipoproducto === parent.pk.ctipoproducto) {
                reg = item;
                break;
            }
        }
        if (reg == null) {
            this.tipoprodinv.crearNuevo();
            this.tipoprodinv.registro.pk.ctipoproducto = parent.pk.ctipoproducto;
            this.tipoprodinv.actualizar();
            for (const item of this.tipoprodinv.lregistros) {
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
                    regInv: itemTipoProd,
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
                    regInv: itemTipoProd,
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
                    this.tipoprodinv.selectRegistro(nodo.data.regInv);
                    this.tipoprodinv.eliminar();
                }
            }
        } else {
            // tgentipoproducto
            super.selectRegistro(nodo.data.reg);
            super.eliminar();

            // tacftipoproducto
            this.tipoprodinv.selectRegistro(nodo.data.regInv);
            this.tipoprodinv.eliminar();
        }
    }

    actualizaDatosAcfNodoshijos(nodo: TreeNode, regInvPadre, breadcrumb) {
        if (nodo.data.nombre && nodo.data.nombre === 'ROOT') {
            return;
        }

        if (!this.estaVacio(breadcrumb)) {
            breadcrumb = breadcrumb + ' > ' + nodo.data.reg.nombre.toLowerCase();
        } else {
            breadcrumb = nodo.data.reg.nombre.toLowerCase();
        }

        if (!this.estaVacio(nodo.children)) {
            for (const itemchild of nodo.children) {
                // tacftipoproducto
                this.actualizaDatosRegActf(nodo, regInvPadre, breadcrumb);
                this.actualizaDatosAcfNodoshijos(itemchild, regInvPadre, breadcrumb);
            }
        } else {
            // tacftipoproducto
            this.actualizaDatosRegActf(nodo, regInvPadre, breadcrumb);
        }
    }

    actualizaDatosRegActf(nodo, regInvPadre, breadcrumb) {
        this.tipoprodinv.selectRegistro(nodo.data.regInv);
        this.tipoprodinv.registro.mesesvidautil = regInvPadre.mesesvidautil;
        this.tipoprodinv.registro.cdetallemetododeprec = regInvPadre.cdetallemetododeprec;
        this.tipoprodinv.registro.cdetallefechadeprec = regInvPadre.cdetallefechadeprec;
        this.tipoprodinv.registro.porcentajevalorresidual = regInvPadre.porcentajevalorresidual;
        this.tipoprodinv.registro.ctipoproductocampo = regInvPadre.pk.ctipoproducto;
        this.tipoprodinv.actualizar();

        // Actualiza registro tacftipoproducto en nodo
        this.actualizaNodoSeleccionado(nodo, this.tipoprodinv.registro, 'regInv');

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
        metadataMantenimiento.NSECUENCIA = 'TIPOPRODINVCAT';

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

                this.tipoprodinv.crearNuevo();
                this.tipoprodinv.registro.pk.ctipoproducto = secuencia;
                if (this.nodoSeleccionado.data.regInv.mesesvidautil) {
                    this.tipoprodinv.registro.mesesvidautil = this.nodoSeleccionado.data.regInv.mesesvidautil;
                }

                this.nuevoNodo = {
                    data: {
                        nombre: '',
                        reg: this.registro,
                        regInv: this.tipoprodinv.registro,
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

        const consprod = super.crearConsulta('TgenProducto', 'Y', 't.nombre', null, null, { pk_cmodulo: this.mod });
        consprod.cantidad = 100;
        this.addConsultaCatalogos('PRODUCTOS', consprod, this.lproductos, super.llenaListaCatalogo, 'pk.cproducto');

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos() {
        this.mfiltrosigual.pk_cproducto = 1;
        this.consultar();
    }
}
