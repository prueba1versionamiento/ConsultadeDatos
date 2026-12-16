import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovCargosComponent } from '../../../../../generales/lov/cargos/componentes/lov.cargos.component';
import { RegCargoI } from '../../../../../generales/lov/cargos/interfaces/lovCargoI.interface';

@Component({
  selector: 'app-directivo-info',
  template: `<app-lov-cargos (eventoLov)=selectLovCargo($event)></app-lov-cargos>`,
  standalone: true,
  imports: [LovCargosComponent]
})
export class DirectivoInfoComponent extends BaseComponent implements OnInit, AfterViewInit {

  fregistroseps: any = null;

  @ViewChild(LovCargosComponent, { static: true })
  lovCargosComponent: LovCargosComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TthDirectivo', 'DIRECTIVO', true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();

  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.fregistroseps = null;
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.registro.optlock = 0;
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
    this.fregistroseps = this.integerToDate(registro.fregistroseps);
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'N', 't.pk.cpersona', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenArea',
      'nombre',
      'narea',
      'i.pk.carea = t.carea and i.pk.ccompania = t.pk.ccompania'
    );
    consulta.addSubquery('TgenCargo',
      'nombre',
      'ncargo',
      'i.pk.ccargo = t.ccargo and i.pk.carea = t.carea and i.pk.ccompania = t.pk.ccompania'
    );
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    this.fregistroseps = this.integerToDate(this.registro.fregistroseps);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.actualizar();
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  validaGrabar() {
    return super.validaGrabar('NO HA REALIZADADO LA VALIDACIÓN DEL FORMULARIO [INFORMACION GENERAL]');
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  selectLovCargo(data: RegCargoI) {
    this.registro.ccargo = data.registro.pk.ccargo;
    this.registro.carea = data.registro.pk.carea;
    this.registro.mdatos.ncargo = data.registro.nombre;
  }

  mostrarLovCargo() {
    this.lovCargosComponent.showDialog();
  }

  changeFregistroSeps(fecha: Date) {
    this.registro.fregistroseps = this.fechaToInteger(fecha);
  }

  public onSelectArchivo(event: any) {
    this.registro.mdatos.passwordfirma = "";
    const file = event.files[0];
    this.rqMantenimiento.nombrearchivo = file.name;
    this.nombreArchivoGeneral = file.name;
    this.rqMantenimiento.extension = file.name.substr(file.name.lastIndexOf('.') + 1);

    const fReader = new FileReader();
    fReader.addEventListener('loadend', this.actualizaArchivo);
    fReader.readAsDataURL(file);
  }

  public onCancelArchivo(_: any) {
    this.rqMantenimiento.nombrearchivo = null;
    this.rqMantenimiento.extension = null;
    this.rqMantenimiento.archivobytes = null;
    this.nombreArchivoGeneral = null;
  }

  public actualizaArchivo = (event: any) => {
    this.rqMantenimiento.archivobytes = event.srcElement.result.split('base64,')[1];
  }

}