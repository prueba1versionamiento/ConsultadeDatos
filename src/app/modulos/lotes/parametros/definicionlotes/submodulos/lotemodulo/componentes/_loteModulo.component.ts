import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovModulosComponent } from '../../../../../../generales/lov/modulos/componentes/lov.modulos.component';
import { SelectItem } from 'primeng/api';
import { TreeNode } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';
import { TreeTableModule } from 'primeng/treetable';
import { OrganizationChartModule } from 'primeng/organizationchart';
import { AccionesArbolComponent } from '@cima/util/componentes/accionesarbol/componentes/accionesArbol.component';


@Component({
  selector: 'app-lote-modulo',
  templateUrl: '_loteModulo.html',
  standalone: true,
  imports: [SharedModule, TreeTableModule, OrganizationChartModule, AccionesArbolComponent, LovModulosComponent],
})
export class LoteModuloComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovModulosComponent, { static: false })
  private lovmod: LovModulosComponent;

  public root: any = [];

  public nodoSeleccionado: TreeNode;

  private nuevoNodo: TreeNode;

  public lmodo: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {// ya estan definidos los alias
    super(router, appService, 'TloteModulo', 'LOTEMODULO', false, true); // true cuendo es pk compuesto
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);

    this.lmodo.push({ label: 'Horizontal', value: 'H' });
    this.lmodo.push({ label: 'Vertical', value: 'V' });
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    if (this.nodoSeleccionado && this.nodoSeleccionado.label !== 'ROOT') {
      this.registro.cmodulodependencia = this.nodoSeleccionado.data.reg.pk.cmodulo;
    }
    if (this.estaVacio(this.nodoSeleccionado.data.reg.orden)) {
      this.registro.orden = 1;
    } else {
      this.registro.orden = this.nodoSeleccionado.data.reg.orden + 1;
    }
    this.registro.activo = true;
    this.registro.pk.clote = this.mfiltros.pk_clote;

    this.nuevoNodo = {
      'data': {
        'label': '',
        'reg': this.registro,
        'type': 'Folder'
      },
      expanded: true,
      'label': '',
      children: []
    };
  }

  actualizar() {
    super.actualizar();
    if (this.nuevoNodo != null) {
      // Si el nuevoNodo no es nulo, entonces se esta agregando un nodo a un nodo padre
      this.nuevoNodo.data.nombre = this.registro.mdatos.nmodulo;
      this.nuevoNodo.label = this.registro.mdatos.nmodulo;
      this.nuevoNodo.data.type = 'Folder';
      this.nuevoNodo.children = [];
      this.nodoSeleccionado.children.push(this.clone(this.nuevoNodo));
    } else {
      // De lo contrario se esta editando un nodo cualquiera
      this.actualizaNodoSeleccionado(this.nodoSeleccionado, this.registro);
    }
    this.nuevoNodo = null;
  }

  eliminar() {
    super.eliminar();
    // Se eliminan los registros hijos del nodo a eliminar
    this.eliminarRegistrosNodos(this.nodoSeleccionado);
    // Se eliminan los nodos hijos del nodo a eliminar
    if (this.nodoSeleccionado.parent) {
      this.nodoSeleccionado.parent.children = this.nodoSeleccionado.parent.children.filter(n => n.data.reg.idreg !== this.nodoSeleccionado.data.reg.idreg);
    }
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(nodo: TreeNode) {
    this.nodoSeleccionado = nodo;
    super.selectRegistro(this.nodoSeleccionado.data.reg);
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', '', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenModulo', 'nombre', 'nmodulo', 'i.pk = t.pk.cmodulo');
    consulta.cantidad = 50;
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {

  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    this.root = this.crearMenu();
    this.actualizaRegistrosOriginales();
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
  }

  public crearDtoMantenimiento() {
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
    this.postCommitNodosArbol(resp, this.root[0]);
  }

  consultarCatalogos(): any {
  }

  private crearMenu(): TreeNode {
    const root = [
      {
        data: {
          'label': 'ROOT',
          'reg': { mdatos: { eshoja: false }, pk: {} },
          'type': 'Folder'
        },
        expanded: true,
        'label': 'ROOT',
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
        if (this.estaVacio(item.cmodulodependencia)) {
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
        if (!this.estaVacio(item.cmodulodependencia) && parent.pk.cmodulo === item.cmodulodependencia) {
          lchildren.push(item);
        }
      }
    }
    return lchildren;
  }

  private fillRecursively(rootlist: any[], parent: any, lchildren: any[]) {
    parent.mdatos.eshoja = false;
    const treeparent = {
      data: {
        'label': parent.mdatos.nmodulo,
        'reg': parent,
        'type': 'Folder'
      },
      expanded: true,
      'label': parent.mdatos.nmodulo,
      children: []
    };
    rootlist.push(treeparent);

    if (this.estaVacio(parent.cmodulodependencia)) {
      // treeparent.setExpanded(true);
    }
    for (const i in lchildren) {
      if (lchildren.hasOwnProperty(i)) {
        const item: any = lchildren[i];
        const lchildrenin = this.getChildren(item);
        this.fillRecursively(treeparent.children, item, lchildrenin);
      }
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

  mostrarLovModulo(): void {
    this.lovmod.consultar();
    this.lovmod.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovModuloSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.pk.cmodulo = reg.registro.pk;
      this.registro.mdatos.nmodulo = reg.registro.nombre;
    }
  }
}

