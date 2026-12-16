import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { TreeNode } from 'primeng/api';
import { LovLotesComponent } from '../../../lov/lotes/componentes/lov.lotes.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { TreeTableModule } from 'primeng/treetable';
import { SelectButtonModule } from 'primeng/selectbutton';
import { OrganizationChartModule } from 'primeng/organizationchart';
import { AccionesArbolComponent } from '@cima/util/componentes/accionesarbol/componentes/accionesArbol.component';
@Component({
  selector: 'app-dep-lote',
  templateUrl: 'dependenciaLote.html',
  standalone: true,
  imports: [SharedModule, AccionesArbolComponent, TreeTableModule, SelectButtonModule, LovLotesComponent, OrganizationChartModule],
})
export class DependenciaLoteComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovLotesComponent, { static: false })
  private lovlotes: LovLotesComponent;

  public root: any = [];

  public nodoSeleccionado: TreeNode;

  private nuevoNodo: TreeNode;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TloteDependencia', 'DEPLOTE', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    if (this.nodoSeleccionado.label !== 'ROOT') {
      this.registro.clotedependencia = this.nodoSeleccionado.data.reg.pk;
    }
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
      this.nuevoNodo.data.nombre = this.registro.mdatos.nlote;
      this.nuevoNodo.label = this.registro.mdatos.nlote;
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
    console.log('verificar', nodo)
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
    consulta.cantidad = 2000;
    consulta.addSubquery('TloteCodigo', 'nombre', 'nlote', 'i.pk = t.pk');

    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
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

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
    this.postCommitNodosArbol(resp, this.root[0]);
  }

  private crearMenu(): TreeNode {
    const root = [
      {
        data: {
          'label': 'ROOT',
          'reg': { orden: '', mdatos: { eshoja: false }, pk: {} },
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
        if (this.estaVacio(item.clotedependencia)) {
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
        if (!this.estaVacio(item.clotedependencia) && parent.pk === item.clotedependencia) {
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
        'label': parent.mdatos.nlote,
        'reg': parent,
        'type': 'Folder'
      },
      expanded: true,
      'label': parent.mdatos.nlote,
      children: []
    };
    rootlist.push(treeparent);

    if (this.estaVacio(parent.clotedependencia)) {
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

  mostrarLovLotes(): void {
    this.lovlotes.consultar();
    this.lovlotes.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovLotesSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.pk = reg.registro.pk;
      this.registro.mdatos.nlote = reg.registro.nombre;
    }
  }

}
