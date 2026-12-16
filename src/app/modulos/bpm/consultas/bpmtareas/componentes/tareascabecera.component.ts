import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovBpmProcesosComponent } from '@cima/modulos/bpm/lov/bpmprocesos/componentes/lov.bpmProcesos.component';
import { LovModulosComponent } from '@cima/modulos/generales/lov/modulos/componentes/lov.modulos.component';
import { LovProductoComponent } from '@cima/modulos/generales/lov/producto/componentes/lov.producto.component';
import { LovTipoProductoComponent } from '@cima/modulos/generales/lov/tipoproducto/componentes/lov.tipoProducto.component';
import { LovCategoriaProdComponent } from '@cima/modulos/generales/lov/categoriaprod/componentes/lov.categoriaProd.component';
import { TramitesTareasAsignadosComponent } from '../subcomponentes/tramitesTareasAsignados.component';
import { LovUsuariosOriginacionComponent } from '@cima/modulos/originacion/lov/usuarios/lov.usuarios.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';

@Component({
  selector: 'app-tareas-cabecera-consulta',
  templateUrl: 'tareascabecera.html',
  standalone: true,
  imports: [SharedModule, LovModulosComponent, LovProductoComponent, LovTipoProductoComponent, LovUsuariosComponent,
    LovCategoriaProdComponent, TramitesTareasAsignadosComponent]
})
export class TareasCabeceraComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovBpmProcesosComponent, { static: false })
  lovProcesos: LovBpmProcesosComponent;

  @ViewChild(LovModulosComponent, { static: false })
  private lovModulo: LovModulosComponent;

  @ViewChild(LovProductoComponent, { static: false })
  private lovProducto: LovProductoComponent;

  @ViewChild(LovTipoProductoComponent, { static: false })
  private lovTipoProducto: LovTipoProductoComponent;

  @ViewChild(LovCategoriaProdComponent, { static: false })
  private lovCatProd: LovCategoriaProdComponent;

  @ViewChild(TramitesTareasAsignadosComponent, { static: false })
  private tramiteTareasAsignadas: TramitesTareasAsignadosComponent;

  @ViewChild("lovusuario", { static: false })
  private lovUsuarios: LovUsuariosOriginacionComponent;

  constructor(router: Router, appService: AppService, public route: ActivatedRoute) {
    super(router, appService, 'ABSTRACT', 'AGENDA', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros, this.route);

    this.route['queryParams'].subscribe((p: any) => {
      // Si no es el mismo tab no hace nada
      if (!this.esTabActual()) {
        return;
      }
      if (p.bpmtareacompleta) {
        const bpmtarea = JSON.parse(p.bpmtareacompleta);
        // Si es diferente, se esta llamando a la misma transaccion de bpm pero con otra tarea, preguntar si desea consultar
        this.consultar();
      }
    });
  }

  ngAfterViewInit() {
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.tramiteTareasAsignadas.consultar();
  }

  validaFiltrosConsulta(): boolean {
    return this.tramiteTareasAsignadas.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    // super.postQueryEntityBean(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
  }

  public postCommit(resp: any) {
    // super.postCommitEntityBean(resp);
  }

  mostrarLovModulo(): void {
    this.lovModulo.isBpm = true;
    this.lovModulo.showDialog();
    if (!this.lovModulo.consulto) {
      this.lovModulo.consultar();
    }
  }

  fijarLovModuloSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.cmodulo = reg.registro.pk;
      this.mcampos.nmodulo = reg.registro.nombre;

      this.mcampos.ncategoria = null;
      this.mfiltros.ccategoria = null;
      this.mcampos.nproducto = null;
      this.mfiltros.cproducto = null;
      this.mcampos.ntipoproducto = null;
      this.mfiltros.ctipoproducto = null;
    }
    this.lovCatProd.mfiltrosigual.pk_cmodulo = this.mfiltros.cmodulo;
    this.lovCatProd.consultar();
  }

  consultoCatProd(reg: any) {
    this.mcampos.existecat = reg.existe;
    if (reg.existe) {
      this.mostrarLovCatProd();
    } else {
      // this.mostrarLovProducto();
    }
  }

  mostrarLovCatProd(): void {
    if (this.estaVacio(this.mfiltros.cmodulo)) {
      this.mostrarMensajeError('MÓDULO REQUERIDO');
      return;
    }
    this.lovCatProd.showDialog();
  }

  fijarLovCatProdSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.ccategoria = reg.registro.pk.ccategoria;
      this.mcampos.ncategoria = reg.registro.nombre;

      this.mcampos.nproducto = null;
      this.mfiltros.cproducto = null;
      this.mcampos.ntipoproducto = null;
      this.mfiltros.ctipoproducto = null;
    }
    // this.mostrarLovProducto();
  }

  mostrarLovProducto(): void {
    if (this.estaVacio(this.mfiltros.cmodulo)) {
      this.mostrarMensajeError('MÓDULO REQUERIDO');
      return;
    }
    if (this.mcampos.existecat && this.estaVacio(this.mfiltros.ccategoria)) {
      this.mostrarMensajeError('CATEGORÍA REQUERIDA');
      return;
    }
    this.lovProducto.showDialog(this.mfiltros.cmodulo);
    this.lovProducto.consultar();
  }

  fijarLovProducto(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.nproducto = reg.registro.nombre;
      this.mfiltros.cmodulo = reg.registro.pk.cmodulo;
      this.mfiltros.cproducto = reg.registro.pk.cproducto;

      this.mcampos.ntipoproducto = null;
      this.mfiltros.ctipoproducto = null;
    }
  }

  mostrarLovTipoProducto(): void {
    if (this.estaVacio(this.mfiltros.cmodulo)) {
      this.mostrarMensajeError('MÓDULO REQUERIDO');
      return;
    }
    if (this.estaVacio(this.mfiltros.cproducto)) {
      this.mostrarMensajeError('PRODUCTO REQUERIDO');
      return;
    }
    this.lovTipoProducto.showDialog(this.mfiltros.cmodulo, this.mfiltros.cproducto);
    this.lovTipoProducto.consultar();
  }

  fijarLovTipoProducto(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.ntipoproducto = reg.registro.nombre;
      this.mfiltros.ctipoproducto = reg.registro.pk.ctipoproducto;
    }
  }


  mostrarLovUsuarios(): void {
    this.lovUsuarios.showDialog();
  }

  fijarLovUsuariosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.cusuario = reg.registro.mdatos.cusuario;
      this.mcampos.npersona = reg.registro.mdatos.npersona;
    }
  }
}
