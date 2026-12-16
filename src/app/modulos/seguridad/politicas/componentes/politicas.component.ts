import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-politicas',
  templateUrl: 'politicas.html',
  standalone: true,
  imports: [SharedModule]
})
export class PoliticasComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public lcanales: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TsegPolitica', 'POLITICA', true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);

    this.consultarCatalogos();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.registro.pk.ccanal = this.mfiltros.pk_ccanal;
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
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.ccanal', this.mfiltros, this.mfiltrosesp);
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  habilitarEdicion() {
    if (this.estaVacio(this.mfiltros.pk_ccanal)) {
      this.mostrarMensajeError('CANAL REQUERIDO');
      return false;
    }
    return super.habilitarEdicion();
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

  validaGrabar() {
    if (!super.validaGrabar()) {
      return false;
    }
    if (this.registro.pk.ccanal == null) {
      this.mostrarMensajeError('CANAL REQUERIDO');
      return false;
    }
    return true;
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  cambiarCanal(event: any): any {
    this.mfiltros.pk_ccanal = event.value;
    this.consultar();
  }

  consultarCatalogos(): any {
    this.limpiarMensajes();
    this.lconsulta = [];
    this.llenarConsultaCatalogos();

    this.appService.dtoServicios.ejecutarConsultaRest(this.getRequestConsulta('C'), { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe(
        resp => {
          this.manejaRespuestaCatalogos(resp);
        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        });
  }

  llenarConsultaCatalogos(): void {
    const consultaCanal = super.crearConsulta('TgenCanales', 'Y', 't.nombre', {}, {});
    consultaCanal.cantidad = 50;
    this.addConsultaPorAlias('CANALES', consultaCanal);
  }

  /**Manejo respuesta de consulta de catalogos. */
  private manejaRespuestaCatalogos(resp: any) {
    const msgs = [];
    if (resp.cod === 'OK') {
      this.llenaListaCatalogo(this.lcanales, resp.CANALES);
    }
    this.lconsulta = [];
  }

}
