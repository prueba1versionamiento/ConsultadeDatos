import { Component, OnInit, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { SelectItem } from 'primeng/api';

@Component({
  selector: 'app-acciones-ope',
  templateUrl: '_accionesOperacion.html',
  standalone: true,
  imports: [SharedModule]
})
export class AccionesOperacionComponent extends BaseComponent implements OnInit, AfterViewInit {

  public ltipogestion: SelectItem[] = [{ label: '...', value: null }];

  public ltipocontacto: SelectItem[] = [{ label: '...', value: null }];

  public lresultadocontacto: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcobGestionAccion', 'TCOBGESTIONACCION', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
    this.mcampos.camposfecha.fpromesapago = null;
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.pk.cgestion = this.mcampos.cgestion;
    this.registro.pk.coperacion = this.mcampos.coperacion;
  }

  actualizar() {
    this.actualizaCamposFecha([this.registro]);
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

  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 'freal', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }

  grabar(): void {
  }

  validaGrabar() {
    return super.validaGrabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

}
