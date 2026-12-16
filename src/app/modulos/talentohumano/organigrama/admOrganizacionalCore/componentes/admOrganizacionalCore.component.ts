import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { TreeNode } from 'primeng/api';
import { SelectItem } from 'primeng/api';
import { LovAreasComponent } from '@cima/modulos/generales/lov/areas/componentes/lov.areas.component';
import { CargoOrganizacionalCoreComponent } from '../../cargoOrganizacionalCore/componentes/cargoOrganizacionalCore.component';
import { ConsOrganizacional } from '../../consOrganizacional/componentes/consOrganizacional.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { TreeTableModule } from 'primeng/treetable';
import { SelectButtonModule } from 'primeng/selectbutton';
import { CargoOrganizacionalCoreModule } from '../../cargoOrganizacionalCore/cargoOrganizacionalCore.module';
import { ConsOrganizacionalModule } from '../../consOrganizacional/consOrganizacional.module';
import { AccionesArbolComponent } from '@cima/util/componentes/accionesarbol/componentes/accionesArbol.component';

@Component({
    selector: 'app-organizacional',
    templateUrl: 'admOrganizacionalCore.html',
    standalone: true,
    imports: [SharedModule, AccionesArbolComponent, TreeTableModule, SelectButtonModule, LovAreasComponent, CargoOrganizacionalCoreModule, ConsOrganizacionalModule],
})
export class AdmOrganizacionalCore extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovAreasComponent, { static: false })
    private lovarea: LovAreasComponent;

    @ViewChild(CargoOrganizacionalCoreComponent, { static: false })
    private cargoOrg: CargoOrganizacionalCoreComponent;

    @ViewChild(ConsOrganizacional, { static: false })
    private consOrg: ConsOrganizacional;

    public root: any = [];

    public nodoSeleccionado: any;

    private nuevoNodo: TreeNode;

    public ltipoarea: SelectItem[];

    public lactivos: SelectItem[];

    mostrarDialogoDiagrama = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TgenArea', 'AREA', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.llamarnuevo = false;

        this.lactivos = [];
        this.lactivos.push({ label: 'Activos', value: "A" });
        this.lactivos.push({ label: 'Por Aprobar', value: "P" });
        this.lactivos.push({ label: 'Todos', value: "T" });

    }

    async ngAfterViewInit() {
        this.mcampos.filtroseleccionado = "A";
        await this.cargoOrg.consultar();
        await this.consultarCatalogos();
        await this.consultar();
    }

    crearNuevo() {
        super.crearNuevo();
        // this.registro.mdatos.eshoja = true;
        this.registro.optlock = 0;
        this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.registro.careapadre = this.nodoSeleccionado.data.reg.pk.carea;
        this.registro.mdatos.nareapadre = this.nodoSeleccionado.data.reg.nombre;
        this.nuevoNodo = {
            'data': {
                'nombre': '',
                'reg': this.registro,
                'type': 'Document'
            }
        };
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
        this.nuevoNodo = null;
        this.root = [...this.root];
        this.grabar();
    }

    eliminar() {
        super.eliminar();
        // Se eliminan los registros hijos del nodo a eliminar
        this.eliminarRegistrosNodos(this.nodoSeleccionado);
        // Se eliminan los nodos hijos del nodo a eliminar
        this.nodoSeleccionado.parent.children = this.nodoSeleccionado.parent.children.filter(n => n.data.reg.idreg !== this.nodoSeleccionado.data.reg.idreg);
        this.root = [...this.root];
        this.cargoOrg.grabar();
        this.grabar();
    }

    cancelar() {
        super.cancelar();
        this.nuevoNodo = null;
    }

    public selectRegistro(nodo: any) {
        this.nodoSeleccionado = nodo;
        super.selectRegistro(this.nodoSeleccionado.data.reg);
    }

    consultar() {
        if (this.estaVacio(this.mcampos.filtroseleccionado)) return;
        const conMenu = this.crearDtoConsulta();
        this.addConsultaPorAlias(this.alias, conMenu);

        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.orden, t.nombre', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.cantidad = 5000;
        consulta.addSubquery('TgenTipoArea', 'nombre', 'ntipoarea', 'i.pk = t.ctipoarea');
        consulta.addSubquery('TgenTipoArea', 'colorbg', 'bgcolor', 'i.pk = t.ctipoarea');
        consulta.addSubquery('TgenTipoArea', 'colortxt', 'txtcolor', 'i.pk = t.ctipoarea');
        consulta.addSubquery('TgenArea', 'nombre', 'nareapadre', 'i.pk.carea = t.careapadre');
        this.addConsulta(consulta);

        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.mfiltrosigual.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        delete this.mfiltrosigual.activo;
        delete this.mfiltrosigual.aprobadoth;
        if (!this.estaVacio(this.mcampos.filtroseleccionado)) {
            switch (this.mcampos.filtroseleccionado) {
                case "A":
                    this.mfiltrosigual.activo = true;
                    break;
                case "P":
                    this.mfiltrosigual.aprobadoth = false;
                    break;
                case "T": // consulta sin filtro
                    break;
                default:
                    break;
            }
        }
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        if (resp.cod === 'OK') {
            for (const i in this.lregistros) {
                if (this.lregistros.hasOwnProperty(i)) {
                    const reg = this.lregistros[i];
                    // this.registrarEtiqueta(reg, this.ltipoarea, 'ctipoarea', 'ntipoarea');
                }
            }
        }
        this.root = this.crearMenu();
        this.actualizaRegistrosOriginales();
    }

    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento

        super.addMantenimientoPorAlias(this.alias, this.getMantenimiento(1));

        super.grabar();
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        this.postCommitNodosArbol(resp, this.root[0]);

        if (resp.cod == 'OK') {
            this.consultar();
        }
    }

    private crearMenu(): TreeNode {
        const root = [
            {
                data: {
                    'nombre': 'ASAMBLEA GENERAL DE REPRESENTANTES',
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
                if (this.estaVacio(item.careapadre)) {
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
                if (!this.estaVacio(item.careapadre) && parent.pk.carea === item.careapadre) {
                    lchildren.push(item);
                }
            }
        }
        return lchildren;
    }

    private fillRecursively(rootlist: any[], parent: any, lchildren: any[]) {
        const lregcargo = this.cargoOrg.lregistros.filter(obj => obj.pk.carea === parent.pk.carea);
        if (lchildren.length > 0 || parent.cmodulo === null) {
            parent.mdatos.eshoja = false;
            const treeparent: any = {
                data: {
                    'nombre': parent.nombre,
                    'reg': parent,
                    'lregcargo': lregcargo,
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
                    const lchildrenin = this.getChildren(item);
                    this.fillRecursively(treeparent.children, item, lchildrenin);
                }
            }
        } else {
            if (parent.ctipoarea == 2) {
                parent.mdatos.eshoja = true;
            }
            const nombre = parent.nombre;
            const treeparent = {
                'data': {
                    'nombre': parent.nombre,
                    'reg': parent,
                    'lregcargo': lregcargo,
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
                    this.cargoOrg.seleccionaRegEliminarPorArea(nodo.data.lregcargo);
                    super.selectRegistro(nodo.data.reg);
                    super.eliminar();
                }
            }
        } else {
            this.cargoOrg.seleccionaRegEliminarPorArea(nodo.data.lregcargo);
            super.selectRegistro(nodo.data.reg);
            super.eliminar();
        }
    }

    mostrarLovArea(): void {
        // this.lovarea.mfiltrosigual.ctipoarea = 1;
        this.lovarea.showDialog();
        if (!this.lovarea.consulto) {
            this.lovarea.consultar();
        }
    }

    fijarLovArea(reg: any): void {
        if (reg.registro !== undefined) {
            // this.registro.mdatos.ntransaccion = reg.registro.nombre;
            this.registro.careapadre = reg.registro.pk.carea;
            this.registro.mdatos.nareapadre = reg.registro.nombre;
        }
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const conMacro = super.crearConsulta('TgenTipoArea', 'Y', 't.nombre', null, null);
        conMacro.cantidad = 100;
        this.addConsultaCatalogos('TIPOAREA', conMacro, this.ltipoarea, null);

        this.ejecutarConsultaCatalogos();
    }

    public postQueryCatalogos(resp: any) {
        if (resp.cod === 'OK') {
            this.ltipoarea = resp.TIPOAREA;
        }
    }

    previsualizar() {
        this.mostrarDialogoDiagrama = true;
        setTimeout(async () => {
            this.consOrg.cargoOrg.mfiltrosigual.activo = true;
            this.consOrg.cargoOrg.mfiltrosigual.aprobadoth = true;
            await this.consOrg.cargoOrg.consultar();
            this.consOrg.mfiltrosigual.activo = true;
            this.consOrg.mfiltrosigual.aprobadoth = true;
            this.consOrg.consultar();
        }, 100);
    }

    aprobarTodo() {
        // this.cargoOrg.lregistros.filter(reg => { return reg.aprobadoth == false }).forEach(reg => {
        //     this.cargoOrg.selectRegistro({ data: { reg: reg } });
        //     this.cargoOrg.registro.aprobadoth = true;
        //     this.cargoOrg.actualizar();
        // });
        // this.cargoOrg.grabar();

        // this.lregistros.filter(reg => { return reg.aprobadoth == false }).forEach(reg => {
        //     super.selectRegistro(reg);
        //     this.registro.aprobadoth = true;
        //     super.actualizar();
        // });
        // this.grabar();
        const metadataMantenimiento: any = new Object();

        metadataMantenimiento.CODMODULOORIGEN = 14;
        metadataMantenimiento.CODTRANSACCIONORIGEN = 25;
        metadataMantenimiento.cmodulo = 14;
        metadataMantenimiento.ctransaccion = 25;
        metadataMantenimiento.accion = "APROBADOS";

        this.appService.dtoServicios.ejecutarRestMantenimiento(metadataMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_NORMATIVA_API }).subscribe(
            resp => {
                this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                if (resp.cod != 'OK') {
                    return;
                } else {
                    this.mostrarMensajeSuccess("APROBADOS POR TALENTO HUMANO");
                    this.consultar();
                }

            },
            error => {
                this.appService.dtoServicios.manejoError(this.tabid, error);
                this.grabo = false;
            }
        );
    }

    sincronizarEstadosActivos() {
        const metadataMantenimiento: any = new Object();

        metadataMantenimiento.CODMODULOORIGEN = 14;
        metadataMantenimiento.CODTRANSACCIONORIGEN = 25;
        metadataMantenimiento.cmodulo = 14;
        metadataMantenimiento.ctransaccion = 25;
        metadataMantenimiento.accion = "SINCRONIZACION";

        this.appService.dtoServicios.ejecutarRestMantenimiento(metadataMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_NORMATIVA_API }).subscribe(
            resp => {
                this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                if (resp.cod != 'OK') {
                    return;
                } else {
                    this.mostrarMensajeSuccess("ACTIVOS DE PROCESOS SINCRONIZADOS CORRECTAMENTE EN TALENTO HUMANO");
                }


            },
            error => {
                this.appService.dtoServicios.manejoError(this.tabid, error);
                this.grabo = false;
            }
        );
    }

}
