import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { TreeNode } from 'primeng/api';

@Component({
    selector: 'app-cargo-organizacional-core',
    templateUrl: 'cargoOrganizacionalCore.html',
    standalone: false
})
export class CargoOrganizacionalCoreComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @Input() componenteprincipal: BaseComponent = null;

    public mostrarDialogoRegistros: boolean = false;

    public lregistrosPorArea: any[] = [];

    // Cuando es true elimina un registro a la vez y lo graba al core. Cuando es false es para eliminar por area varios
    public eliminaGrabar: boolean = false;

    public mostrarDialogoFunciones: boolean = false;

    public nodoSeleccionado: any;

    public root: any = [];

    private nuevoNodo: TreeNode;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TgenCargo', 'CARGO', false);
        this.componentehijo = this;
    }

    async ngOnInit() {
        super.init(this.formFiltros);
        this.llamarnuevo = false;
    }

    ngAfterViewInit() {
        this.mcampos.ccargo = "";
    }

    crearNuevo() {

    }

    async actualizar() {
        super.actualizar();
        if (this.nuevoNodo != null) {
            // Si el nuevoNodo no es nulo, entonces se esta agregando un nodo a un nodo padre
            if (!this.registro.mdatos.eshoja) {
                this.nuevoNodo.data.nombre = this.registro.nombre;
                this.nuevoNodo.data.type = 'Folder';
                this.nuevoNodo.children = [];
            } else {
                this.nuevoNodo.data.nombre = this.registro.nombre;
            }
            if (!this.nodoSeleccionado.children) {
                this.nodoSeleccionado.children = [];
            }
            this.nodoSeleccionado.children.push(this.clone(this.nuevoNodo));
        } else {
            // De lo contrario se esta editando un nodo cualquiera
            this.actualizaNodoSeleccionado(this.nodoSeleccionado, this.registro);
        }
        this.actualizacionRecursivaCargos(this.registro);
        this.nuevoNodo = null;
        this.root = [...this.root];
        await this.grabar();

        // Para actualizar las areas en caso de alguna modificacion en el cargo, para que talento humano lo apruebe
        const [regarea] = this.componenteprincipal.lregistros.filter(obj => obj.pk.carea === this.registro.pk.carea);
        if (!this.estaVacio(regarea)) {
            this.componenteprincipal.selectRegistro({ data: { reg: regarea } });
            this.componenteprincipal.actualizar();
        }
    }

    actualizacionRecursivaCargos(reg: any) {
        const [registro] = this.lregistrosPorArea.filter(obj => obj.pk.ccargo === reg.ccargopadre && obj.pk.carea === reg.pk.carea);
        if (this.estaVacio(registro)) {
            return;
        }

        super.selectRegistro(registro);
        this.registro.aprobadoth = true;
        super.actualizar();

        this.actualizacionRecursivaCargos(registro);

    }

    eliminar() {
        super.eliminar();
        if (this.eliminaGrabar) {
            this.grabar();
        }
    }

    cancelar() {
        super.cancelar();
        this.nuevoNodo = null;
    }

    public seleccionaRegistroArea(data: any) {
        this.mcampos.pk_carea = data.reg.pk.carea;
        this.mcampos.narea = data.reg.nombre;
        this.mcampos.ccargo = "";
        this.lregistrosPorArea = data.lregcargo.sort((a, b) => a.orden - b.orden);
        this.root = this.crearMenu();
        this.actualizaRegistrosOriginales();
        this.mostrarDialogoRegistros = true;
    }

    public selectRegistro(nodo: any) {
        this.nodoSeleccionado = nodo;
        super.selectRegistro(this.nodoSeleccionado.data.reg);

        this.eliminaGrabar = true;
    }

    public seleccionaRegEliminarPorArea(reg: any) {
        reg.forEach(obj => {
            super.selectRegistro(obj);
            this.eliminar()
        })
    }

    async consultar() {
        const conMenu = this.crearDtoConsulta();
        this.addConsultaPorAlias(this.alias, conMenu);

        await super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.orden', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenCargo', 'nombre', 'ncargopadre', 'i.pk.ccargo = t.ccargopadre and i.pk.carea = t.pk.carea');
        consulta.cantidad = 5000;
        this.addConsulta(consulta);

        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.mfiltrosigual.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    async grabar() {
        this.lmantenimiento = []; // Encerar Mantenimiento

        super.addMantenimientoPorAlias(this.alias, this.getMantenimiento(1));

        await super.grabar();
    }

    public async postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        this.postCommitNodosArbol(resp, this.root[0]);

        if (resp.cod == 'OK') {
            await this.consultar();
            await this.componenteprincipal.consultar();
            this.mostrarDialogoRegistros = false;
            this.eliminaGrabar = false
            this.lregistrosPorArea = this.lregistros.filter(obj => obj.pk.carea === this.mcampos.pk_carea);
        }
    }

    private crearMenu(): TreeNode {
        const root = [
            {
                data: {
                    'nombre': this.mcampos.narea,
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
                const lchildren = this.getChildrenArea(item);
                this.fillRecursively(root[0].children, item, lchildren);
            }
        }
        return <TreeNode>root;
    }

    private getParents() {
        const lparents = [];
        for (const i in this.lregistrosPorArea) {
            if (this.lregistrosPorArea.hasOwnProperty(i)) {
                const item: any = this.lregistrosPorArea[i];
                if (this.estaVacio(item.ccargopadre)) {
                    lparents.push(item);
                }
            }
        }
        return lparents;
    }

    private getChildrenArea(parent: any) {
        const lchildren = [];
        for (const i in this.lregistrosPorArea) {
            if (this.lregistrosPorArea.hasOwnProperty(i)) {
                const item: any = this.lregistrosPorArea[i];
                if (!this.estaVacio(item.ccargopadre) && parent.pk.ccargo === item.ccargopadre) {
                    lchildren.push(item);
                }
            }
        }
        return lchildren;
    }

    private fillRecursively(rootlist: any[], parent: any, lchildren: any[]) {

        if (lchildren.length > 0) {
            parent.mdatos.eshoja = false;
            const treeparent: any = {
                data: {
                    'nombre': parent.nombre,
                    'reg': parent,
                    'type': 'Folder'
                },
                children: []
            };
            rootlist.push(treeparent);

            if (this.estaVacio(parent.careapadre) || [3, 4, 5, 6].includes(parent.ctipoarea)) {
                treeparent.expanded = true;
            }
            for (const i in lchildren) {
                if (lchildren.hasOwnProperty(i)) {
                    const item: any = lchildren[i];
                    const lchildrenin = this.getChildrenArea(item);
                    this.fillRecursively(treeparent.children, item, lchildrenin);
                }
            }
        } else {
            // if (parent.ctipoarea == 2) {
            //     parent.mdatos.eshoja = true;
            // }
            const nombre = parent.nombre;
            const treehoja = {
                'data': {
                    'nombre': parent.nombre,
                    'reg': parent,
                    'type': 'Document'
                }
            };
            rootlist.push(treehoja);
        }
    }

}
