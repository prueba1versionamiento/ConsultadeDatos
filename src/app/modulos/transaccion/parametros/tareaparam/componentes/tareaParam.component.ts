import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovModulosComponent } from '@cima/modulos/generales/lov/modulos/componentes/lov.modulos.component';
import { LovTransaccionesComponent } from '@cima/modulos/generales/lov/transacciones/componentes/lov.transacciones.component';
import { LovTramiteComponent } from '@cima/modulos/generales/tramite/componentes/lov.tramite.component';
import { LovTipoTareaComponent } from '@cima/modulos/generales/tipotarea/componentes/lov.tipotarea.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-tarea-param',
  templateUrl: 'tareaParam.html',
  standalone: true,
  imports: [SharedModule, LovTransaccionesComponent, LovTipoTareaComponent],
})
export class TareaParamComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('moduloselect', { static: false })
  private lovModulo: LovModulosComponent;

  @ViewChild('transaccionselect', { static: false })
  private lovtransacciones: LovTransaccionesComponent;

  @ViewChild(LovTramiteComponent, { static: false })
  private lovTramiteComponent: LovTramiteComponent;


  @ViewChild(LovTipoTareaComponent, { static: false })
  private lovTipoTareaComponent: LovTipoTareaComponent;

  public lmodulo: SelectItem[] = [{ label: '...', value: null }];
  public ltramiteaux: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TbpmTareaParam', 'TIPOTAREA', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogoPrincipal();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.activo = true;
    this.registro.cmodulo = this.mfiltros.cmodulo;
    this.registro.ctramite = this.mfiltros.ctramite;
    this.registro.permiteaprobar = false;
    this.registro.permitenegar = false;
    this.registro.permitecambiar = false;
  }

  actualizar() {
    super.actualizar();
  }

  eliminar() {
    super.eliminar();
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }
  public ejecutarCons(event) {
    this.consultar();
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.orden', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TbpmTramiteParam', 'nombre', 'ntramite', 'i.pk=t.ctramite');
    consulta.addSubquery('TbpmTareaParam', 'nombre', 'ntipotarecambios', 'i.pk=t.ctipotarecambios');
    consulta.addSubquery('TgenModulo', 'nombre', 'nmodulo', 'i.pk=t.cmodulo');
    consulta.addSubquery('TgenTransaccion', 'nombre', 'ntransaccion', 'i.pk.cmodulo=t.cmodulo and i.pk.ctransaccion = t.ctransaccion');
    consulta.cantidad = 20;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    if (this.estaVacio(this.mfiltros.cmodulo)) {
      this.mostrarMensajeError('CAMPO MÓDULO REQUERIDO');
      return false;
    }

    if (this.estaVacio(this.mfiltros.ctramite)) {
      this.mostrarMensajeError('CAMPO TRÁMITE REQUERIDO');
      return false;
    }

    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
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
  }

  consultarCatalogoPrincipal(): any {
    this.encerarConsultaCatalogos();

    const consultaModulo = super.crearConsulta('TgenModulo', 'Y', 't.nombre', null, { "pk": "in (select b.cmodulo from TbpmBaseConocimiento b)" }, null);
    consultaModulo.cantidad = 20;
    this.addConsultaCatalogos('LMODULOS', consultaModulo, this.lmodulo, super.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos();
  }


  /* consulta lista de tramites segun el modulo para el mfiltros*/
  consultarCatalogoTramite(): any {
    this.encerarConsultaCatalogos();

    const consultaTipoTran = super.crearConsulta('TbpmTramiteParam', 'Y', 't.nombre', { "cmodulo": this.mfiltros.cmodulo }, null, null);
    consultaTipoTran.cantidad = 100;
    this.addConsultaCatalogos('LTRAMITE', consultaTipoTran, this.ltramiteaux, super.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos();
  }


  onChangeModulo() {
    this.mfiltros.ctramite = null;
    this.consultarCatalogoTramite();
  }

  postQueryCatalogos(resp) {
  }


  limpiartarea() {
    if (!this.estaVacio(this.registro.permitecambiar) && !this.registro.permitecambiar) {
      delete this.registro.ctipotarecambios;
      delete this.registro.mdatos.ntipotarecambios;
    }
  }

  permiteCambio(): boolean {
    if (this.estaVacio(this.registro.permitecambiar)) {
      return false;
    } else {
      return this.registro.permitecambiar
    }
  }

  /* lov modulo */
  mostrarLovModulo(): void {
    this.lovModulo.isBpm = true;
    this.lovModulo.showDialog();
    if (!this.lovModulo.consulto) {
      this.lovModulo.consultar();
    }
  }


  fijarLovModuloSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.mdatos.nmodulo = reg.registro.nombre;
      this.registro.cmodulo = reg.registro.pk;

      this.lovtransacciones.mfiltros.pk_ctransaccion = null;
      this.registro.ctransaccion = null;
      this.registro.mdatos.ntransaccion = null;

      this.registro.mdatos.ntramite = null;
      this.registro.ctramite = null;
      this.mostrarLovTramites();
    }
  }


  /* lov tramites */
  mostrarLovTramites(): void {
    this.lovTramiteComponent.showDialog(this.registro.cmodulo);
    this.lovTramiteComponent.consultar();
  }


  fijarLovTramiteSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.mdatos.ntramite = reg.registro.nombre;
      this.registro.ctramite = reg.registro.pk;
      this.mostrarLovTransacciones();
    }
  }

  /*lov Transacciones*/
  mostrarLovTransacciones(): void {
    this.lovtransacciones.showDialog(this.registro.cmodulo);
    this.lovtransacciones.consultar();
  }


  fijarLovTransaccionesSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.mdatos.ntransaccion = reg.registro.nombre;
      this.registro.cmodulo = reg.registro.pk.cmodulo;
      this.registro.ctransaccion = reg.registro.pk.ctransaccion;
    }
  }


  /* lov tipotarea */
  mostrarLovTipoTareas(): void {
    this.lovTipoTareaComponent.showDialog(this.registro.cmodulo);
    this.lovTipoTareaComponent.consultar();
  }


  fijarLovTipoTareasSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.mdatos.ntipotarecambios = reg.registro.nombre;
      this.registro.ctipotarecambios = reg.registro.pk;
    }
  }


  verificarModulo(): boolean {
    let info: boolean = true;
    if (!this.estaVacio(this.registro.cmodulo)) {
      info = false;
    }
    return info;
  }

}
