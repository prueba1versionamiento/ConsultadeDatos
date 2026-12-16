import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';

@Component({
  selector: 'app-promotor',
  template: ``,
  standalone: true
})
export class PromotorComponent extends BaseComponent implements OnInit, AfterViewInit {

  public tieneemail = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TvisPromotor', 'PROMOTOR', true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.registro.pk.cpromotor = '';
    this.registro.mdatos.csucursaling = this.appService.dtoServicios.mradicacion.csucursal;
    this.registro.mdatos.cagenciaing = this.appService.dtoServicios.mradicacion.cagencia;
    this.registro.mdatos.nsucursal = this.appService.dtoServicios.mradicacion.nsucursal;
    this.registro.mdatos.nagencia = this.appService.dtoServicios.mradicacion.nagencia;
    this.registro.mdatos.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.registro.mdatos.pk.cpromotor = '';
    this.registro.esfuncionario = false;
    this.registro.estado = true;
    this.registro.cusuarioing = this.appService.dtoServicios.mradicacion.cusuario;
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
    var consultaPromot: any = {
      't.identificacion =': "'" + this.componentehijo.registro.identificacion + "'"
    }
    const promotor = super.crearConsulta('TvisPromotor', 'N', 't.nombre', null, consultaPromot);
    this.addConsultaPorAlias('PROMOTOR', promotor);

    return promotor;
  }

  public crearDtoConsultaPersona(): Consulta {
    this.mfiltrosesp = {
      't.identificacion =': "'" + this.componentehijo.registro.identificacion + "'"
    }
    const persona = super.crearConsulta('TperPersonaDetalle', 'N', 't.nombre', null, this.mfiltrosesp);
    this.addConsultaPorAlias('PERSONADETALLE', persona);

    return persona;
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
    if (!this.estaVacio(this.registro.email)) {
      this.tieneemail = true;
    }

    if (this.tran === 1050) {
      if (resp.PERSONADETALLE !== null) {
        this.registro.nombre = resp.PERSONADETALLE.nombre;
        this.registro.identificacion = resp.PERSONADETALLE.identificacion;
        this.registro.email = resp.PERSONADETALLE.email;
        this.registro.celular = resp.PERSONADETALLE.celular;
      }
    }

    this.registro.mdatos.csucursaling = this.appService.dtoServicios.mradicacion.csucursal;
    this.registro.mdatos.cagenciaing = this.appService.dtoServicios.mradicacion.cagencia;
    this.registro.mdatos.nsucursal = this.appService.dtoServicios.mradicacion.nsucursal;
    this.registro.mdatos.nagencia = this.appService.dtoServicios.mradicacion.nagencia;

  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.actualizar();
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  validaGrabar() {
    return super.validaGrabar('NO HA REALIZADADO LA VALIDACIÓN DEL FORMULARIO [INFORMACION GENERAL PROMOTOR]');
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }



}
