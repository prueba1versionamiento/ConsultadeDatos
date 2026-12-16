import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AccionesEditarComponent } from '@cima/util/shared/componentes/accionesEditar.componente';
import { SharedModule } from '@cima/util/shared/shared.module';
import { SelectItem } from 'primeng/api';

@Component({
  selector: 'app-informacion-adicional',
  templateUrl: 'informacionadicional.html',
  standalone: true,
  imports: [SharedModule]
})
export class InformacionAdicionalComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(AccionesEditarComponent, { static: false })
  accionesEditar: AccionesEditarComponent;

  public ltipovivienda: SelectItem[] = [{ label: '...', value: null }];

  // true en creacion, se actualiza luego de la consulta en el componente creacionNatrales.component
  public mostrareditar = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TthuInformacionAdicional', 'INFORMACIONADICIONAL', true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.optlock = 0;
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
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

  // Inicia CONSULTA *********************
  consultar() {
    //    this.crearDtoConsulta();
    //    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    if (this.tran === 62) {
      this.entityBean = 'TperInformacionAdicional';
    }

    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'N', 't.pk', this.mfiltros, this.mfiltrosesp);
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

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  validaGrabar() {
    return super.validaGrabar('NO HA REALIZADO LA VALIDACIÓN DEL FORMULARIO INFORMACIÓN ADICIONAL');
  }

}
