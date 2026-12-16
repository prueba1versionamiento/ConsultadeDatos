import {
    Component,
    OnInit,
    AfterViewInit,
    ViewChild,
    EventEmitter,
    Output,
} from "@angular/core";
import { Router } from "@angular/router";
import { NgForm } from "@angular/forms";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { Consulta } from "@cima/libreria/servicios/cima-lib-dto.component";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { TreeNode } from "primeng/api";
import { SelectItem } from "primeng/api";
import { AutofocusDirective } from '@cima/util/componentes/directivas/autofocus.directive';
import { SharedModule } from '@cima/util/shared/shared.module';
import { TreeTableModule } from 'primeng/treetable';
import { SelectButtonModule } from 'primeng/selectbutton';

@Component({
    selector: "app-lov-acteconomica",
    templateUrl: "lov.actEconomica.html",
    standalone: true,
    imports: [SharedModule, TreeTableModule, SelectButtonModule, AutofocusDirective],
})
export class LovActEconomicaComponent
    extends BaseComponent
    implements OnInit, AfterViewInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @Output() eventoCliente = new EventEmitter();
    displayLov = false;

    public root: any = [];

    public nodoComponenteSeleccionado: TreeNode;

    private nuevoNodo: TreeNode;

    public tiposmenu: SelectItem[];

    public lregistrosseleccionados = [];

    public nivelactual;

    public selectedNodes: TreeNode[];

    public esBusqueda = false;

    existeNodosRemover = false;

    constructor(router: Router, appService: AppService) {
        super(
            router,
            appService,
            "TcarActEconomica",
            "TCARACTECONOMICA",
            false,
            false
        );
        this.componentehijo = this;
    }

    ngOnInit() {
        super.initLov(this.formFiltros);
        this.componentehijo = this;
        // En los lov va 0 para no grabar log de transaccion.
        this.rqConsulta.grabarlog = "0";
    }

    ngAfterViewInit() { }

    cancelar() {
        this.displayLov = false;
    }

    public confirmar() {
        for (const i in this.selectedNodes) {
            if (this.selectedNodes.hasOwnProperty(i)) {
                this.lregistrosseleccionados.push(
                    this.selectedNodes[i].data.reg
                );
            }
        }
        this.eventoCliente.emit({ lregistros: this.lregistrosseleccionados });
        this.displayLov = false;
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.selectedNodes = [];
        this.lregistrosseleccionados = [];
        this.lregistros = [];
        this.root = this.crearMenu();
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(
            this.entityBean,
            "Y",
            "t.nivel, t.pk, t.nombre",
            this.mfiltros,
            this.mfiltrosesp
        );
        consulta.cantidad = 4000;

        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.mfiltros.activo = true;
        if (!this.estaVacio(this.nivelactual)) {
            this.mfiltrosesp.nivel = "<=" + this.nivelactual;
        }
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        this.root = this.crearMenu();
        // Una vez que se ha generado el menu, se ha modificado la lista de registos de trabajo agregando el campo 'eshoja' en el mdatos de cada
        // registro, por tal motivo es necesario actualizar nuevamente la lista de registros originales
        this.actualizaRegistrosOriginales();
    }
    // Fin CONSULTA *********************

    private crearMenu(): TreeNode {
        const root = [
            {
                data: {
                    nombre: "ROOT",
                    reg: { orden: "", mdatos: { eshoja: false }, pk: "" },
                    type: "Folder",
                },
                expanded: true,
                children: [],
            },
        ];
        const lparents = this.getParents();
        for (const i in lparents) {
            if (lparents.hasOwnProperty(i)) {
                const item: any = lparents[i];
                const lchildren = this.getChildren(item);
                this.fillRecursively(root[0].children, item, lchildren);
            }
        }
        if (this.esBusqueda) {
            this.verificaNodosRemover(root);
        }
        return <TreeNode>root;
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
        nodo.expanded = true;
        if (this.estaVacio(nodo.children)) {
            if (nodo.data.reg.nivel !== 1 && nodo.data.reg.nivel !== 6) {
                return false;
            }
            return true;
        } else {
            let tiene = false;
            for (const i in nodo.children) {
                if (nodo.children.hasOwnProperty(i)) {
                    const nodoItem = nodo.children[i];
                    let tieneultimonivel =
                        this.marcaNodosPadreRemover(nodoItem);
                    if (!tieneultimonivel) {
                        nodoItem.children = [];
                        // nodo.children.splice(Number(i), 1);
                        nodoItem.data.borrar = true;
                    } else {
                        tiene = tieneultimonivel;
                    }
                }
            }
            if (!tiene) {
                nodo.data.borrar = true;
            }
            return tiene;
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
                    if (
                        nodoItem.data.reg.nivel !== 1 &&
                        nodoItem.data.reg.nivel !== 6 &&
                        nodoItem.data.borrar
                    ) {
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
                    if (
                        nodoItem.data.reg.nivel !== 1 &&
                        nodoItem.data.reg.nivel !== 6
                    ) {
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
                if (
                    this.estaVacio(item.codigopadre) ||
                    item.codigopadre === this.mfiltros.codigopadre
                ) {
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
                if (
                    !this.estaVacio(item.codigopadre) &&
                    parent.pk === item.codigopadre
                ) {
                    lchildren.push(item);
                }
            }
        }
        return lchildren;
    }

    private fillRecursively(rootlist: any[], parent: any, lchildren: any[]) {
        if (lchildren.length > 0 || parent.codigopadre === null) {
            parent.mdatos.eshoja = false;
            const treeparent = {
                data: {
                    nombre: parent.nombre,
                    reg: parent,
                    type: "Folder",
                },
                children: [],
            };
            rootlist.push(treeparent);

            if (this.estaVacio(parent.codigopadre)) {
                // treeparent.setExpanded(true);
            }
            for (const i in lchildren) {
                if (lchildren.hasOwnProperty(i)) {
                    const item: any = lchildren[i];
                    const lchildrenin = this.getChildren(item);
                    this.fillRecursively(
                        treeparent.children,
                        item,
                        lchildrenin
                    );
                }
            }
        } else {
            if (this.isAgregaNodoFiltro(parent)) {
                parent.mdatos.eshoja = true;
                const treeparent = {
                    data: {
                        nombre: parent.nombre,
                        reg: parent,
                        type: "Document",
                    },
                };
                rootlist.push(treeparent);
            }
        }
    }

    isAgregaNodoFiltro(nodo) {
        if (this.estaVacio(this.mcampos.nombre)) {
            return true;
        }
        if (
            nodo.nombre
                .toUpperCase()
                .includes(this.mcampos.nombre.toUpperCase())
        ) {
            return true;
        }
        return false;
    }

    // Para buscar en el arbol de nodos de la pagina que llama al lov, no de este lov
    buscarNodoActividades(nodo: any, cactividad: number) {
        let nodoencontrado = null;
        if (!this.estaVacio(nodo.children)) {
            nodoencontrado = nodo.children.filter(
                (n) => n.data.reg.pk.codigo === cactividad
            );
            if (!this.estaVacio(nodoencontrado)) {
                return nodoencontrado;
            } else {
                for (const i in nodo.children) {
                    if (nodo.children.hasOwnProperty(i)) {
                        nodoencontrado = this.buscarNodoActividades(
                            nodo.children[i],
                            cactividad
                        );
                        if (!this.estaVacio(nodoencontrado)) {
                            return nodoencontrado;
                        }
                    }
                }
            }
        } else {
            return null;
        }
    }

    public seleccionaNodo(event) {
        const nodearray = this.buscarNodoActividades(
            this.nodoComponenteSeleccionado,
            event.node.data.reg.pk
        );
        if (!this.estaVacio(nodearray) && nodearray.length > 0) {
            this.mostrarMensajeWarn("REGISTRO YA AGREGADO");
            this.selectedNodes.splice(
                this.selectedNodes.indexOf(event.node),
                1
            );
            return;
        } else if (event.node.data.nombre === "ROOT") {
            this.mostrarMensajeWarn("NODO NO SELECCIONABLE");
            this.selectedNodes.splice(
                this.selectedNodes.indexOf(event.node),
                1
            );
            return;
        } else if (!event.node.data.reg.activo) {
            this.mostrarMensajeWarn("EL REGISTRO ESTÁ INACTIVO");
            this.selectedNodes.splice(
                this.selectedNodes.indexOf(event.node),
                1
            );
            return;
        } else {
            this.limpiarMensajes();
        }
    }

    showDialog() {
        this.displayLov = true;
    }
}
