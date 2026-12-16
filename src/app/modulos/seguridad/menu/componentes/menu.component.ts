import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { TreeNode } from 'primeng/api';
import { SelectItem } from 'primeng/api';
import { RolTransaccionItemComponent } from '@cima/modulos/seguridad/menu/componentes/_rolTransaccionItem.component';
import { LovTransaccionesComponent } from '@cima/modulos/generales/lov/transacciones/componentes/lov.transacciones.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { AccionesArbolComponent } from '@cima/util/componentes/accionesarbol/componentes/accionesArbol.component';

import { TreeTableModule } from 'primeng/treetable';
import { SelectButtonModule } from 'primeng/selectbutton';

@Component({
    selector: 'app-menu',
    templateUrl: 'menu.html',
    standalone: true,
    imports: [SharedModule, AccionesArbolComponent, TreeTableModule, SelectButtonModule, LovTransaccionesComponent, RolTransaccionItemComponent],
})
export class MenuComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    public lcanales: SelectItem[] = [{ label: '...', value: null }];

    @ViewChild(LovTransaccionesComponent, { static: false })
    private lovtransacciones: LovTransaccionesComponent;

    @ViewChild(RolTransaccionItemComponent, { static: true })
    public tranitem: RolTransaccionItemComponent;

    public lperfiles: SelectItem[] = [{ label: '...', value: null }];

    public ltransaccionitem: any = [];

    public root: any = [];

    public nodoSeleccionado: any;

    private nuevoNodo: TreeNode;

    public tiposmenu: SelectItem[];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TsegRolOpciones', 'ROLOPCIONES', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.llamarnuevo = false;
        this.tiposmenu = [];
        this.tiposmenu.push({ label: 'Carpeta', value: false });
        this.tiposmenu.push({ label: 'Transacción', value: true });
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        this.obtenerSecuenciaMenu();
    }

    actualizar() {
        super.actualizar();
        if (this.nuevoNodo != null) {
            // Si el nuevoNodo no es nulo, entonces se esta agregando un nodo a un nodo padre
            if (!this.registro.mdatos.eshoja) {
                this.nuevoNodo.data.nombre = this.registro.nombre;
                this.nuevoNodo.data.type = 'Folder';
                this.nuevoNodo.children = [];
            } else {
                this.nuevoNodo.data.nombre = this.registro.mdatos.ntransaccion;
            }
            this.nodoSeleccionado.children.push(this.clone(this.nuevoNodo));
        } else {
            // De lo contrario se esta editando un nodo cualquiera
            this.actualizaNodoSeleccionado(this.nodoSeleccionado, this.registro);
        }
        this.nuevoNodo = null;
        this.root = [...this.root];

        for (let i = 0; i < this.tranitem.lregistros.length; i++) {
            const regitem = this.tranitem.lregistros[i];
            regitem.mdatos.ultimoactivo = regitem.activo;
        }
    }

    eliminar() {
        super.eliminar();
        // Se eliminan los registros hijos del nodo a eliminar
        this.eliminarRegistrosNodos(this.nodoSeleccionado);
        // Se eliminan los nodos hijos del nodo a eliminar
        this.nodoSeleccionado.parent.children = this.nodoSeleccionado.parent.children.filter(n => n.data.reg.idreg !== this.nodoSeleccionado.data.reg.idreg);
        this.root = [...this.root];
    }

    cancelar() {
        super.cancelar();
        this.revierteActivoTranItem();
        this.nuevoNodo = null;
    }

    revierteActivoTranItem() {
        for (let i = 0; i < this.tranitem.lregistros.length; i++) {
            const regitem = this.tranitem.lregistros[i];
            if (
                this.nodoSeleccionado.data.reg.pk.copcion === regitem.pk.copcion &&
                this.nodoSeleccionado.data.reg.cmodulo === regitem.pk.cmodulo &&
                this.nodoSeleccionado.data.reg.ctransaccion === regitem.pk.ctransaccion) {

                this.tranitem.selectRegistro(regitem);
                this.tranitem.registro.activo = this.tranitem.registro.mdatos.ultimoactivo;
                this.tranitem.actualizar();
            }
        }
    }
    public selectRegistro(nodo: any) {
        this.nodoSeleccionado = nodo;
        super.selectRegistro(this.nodoSeleccionado.data.reg);
        this.generarTransaccionItem(this.nodoSeleccionado.data.reg);
    }

    private generarTransaccionItem(reg) {
        this.tranitem.regactualmenu = this.nodoSeleccionado.data.reg;

        const ltranitem = [];
        for (let i = 0; i < this.ltransaccionitem.length; i++) {
            const item = this.ltransaccionitem[i];
            if (reg.cmodulo === item.pk.cmodulo && reg.ctransaccion === item.pk.ctransaccion) {
                ltranitem.push(this.clone(item));
            }
        }

        for (let i = 0; i < ltranitem.length; i++) {
            const tranreg = ltranitem[i];
            if (!this.existeTranItem(tranreg)) {
                this.tranitem.mcampos.cmodulo = tranreg.pk.cmodulo;
                this.tranitem.mcampos.ctransaccion = tranreg.pk.ctransaccion;
                this.tranitem.crearNuevo();
                this.tranitem.registro.pk.copcion = reg.pk.copcion;
                this.tranitem.registro.pk.citem = tranreg.pk.citem;
                this.tranitem.registro.mdatos.nitem = tranreg.nombre;
                this.tranitem.actualizar();
            }
        }
    }

    private existeTranItem(tranitem) {
        for (let i = 0; i < this.tranitem.lregistros.length; i++) {
            const regitem = this.tranitem.lregistros[i];
            if (tranitem.pk.cmodulo === regitem.pk.cmodulo &&
                tranitem.pk.ctransaccion === regitem.pk.ctransaccion &&
                tranitem.pk.citem === regitem.pk.citem) {
                return true;
            }
        }
        return false;
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.tranitem.mfiltrosigual.pk_crol = this.mfiltrosigual.pk_crol;

        const conMenu = this.crearDtoConsulta();
        this.addConsultaPorAlias(this.alias, conMenu);

        const conRolTranItem = this.tranitem.crearDtoConsulta();
        this.addConsultaPorAlias(this.tranitem.alias, conRolTranItem);

        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.crol, t.orden, t.nombre', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.cantidad = 5000;
        consulta.addSubquery('TgenTransaccion', 'nombre', 'ntransaccion', 'i.pk.ctransaccion = t.ctransaccion and i.pk.cmodulo = t.cmodulo');
        this.addConsulta(consulta);

        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.mfiltrosigual.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;

        this.tranitem.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        if (resp.cod === 'OK') {
            for (const i in this.lregistros) {
                if (this.lregistros.hasOwnProperty(i)) {
                    const reg = this.lregistros[i];
                    this.registrarEtiqueta(reg, this.lperfiles, 'pk.crol', 'nrol');
                }
            }
        }
        this.root = this.crearMenu();
        // Una vez que se ha generado el menu, se ha modificado la lista de registos de trabajo agregando el campo 'eshoja' en el mdatos de cada
        // registro, por tal motivo es necesario actualizar nuevamente la lista de registros originales
        this.actualizaRegistrosOriginales();

        this.tranitem.postQuery(resp);
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento

        super.addMantenimientoPorAlias(this.alias, this.getMantenimiento(1));
        super.addMantenimientoPorAlias(this.tranitem.alias, this.tranitem.getMantenimiento(2));

        super.grabar();
    }

    public crearDtoMantenimiento() {

    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        this.postCommitNodosArbol(resp, this.root[0]);

        this.tranitem.postCommit(resp, this.getDtoMantenimiento(this.tranitem.alias));
    }

    private crearMenu(): TreeNode {
        const root = [
            {
                data: {
                    'nombre': 'ROOT',
                    'reg': { orden: '', mdatos: { eshoja: false }, pk: {} },
                    'type': 'Folder'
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
        return <TreeNode>root;
    }

    private getParents() {
        const lparents = [];
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const item: any = this.lregistros[i];
                if (this.estaVacio(item.copcionpadre)) {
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
                if (!this.estaVacio(item.copcionpadre) && parent.pk.copcion === item.copcionpadre) {
                    lchildren.push(item);
                }
            }
        }
        return lchildren;
    }

    private fillRecursively(rootlist: any[], parent: any, lchildren: any[]) {
        if (lchildren.length > 0 || parent.cmodulo === null) {
            parent.mdatos.eshoja = false;
            const treeparent = {
                data: {
                    'nombre': parent.nombre,
                    'reg': parent,
                    'type': 'Folder'
                },
                children: []
            };
            rootlist.push(treeparent);

            if (this.estaVacio(parent.copcionpadre)) {
                // treeparent.setExpanded(true);
            }
            for (const i in lchildren) {
                if (lchildren.hasOwnProperty(i)) {
                    const item: any = lchildren[i];
                    const lchildrenin = this.getChildren(item);
                    this.fillRecursively(treeparent.children, item, lchildrenin);
                }
            }
        } else {
            parent.mdatos.eshoja = true;
            const nombre = parent.mdatos.ntransaccion != null ? parent.mdatos.ntransaccion : '';
            const treeparent = {
                'data': {
                    'nombre': parent.mdatos.ntransaccion,
                    'reg': parent,
                    'type': 'Document'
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
                    super.selectRegistro(nodo.data.reg);
                    super.eliminar();
                }
            }
        } else {
            super.selectRegistro(nodo.data.reg);
            super.eliminar();
        }
    }

    private obtenerSecuenciaMenu() {
        const metadataMantenimiento = new Object();

        metadataMantenimiento['CODMODULOORIGEN'] = this.mod;
        metadataMantenimiento['CODTRANSACCIONORIGEN'] = this.tran;
        metadataMantenimiento['cmodulo'] = 0;
        metadataMantenimiento['ctransaccion'] = 101;
        metadataMantenimiento['NSECUENCIA'] = 'ROLOPCION';

        this.appService.dtoServicios.ejecutarRestMantenimiento(metadataMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(
            resp => {
                this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: true }); // solo presenta errores.
                const secuenciamenu = resp.secuencia;

                if (this.estaVacio(secuenciamenu)) {
                    this.mostrarMensajeError('SECUENCIA NO GENERADA');
                    return;
                }

                /*Cuando se obtiene la secuencia se invoca al logica de nuevo*/
                super.crearNuevo();
                this.registro.mdatos.eshoja = true;
                this.registro.optlock = 0;
                this.registro.pk.crol = this.mfiltrosigual.pk_crol;
                this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
                this.registro.pk.copcion = secuenciamenu;
                this.registro.copcionpadre = !this.estaVacio(this.nodoSeleccionado.data.reg.pk) ? this.nodoSeleccionado.data.reg.pk.copcion : null;
                this.nuevoNodo = {
                    'data': {
                        'nombre': '',
                        'reg': this.registro,
                        'type': 'Document'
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

        const consultaItem = super.crearConsulta('TgenTransaccionItem', 'Y', 't.pk.cmodulo, t.pk.ctransaccion, t.pk.citem', null, null);
        consultaItem.cantidad = 10000;
        this.addConsultaCatalogos('TRANITEM', consultaItem, this.ltransaccionitem, this.llenaListaCatalogo, null, this.componentehijo, false);

        const consCanal = super.crearConsulta('TgenCanales', 'Y', 't.nombre', {}, {});
        consCanal.cantidad = 30;
        this.addConsultaCatalogos('CANALES', consCanal, this.lcanales, this.llenarCanales, 'pk', this.componentehijo);

        this.ejecutarConsultaCatalogos();
    }

    public llenarCanales(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
        super.llenaListaCatalogo(pLista, pListaResp, campopk, false, componentehijo);

        componentehijo.mcampos.ccanal = 'OFI';
        componentehijo.consultarPerfiles();
    }

    consultarPerfiles(): any {
        this.encerarConsultaCatalogos();

        const mfiltros: any = {};
        mfiltros.activo = true;
        mfiltros.ccanal = this.mcampos.ccanal;
        const consultaRol = super.crearConsulta('TsegRol', 'Y', 't.nombre', null, null, mfiltros);
        consultaRol.cantidad = 1500;
        this.addConsultaCatalogos('PERFILES', consultaRol, this.lperfiles, this.llenarPerfiles, 'pk.crol', this.componentehijo);

        this.ejecutarConsultaCatalogos();
    }

    public llenarPerfiles(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
        super.llenaListaCatalogo(pLista, pListaResp, campopk, false, componentehijo);
        if (pLista.length > 0) {
            componentehijo.mfiltrosigual.pk_crol = pLista[0].value;
        } else {
            componentehijo.mfiltrosigual.pk_crol = -1;
        }
        componentehijo.consultar();
    }

    /**Muestra lov de transacciones */
    mostrarLovTransacciones(): void {
        // this.lovtransacciones.mfiltrosesp.ruta = 'is not null';
        this.lovtransacciones.showDialog();
    }

    /**Retorno de lov de transacciones. */
    fijarLovTransaccionesSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.mdatos.ntransaccion = reg.registro.nombre;
            this.registro.cmodulo = reg.registro.pk.cmodulo;
            this.registro.ctransaccion = reg.registro.pk.ctransaccion;

            this.generarTransaccionItem(this.registro);
        }
    }

    public cambiaCrear(valor: any) {
        // this.registro.crear = valor;
        if (this.registro.crear && (this.registro.editar == null || !this.registro.editar)) {
            // this.registro.editar = true;
        }
    }

    public cambiaEditar(valor: any) {
        // this.registro.editar = valor;
        if (!valor && this.registro.crear) {
            // setTimeout(() => {
            //     this.registro.editar = true;
            // }, 0);
        }
        // window.event.preventDefault();
    }

}
