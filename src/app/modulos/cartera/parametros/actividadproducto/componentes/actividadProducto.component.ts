import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { TreeNode } from 'primeng/api';
import { SelectItem } from 'primeng/api';
import { LovActEconomicaComponent } from '../../../../cartera/lov/acteconomica/componentes/lov.actEconomica.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { TreeTableModule } from 'primeng/treetable';
import { SelectButtonModule } from 'primeng/selectbutton';
import { AccionesArbolComponent } from '@cima/util/componentes/accionesarbol/componentes/accionesArbol.component';

@Component({
  selector: 'app-actividad-producto',
  templateUrl: 'actividadProducto.html',
  standalone: true,
  imports: [SharedModule, AccionesArbolComponent, TreeTableModule, SelectButtonModule, LovActEconomicaComponent],
})
export class ActividadProductoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('actseleccion', { static: false })
  private lovActEconomica: LovActEconomicaComponent;

  @ViewChild('actbusqueda', { static: false })
  private lovActEconomicaBusqueda: LovActEconomicaComponent;

  public lproducto: SelectItem[] = [{ label: '...', value: null }];

  public ltipoproductototal: any = [];

  public ltipoproducto: SelectItem[] = [{ label: '...', value: null }];

  public ltipocredito: SelectItem[] = [{ label: '...', value: null }];

  public root: any = [];

  public nodoSeleccionado: TreeNode;

  private nuevoNodo: TreeNode;

  public tiposmenu: SelectItem[];

  public maximonivel = 6;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcarActEconomicaProducto', 'ACTIVIDADPRODUCTO', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.tiposmenu = [];
    this.tiposmenu.push({ label: 'Menu padre', value: false });
    this.tiposmenu.push({ label: 'Transacción', value: true });
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
    this.lovActEconomicaBusqueda.esBusqueda = true;
  }

  crearNuevo() {
    if (this.estaVacio(this.mfiltros.pk_ctipoproducto)) {
      this.mostrarMensajeError('TIPO DE PRODUCTO REQUERIDO');
    }
    super.crearNuevo();
    this.mostrarLovActEconomica();
  }

  actualizar() {
    super.actualizar();
    if (this.nuevoNodo != null) {
      // Si el nuevoNodo no es nulo, entonces se esta agregando un nodo a un nodo padre
      if (!this.registro.mdatos.eshoja) {
        this.nuevoNodo.data.nombre = this.registro.mdatos.nactividad;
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.codigo', this.mfiltros, this.mfiltrosesp);
    consulta.cantidad = 4000;
    consulta.addSubquery('TcarActEconomica', 'nombre', 'nactividad', 'i.pk = t.pk.codigo');

    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    this.root = this.crearMenu();
    this.actualizaRegistrosOriginales();
  }

  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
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

  actualizaNodoSeleccionado(nodoSeleccionado, registro) {
    nodoSeleccionado.data.nombre = registro.mdatos.nactividad;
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
        if (!this.estaVacio(item.codigopadre) && parent.pk.codigo === item.codigopadre) {
          lchildren.push(item);
        }
      }
    }
    return lchildren;
  }

  private fillRecursively(rootlist: any[], parent: any, lchildren: any[]) {
    if (lchildren.length > 0 || parent.codigopadre === null || parent.nivel < this.maximonivel) {
      parent.mdatos.eshoja = false;
      const treeparent = {
        data: {
          'nombre': parent.mdatos.nactividad,
          'reg': parent,
          'type': 'Folder'
        },
        children: []
      };
      rootlist.push(treeparent);

      if (this.estaVacio(parent.codigopadre)) {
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
      const nombre = parent.mdatos.nactividad != null ? parent.mdatos.nactividad : '';
      const treeparent = {
        'data': {
          'nombre': parent.mdatos.nactividad,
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

  mostrarLovActEconomica(): void {
    if (this.estaVacio(this.nodoSeleccionado)) {
      return;
    }
    this.lovActEconomica.mfiltros = {};
    this.lovActEconomica.mfiltrosesp = {};
    if (this.nodoSeleccionado.data.nombre === 'ROOT') {
      this.lovActEconomica.nivelactual = 1;
    } else {
      this.lovActEconomica.mfiltros.codigopadre = this.nodoSeleccionado.data.reg.pk.codigo;
      this.lovActEconomica.nivelactual = this.nodoSeleccionado.data.reg.nivel + 1;
      if (this.lovActEconomica.nivelactual > this.maximonivel) {
        this.mostrarMensajeInfo('ULTIMO NIVEL ALCANZADO');
        return;
      }
    }
    this.lovActEconomica.nodoComponenteSeleccionado = this.nodoSeleccionado;
    this.lovActEconomica.consultar();
    this.lovActEconomica.showDialog();
  }

  fijarLovActEconomicaSelec(reg: any): void {
    if (reg.lregistros !== undefined) {
      for (const i in reg.lregistros) {
        if (reg.lregistros.hasOwnProperty(i)) {
          const item = reg.lregistros[i];
          this.crearnuevoRegistro();
          this.registro.pk.codigo = item.pk;
          this.registro.pk.cmodulo = 7;
          this.registro.pk.cproducto = this.mfiltros.pk_cproducto;
          this.registro.pk.ctipoproducto = this.mfiltros.pk_ctipoproducto;
          this.registro.codigopadre = item.codigopadre;
          this.registro.nivel = item.nivel;
          this.registro.activo = true;
          this.registro.nombre = item.nombre;
          this.registro.mdatos.nactividad = item.nombre;

          this.nuevoNodo = {
            data: {
              'nombre': '',
              'reg': this.registro,
              'type': 'Document'
            },
            expanded: true
          };
          this.actualizar();
        }
      }
    }
  }

  abrirLovBusqueda(): void {
    if (!this.lovActEconomicaBusqueda.consulto) {
      this.lovActEconomicaBusqueda.consultar();
    }
    this.lovActEconomicaBusqueda.showDialog();
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const mfiltrosProd: any = { 'pk_cmodulo': 7 };
    const consultaProd = super.crearConsulta('TgenProducto', 'Y', 't.nombre', mfiltrosProd, null);
    consultaProd.cantidad = 100;
    this.addConsultaCatalogos('PRODUCTO', consultaProd, this.lproducto, super.llenaListaCatalogo, 'pk.cproducto');

    const mfiltrosTipoProd: any = { 'pk_cmodulo': 7 };
    const consultaTipoProd = super.crearConsulta('TgenTipoProducto', 'Y', 't.nombre', mfiltrosTipoProd, null);
    consultaTipoProd.cantidad = 100;
    this.addConsultaCatalogos('TIPOPRODUCTO', consultaTipoProd, null, null);

    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp: any) {
    if (resp.cod === 'OK') {
      this.llenaListaCatalogo(this.lproducto, resp.PRODUCTO, 'pk.cproducto');
      this.ltipoproductototal = resp.TIPOPRODUCTO;

      if (this.lproducto.length > 1) {
        this.mfiltros.pk_cproducto = this.lproducto[1].value;
        this.fijarListaTipoProducto(this.mfiltros.pk_cproducto);
      }
    }
  }

  cambiarTipoProducto(event: any): any {
    if (this.estaVacio(this.mfiltros.pk_cproducto)) {
      return;
    }
    this.fijarListaTipoProducto(Number(event.value));
  }

  fijarListaTipoProducto(cproducto: any) {
    this.ltipoproducto = [];
    //  this.ltipoproducto.push({ label: '...', value: null });
    for (const i in this.ltipoproductototal) {
      if (this.ltipoproductototal.hasOwnProperty(i)) {
        const reg: any = this.ltipoproductototal[i];
        if (reg !== undefined && reg.value !== null && reg.pk.cproducto === Number(cproducto)) {
          this.ltipoproducto.push({ label: reg.nombre, value: reg.pk.ctipoproducto });
        }
      }
    }

    this.mfiltros.pk_ctipoproducto = null;
    if (this.ltipoproducto.length > 0) {
      this.mfiltros.pk_ctipoproducto = this.ltipoproducto[0].value;
      this.consultar();
    }
  }
}
