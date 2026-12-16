import { Component, OnInit, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { SelectItem } from 'primeng/api';

@Component({
  selector: 'app-solicitud-tcr',
  template: '',
  standalone: true,
  imports: [SharedModule]
})
export class SolicitudComponent extends BaseComponent implements OnInit, AfterViewInit {

  public lproductototal: any[];
  public ltipoproductototal: any = []; // Contien todos los tipos de productos de todos los modulos para evitar varias consultas a la base.
  public lproducto: SelectItem[] = [{ label: '...', value: null }];

  public ltipoproducto: SelectItem[] = [{ label: '...', value: null }];
  public lmoneda: SelectItem[] = [{ label: '...', value: null }];

  public capacidadPagoMensaje: "";

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TtcrSolicitud', 'TTCRSOLICITUD', true, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
    this.registro.fingreso = this.appService.dtoServicios.mradicacion.fcontable;
    this.registro.cmodulo = 37;
    this.registro.ccompania = 1;
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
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
    // La consulta se hace desde el componente padre.
  }

  public crearDtoConsulta(): Consulta {
    const consulta = super.crearConsulta(this.entityBean, 'N', '', this.mfiltros, this.mfiltrosesp);
    consulta.cantidad = 1;
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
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
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

}
