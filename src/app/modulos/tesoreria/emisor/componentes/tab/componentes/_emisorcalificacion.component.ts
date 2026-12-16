import { Component, OnInit, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { SelectItem } from 'primeng/api';


@Component({
  selector: 'app-emisor-calificacion',
  templateUrl: '_emisorcalificacion.html',
  standalone: true,
  imports: [SharedModule]
})
export class EmisorCalificacionComponent extends BaseComponent implements OnInit, AfterViewInit {

  public lcalificacionemisor: SelectItem[] = [{ label: '...', value: null }];

  public lcalificadorariesgo: SelectItem[] = [{ label: '...', value: null }];

  public lcalificacionriesgo: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TtesEmisorCalificacion', 'EMISORCALIFICACION', true, false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
  }

  ngAfterViewInit() {
    this.registro.pk = null;
    this.mcampos.validacalificacion = false;
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.fcalificacion = this.fechaToInteger(this.mcampos.fechacalificacion);
  }

  actualizar() {
    super.actualizar();
    this.registro.fcalificacion = this.fechaToInteger(this.mcampos.fechacalificacion);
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
    const consulta = super.crearConsulta(this.entityBean, 'N', null, this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TtesCalificacionEmisor', 'sp', 'ns_p', 'i.pk = t.ccalificacionemisor');
    consulta.addSubquery('TtesCalificadorasRiesgo', 'nombre', 'ncaliriesgo', 'i.pk = t.ccalificadorariesgo');
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  validaGrabar(): boolean {

    if (this.registro.pk == null) { // para cuando ingresa un emisor.
      this.mcampos.validacalificacion = true;
      return true;
    }

    if (this.mcampos.validacalificacion) {
      if (!this.estaVacio(this.registro.pk)) { // para cuando ingresa la calificacion.
        return super.validaGrabar('NO HA REALIZADADO LA VALIDACIÓN DEL FORMULARIO[CALIFICACIÓN EMISOR]');
      }
    }

    return super.validaGrabar('NO HA REALIZADADO LA VALIDACIÓN DEL FORMULARIO[CALIFICACIÓN EMISOR]');
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    if (resp.cod === 'OK') {
      this.mcampos.fechacalificacion = this.integerToDate(this.registro.fcalificacion);

      if (resp.EMISORCALIFICACION == null) {
        this.registro.pk = resp.EMISOR.pk;
        this.mcampos.validacalificacion = true;
      }
    }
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

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
    if (resp.cod == 'OK') {
      if (resp.EMISOR.length > 0) {
        this.registro.pk = resp.EMISOR[0].pk;
      } else {
        this.mcampos.validacalificacion = false;
      }

    }
  }

}
