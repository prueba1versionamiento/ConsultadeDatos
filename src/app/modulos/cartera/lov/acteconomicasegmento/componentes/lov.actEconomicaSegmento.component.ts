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
    selector: "app-lov-acteconomica-segmento",
    templateUrl: "lov.actEconomicaSegmento.html",
    standalone: true,
    imports: [SharedModule, TreeTableModule, SelectButtonModule, AutofocusDirective],
})
export class LovActEconomicaSegmentoComponent
    extends BaseComponent
    implements OnInit, AfterViewInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @Output() eventoCliente = new EventEmitter();
    displayLov = false;

    public root: any = [];

    public tiposmenu: SelectItem[];

    selectedNode: TreeNode;

    public lregistrosseleccionados = [];

    public maximonivel = 6;

    existeNodosRemover = false;

    constructor(router: Router, appService: AppService) {
        super(
            router,
            appService,
            "TcarActEconomicaSegmento",
            "TCARACTECONOMICASEGMENTO",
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

    // Inicia CONSULTA *********************
    consultar() {
        this.lregistrosseleccionados = [];
        this.lregistros = [];
        // this.root = this.generarArbol();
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
        consulta.addSubquery(
            "TcarActEconomica",
            "nombre",
            "nactividad",
            "i.pk = t.pk.codigo"
        );
        consulta.cantidad = 4000;

        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.mfiltros.activo = true;
    }

    validaFiltrosConsulta(): boolean {
        if (this.estaVacio(this.mfiltros.pk_ctipocredito)) {
            this.mostrarMensajeError("TIPO DE CRÉDITO DEL PRODUCTO REQUERIDO");
            return;
        }
        return this.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        this.root = this.generarArbol();
        // Una vez que se ha generado el menu, se ha modificado la lista de registos de trabajo agregando el campo 'eshoja' en el mdatos de cada
        // registro, por tal motivo es necesario actualizar nuevamente la lista de registros originales
        // this.actualizaRegistrosOriginales();
    }
    // Fin CONSULTA *********************

    private generarArbol(): TreeNode {
        const root = [
            {
                data: {
                    nombre: "ROOT",
                    reg: { orden: "", mdatos: { eshoja: false }, pk: {} },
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
        this.verificaNodosRemover(root);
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
                if (this.estaVacio(item.codigopadre)) {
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
                    parent.pk.codigo === item.codigopadre
                ) {
                    lchildren.push(item);
                }
            }
        }
        return lchildren;
    }

    private fillRecursively(rootlist: any[], parent: any, lchildren: any[]) {
        if (lchildren.length > 0) {
            parent.mdatos.eshoja = false;
            const treeparent = {
                data: {
                    nombre: parent.mdatos.nactividad,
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
                        nombre: parent.mdatos.nactividad,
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
            nodo.mdatos.nactividad
                .toUpperCase()
                .includes(this.mcampos.nombre.toUpperCase())
        ) {
            return true;
        }
        return false;
    }

    public seleccionaNodo(event) {
        if (event.node.data.nombre === "ROOT") {
            this.mostrarMensajeWarn("NODO NO SELECCIONABLE");
            this.selectedNode = null;
            return;
        } else if (!event.node.data.reg.activo) {
            this.mostrarMensajeWarn("EL REGISTRO ESTÁ INACTIVO");
            this.selectedNode = null;
            return;
        } else if (
            event.node.data.reg.nivel !== this.maximonivel &&
            !event.node.data.reg.mdatos.eshoja
        ) {
            this.mostrarMensajeWarn(
                "NIVEL NO PERMITIDO, ELIGA EL ULTIMO NIVEL DE CADA CATEGORIA"
            );
            this.selectedNode = null;
            return;
        } else {
            this.limpiarMensajes();
        }
        this.eventoCliente.emit({ registro: this.selectedNode.data.reg });
        this.displayLov = false;
    }

    showDialog() {
        this.displayLov = true;
    }
}
