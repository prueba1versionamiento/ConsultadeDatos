import { Component, OnInit, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { TotalFinancieraI } from '../interfaces/estado-financiero.interface';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-informacion-financiera',
  templateUrl: '_informacionFinanciera.html',
  standalone: true,
  imports: [SharedModule,]
})
export class InformacionFinancieraComponent extends BaseComponent implements OnInit, AfterViewInit {
  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TperJuridicaFinanciera', 'SITUACIONFINANCIERA', false, true);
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
    this.registro.pk.cpersona = this.mfiltros.pk_cpersona;
  }

  actualizar() {
    let activo = 0;
    let pasivo = 0;
    let ingreso = 0;
    let egresos = 0;
    if (!this.estaVacio(this.registro.totalactivos)) {
      activo = this.registro.totalactivos;
    }
    if (!this.estaVacio(this.registro.totalpasivos)) {
      pasivo = this.registro.totalpasivos;
    }
    if (!this.estaVacio(this.registro.totalingresos)) {
      ingreso = this.registro.totalingresos;
    }
    if (!this.estaVacio(this.registro.totalegresos)) {
      egresos = this.registro.totalegresos;
    }

    if (pasivo > activo) {
      super.mostrarMensajeError('PASIVO NO PUEDE SER MAYOR AL ACTIVO');
      return;
    }

    if (egresos > ingreso) {
      super.mostrarMensajeError('EGRESOS NO PUEDEN SER MAYORES A LOS INGRESOS');
      return;
    }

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

  public crearDtoConsultaTotalesFinanciero(periodo: number = Number(this.anioactual)) {
    this.rqConsulta.CODIGOCONSULTA = 'TOTALESCUENTAJURIDICA';
    this.rqConsulta.periodo = periodo;
    super.consultar();
  }


  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 'pk.fsituacionfinanciera', this.mfiltros, this.mfiltrosesp);
    this.addConsulta(consulta);
    return consulta;
  }

  public crearDtoConsultaAnio(): Consulta {
    const consulta = super.crearConsulta(this.entityBean, 'Y', 'pk.fsituacionfinanciera', this.mfiltros, this.mfiltrosesp);
    this.addConsultaPorAlias('FINANCIERAUPDATE', consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  public fijarFiltrosConsultaPorAnio(periodo: number = Number(this.anioactual)) {
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.mfiltros.pk_fsituacionfinanciera = periodo;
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

  validaGrabar() {
    return super.validaGrabar('NO HA REALIZADADO LA VALIDACIÓN DEL FORMULARIO[INFORMACION FINANCIERA]');
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
    this.consultar();
  }

  public calcularPatrimonio() {
    let activo = 0;
    let pasivo = 0;
    if (!this.estaVacio(this.registro.totalactivos)) {
      activo = this.registro.totalactivos;
    }
    if (!this.estaVacio(this.registro.totalpasivos)) {
      pasivo = this.registro.totalpasivos;
    }
    this.registro.patrimonio = activo - pasivo;
  }

  public calcularUtilidad() {
    let ingresos = 0;
    let egresos = 0;
    if (!this.estaVacio(this.registro.totalingresos)) {
      ingresos = this.registro.totalingresos;
    }
    if (!this.estaVacio(this.registro.totalegresos)) {
      egresos = this.registro.totalegresos;
    }
    this.registro.utilidad = ingresos - egresos;
  }
}
