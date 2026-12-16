import { Component, OnInit, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';


@Component({
  selector: 'app-acumulacion',
  template: ``,
  standalone: true
})
export class AcumulacionComponent extends BaseComponent implements OnInit, AfterViewInit {
  public minDateValue = null;
  public maxDateValue = null;
  public validaroperacion = false;
  public validardebitopago = false;
  public validarcancelacredito = false;
  public lmotivoinversion: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TvisSolicitudAcumulacion', 'ACUMULACION', true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
    this.mcampos.camposfecha.fapertura = null;
    this.minDateValue = this.integerToDate(Number(this.appService.dtoServicios.mradicacion.fcontable));

    let fFin = this.integerToDate(Number(this.appService.dtoServicios.mradicacion.fcontable));
    fFin.setDate(fFin.getDate() + 40);
    this.maxDateValue = fFin;
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
  }

  crearNuevo() {
    this.registro.debitoautomatico = false;
    this.registro.renovable = false;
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
    consulta.addSubquery('TvisMotivoInversion', 'nombre', 'nmotivo', 'i.pk = t.cmotivoinversion');

    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta(csolicitud: any) {
    this.mfiltros.pk = csolicitud;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.validaroperacion = false;
    this.validardebitopago = false;
    this.validarcancelacredito = false;
    if (!this.estaVacio(resp.ACUMULACION) && resp.ACUMULACION.debitoautomatico) {
      this.validardebitopago = true;
      this.validaroperacion = true;
    }
    if (!this.estaVacio(resp.ACUMULACION) && resp.ACUMULACION.cancelacionencuenta) {
      this.validarcancelacredito = true;
      this.validaroperacion = true;
    }
    super.postQueryEntityBean(resp);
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

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();
    const cMotinv = super.crearConsulta('TvisMotivoInversion', 'Y', 't.nombre', {}, {});
    cMotinv.cantidad = 100;
    this.addConsultaCatalogos('MOTIVOINV', cMotinv, this.lmotivoinversion, super.llenaListaCatalogo, 'pk');
    this.ejecutarConsultaCatalogos();
  }

  public validaOperacion() {
    this.validaroperacion = false;
    if (this.registro.cancelacionencuenta || this.registro.debitoautomatico) {
      this.validaroperacion = true;
    }
  }


}
