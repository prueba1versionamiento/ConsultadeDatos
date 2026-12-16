import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { OpeAsignacionComponent } from './_opeAsignacion.component';
import { OpeAsignacionDetComponent } from './_opeAsignacionDet.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-entrega-activo',
  templateUrl: 'entregaActivo.html',
  standalone: true,
  imports: [SharedModule, OpeAsignacionDetComponent, OpeAsignacionComponent],
})
export class EntregaActivoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(OpeAsignacionComponent, { static: false })
  opeAsignacion: OpeAsignacionComponent;

  @ViewChild(OpeAsignacionDetComponent, { static: false })
  opeAsignacionDet: OpeAsignacionDetComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'ENTREGAACTIVO', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
  }

  selectRegistro(registro: any) {
    // No existe para el padre
  }

  crearNuevo() {
    // No existe para el padre
  }

  actualizar() {
    // No existe para el padre
  }

  eliminar() {
    // No existe para el padre
  }

  cancelar() {
    // No existe para el padre
  }

  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta() {
    this.fijarFiltrosConsulta();
    const conOpeActivo = this.opeAsignacion.crearDtoConsulta();
    this.addConsultaPorAlias(this.opeAsignacion.alias, conOpeActivo);

    const conOpeCuota = this.opeAsignacionDet.crearDtoConsulta();
    this.addConsultaPorAlias(this.opeAsignacionDet.alias, conOpeCuota);
  }

  private fijarFiltrosConsulta() {
    this.opeAsignacion.fijarFiltrosConsulta();
    this.opeAsignacionDet.fijarFiltrosConsulta();
  }

  validaFiltrosConsulta(): boolean {
    return this.opeAsignacion.validaFiltrosRequeridos() && this.opeAsignacionDet.validaFiltrosRequeridos();
  }

  public postQuery(resp: any) {
    this.opeAsignacion.postQuery(resp);
    this.opeAsignacionDet.postQuery(resp);
  }

  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    super.addMantenimientoPorAlias(this.opeAsignacion.alias, this.opeAsignacion.getMantenimiento(1));
    super.addMantenimientoPorAlias(this.opeAsignacionDet.alias, this.opeAsignacionDet.getMantenimiento(2, false, 'TacfOperacionAsignacion', 'pk', 'pk.casignacion'));
    this.rqMantenimiento.areaActivo = this.opeAsignacion.mcampos.carea;
    this.rqMantenimiento.cargoActivo = this.opeAsignacion.mcampos.ccargo;
    super.grabar({ multiplecommit: false });
  }

  validaGrabar() {
    return this.opeAsignacion.validaGrabar() && this.opeAsignacionDet.validaGrabar();
  }

  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  public postCommit(resp: any) {
    this.opeAsignacion.postCommitEntityBean(resp, this.getDtoMantenimiento(this.opeAsignacion.alias));
    this.opeAsignacionDet.postCommitEntityBean(resp, this.getDtoMantenimiento(this.opeAsignacionDet.alias));
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaProf = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, { pk_ccatalogo: 9375, activo: true });
    consultaProf.cantidad = 20;
    this.addConsultaCatalogos('ESTADOCONSERV', consultaProf, this.opeAsignacionDet.lestadosConservacion, super.llenaListaCatalogo, 'pk.cdetalle');

    const consultaDisp = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, { pk_ccatalogo: 9485, activo: true });
    consultaDisp.cantidad = 20;
    this.addConsultaCatalogos('ESTADODISP', consultaDisp, this.opeAsignacionDet.lestadosDisponibilidad, super.llenaListaCatalogo, 'pk.cdetalle');

    const consultaArea = super.crearConsulta('TgenArea', 'Y', 't.nombre', {}, {}, { "activo": 1 });
    consultaArea.cantidad = 1000;
    this.addConsultaCatalogos('AREA', consultaArea, this.opeAsignacion.lareas, super.llenaListaCatalogo, 'pk.carea');

    this.ejecutarConsultaCatalogos();
  }

}
