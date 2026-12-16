import { Component, OnInit, AfterViewInit, ViewChild, EventEmitter, Output } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { TreeNode } from 'primeng/api';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';
import { TreeTableModule } from 'primeng/treetable';
import { SelectButtonModule } from 'primeng/selectbutton';
import { AutofocusDirective } from '@cima/util/componentes/directivas/autofocus.directive';
@Component({
    selector: 'app-lov-categorias',
    templateUrl: 'lov.categorias.html',
    standalone: true,
    imports: [SharedModule, TreeTableModule, SelectButtonModule, AutofocusDirective],
})
export class LovCategoriasComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @Output() eventoLov = new EventEmitter();
    displayLov = false;

    public root: any = [];

    public nodoSeleccionado: TreeNode;

    public tiposnodo: SelectItem[];

    existeNodosRemover = false;

    public lproductos: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TgenTipoProducto', 'TGENTIPOPRODUCTO', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.initLov(this.formFiltros);
        // En los lov va 0 para no grabar log de transaccion.
        this.rqConsulta.grabarlog = '0';
        this.mfiltrosigual.pk_cmodulo = 30;
        //this.mfiltrosigual.pk_cproducto = 1;

        this.consultarCatalogos();
    }

    ngAfterViewInit() {
    }

    cancelar() {
        this.displayLov = false;
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();

        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.cmodulopadre desc, t.nombre', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenProducto', 'nombre', 'nproducto', 'i.pk.cmodulo = t.pk.cmodulo and i.pk.cproducto = t.pk.cproducto');
        consulta.cantidad = 5000;
        this.addConsulta(consulta);

        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.mfiltros.activo = true;
    }

    validaFiltrosConsulta(): boolean {
        return this.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        this.root = this.generarArbol();
    }

    private generarArbol(): TreeNode {
        const root = [
            {
                data: {
                    nombre: 'ROOT',
                    reg: { orden: '', mdatos: {}, pk: {} },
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
        this.verificaNodosRemover(root);
        this.root = [...this.root];
        return root as TreeNode;
    }

    verificaNodosRemover(root) {
        this.marcaNodosPadreRemover(root[0]);

        this.isNodosRemover(root[0]);
        while (this.existeNodosRemover) {
            this.remueveNodosPadresBusqueda(root[0]);
            this.existeNodosRemover = false;
            this.isNodosRemover(root[0]);
        }
    }

    marcaNodosPadreRemover(nodo: TreeNode) {
        if (this.estaVacio(this.mcampos.nombre)) {
            return;
        }
        for (const i in nodo.children) {
            if (nodo.children.hasOwnProperty(i)) {
                const nodoItem = nodo.children[i];
                if (nodoItem.children && nodoItem.children.length > 0) {
                    this.marcaNodosPadreRemover(nodoItem);
                } else {
                    if (nodoItem.data.reg.nivel !== 1 && nodoItem.data.reg.nivel !== 3) {
                        nodoItem.data.borrar = true;
                    }
                }
            }
        }
    }

    remueveNodosPadresBusqueda(nodo: TreeNode) {
        if (this.estaVacio(this.mcampos.nombre)) {
            return;
        }
        for (const i in nodo.children) {
            if (nodo.children.hasOwnProperty(i)) {
                const nodoItem = nodo.children[i];
                if (nodoItem.children && nodoItem.children.length > 0) {
                    this.remueveNodosPadresBusqueda(nodoItem);
                } else {
                    if (nodoItem.data.reg.nivel !== 1 && nodoItem.data.reg.nivel !== 3 && nodoItem.data.borrar) {
                        nodo.children.splice(Number(i), 1);
                    }
                }
            }
        }
    }


    isNodosRemover(nodo: TreeNode) {
        for (const i in nodo.children) {
            if (nodo.children.hasOwnProperty(i)) {
                const nodoItem = nodo.children[i];
                if (nodoItem.children && nodoItem.children.length > 0) {
                    this.isNodosRemover(nodoItem);
                } else {
                    if (nodoItem.data.reg.nivel !== 1 && nodoItem.data.reg.nivel !== 3) {
                        if (nodoItem.data.borrar) {
                            this.existeNodosRemover = true;
                            break;
                        }
                    }
                }
            }
        }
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

    private fillRecursively(rootlist: any[], parent: any, lchildren: any[]) {
        if (!parent.eshoja) {
            const treeparent = {
                data: {
                    nombre: parent.nombre,
                    reg: parent,
                    type: 'Folder',
                },
                expanded: false,
                children: []
            };

            if (treeparent.data.reg.nivel <= 2) {
                treeparent.expanded = true;
            }
            rootlist.push(treeparent);

            for (const i in lchildren) {
                if (lchildren.hasOwnProperty(i)) {
                    const item: any = lchildren[i];
                    const lchildrenin = this.getChildren(item);
                    this.fillRecursively(treeparent.children, item, lchildrenin);
                }
            }
        } else {
            if (this.isAgregaNodoFiltro(parent)) {
                const treeparent = {
                    data: {
                        nombre: parent.nombre,
                        reg: parent,
                        type: 'Document'
                    }
                };
                rootlist.push(treeparent);
            }
        }
    }

    isAgregaNodoFiltro(nodo) {
        if (this.estaVacio(this.mcampos.nombre)) {
            return true;
        }
        if (!this.estaVacio(this.mcampos.nombre) && nodo.nombre.includes(this.mcampos.nombre)) {
            return true;
        }
        return false;
    }

    public confirmar() {
        this.eventoLov.emit({ registro: this.nodoSeleccionado.data.reg });
        this.displayLov = false;
    }

    public seleccionaNodo(event) {
        if (event.node.data.nombre === 'ROOT') {
            this.mostrarMensajeWarn('NODO NO SELECCIONABLE');
            this.nodoSeleccionado = null;
            return;
        } else if (!event.node.data.reg.activo) {
            this.mostrarMensajeWarn('EL REGISTRO ESTÁ INACTIVO');
            this.nodoSeleccionado = null;
            return;
        } else if (!event.node.data.reg.eshoja) {
            event.node.expanded = !event.node.expanded;
            // this.mostrarMensajeWarn('NIVEL NO PERMITIDO, ELIGA EL ULTIMO NIVEL DE CADA CATEGORIA');
            this.nodoSeleccionado = null;

            this.root = [...this.root];
            return;
        } else {
            this.limpiarMensajes();
        }
    }

    showDialog() {
        this.displayLov = true;
        if (!this.consulto) {
            this.consultar();
        }
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consprod = super.crearConsulta('TgenProducto', 'Y', 't.nombre', null, null, { pk_cmodulo: 30 });
        consprod.cantidad = 100;
        this.addConsultaCatalogos('PRODUCTOS', consprod, this.lproductos, super.llenaListaCatalogo, 'pk.cproducto');

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {
        this.mfiltrosigual.pk_cproducto = 1;
        if (this.lproductos.length > 1) {
            this.mfiltrosigual.pk_cproducto = this.lproductos[1].value;
        }
    }
}
