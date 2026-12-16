import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { SelectItem } from 'primeng/api';

@Component({
  selector: 'app-persona-empleado',
  template: '',
  standalone: true,
  imports: [SharedModule]
})
export class PersonaEmpleadoComponent extends BaseComponent implements OnInit, AfterViewInit {

  public ltipolicencia: SelectItem[] = [{ label: '...', value: null }];

  public ltiposangre: SelectItem[] = [{ label: '...', value: null }];

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];

  public lagencias: SelectItem[] = [{ label: '...', value: null }];

  public lagenciastotal: SelectItem[] = [{ label: '...', value: null }];

  public lcategoriaempleado: SelectItem[] = [{ label: '...', value: null }];

  public lproveedorfirmaelect: SelectItem[] = [{ label: '...', value: null }];

  public esCambioLugarTrabajo: Boolean = false;

  public cSucursalActual: any;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TthuEmpleado', 'EMPLEADO', true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
  }

  ngAfterViewInit() {
    this.mcampos.camposfecha.finiciofirma = null;
    this.mcampos.camposfecha.ffinfirma = null;
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.registro.optlock = 0;
    this.registro.ctiposangreccatalogo = 1030;
    this.registro.ctipolicenciaccatalogo = 1031;
    this.registro.ccategoriaempccatalogo = 9391;
    this.registro.cproveedorfirmaelectccatalogo = 9392;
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

  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'N', 't.pk.cpersona', this.mfiltros, this.mfiltrosesp);
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    this.validarPostQuery(resp);


  }

  validarPostQuery(resp: any) {

    if (resp === null || resp === undefined) {
      return;
    }

    if (resp.EMPLEADO === null || resp.EMPLEADO === undefined) {
      return;
    }

    this.cSucursalActual = resp.EMPLEADO.csucursal;
    this.cambiarSucursal(this.registro.csucursal);
  }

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
    return super.validaGrabar('NO HA REALIZADADO LA VALIDACIÓN DEL FORMULARIO[INFORMACION GENERAL]');
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  public cambiarSucursal(csucursal: any) {
    if (this.estaVacio(csucursal)) {
      this.registro.csucursal = null;
      return;
    }
    this.fijarListaAgencias(Number(csucursal));
  }

  public fijarListaAgencias(csucursal: any) {
    this.lagencias = [];
    this.lagencias.push({ label: '...', value: null });
    for (const i in this.lagenciastotal) {
      if (this.lagenciastotal.hasOwnProperty(i)) {
        const reg: any = this.lagenciastotal[i];
        if (reg !== undefined && reg.value !== '' && reg.value !== null && reg.value.csucursal === Number(csucursal)) {
          this.lagencias.push({ label: reg.label, value: reg.value.cagencia });
        }
      }
    }
    this.registro.cagencia = this.lagencias[1].value;
    if (this.registro.csucursal != this.cSucursalActual) {
      this.esCambioLugarTrabajo = false;
    }
  }
}
