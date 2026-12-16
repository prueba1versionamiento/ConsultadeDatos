import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService } from 'primeng/api';
import { SharedModule } from '../../../../../util/shared/shared.module';

@Component({
  selector: 'app-tic-acciones',
  template: ``,
  standalone: true,
  imports: [SharedModule]
})
export class TicAccionesComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public lnivelOrig: any[] = [];
  public lconceptoOrg: any[] = [];

  constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
    super(router, appService, 'TticTicketAccion', 'TTICTICKETACCION', false, false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
  }

  actualizar() {
    if (this.registro.cnivel == null) {
      this.registro.cnivel = this.registro.mdatos.cnivelactual;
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
    let cnivel = this.estaVacio(registro.cnivel) ? registro.mdatos.cnivelactual : registro.cnivel;
    if (this.estaVacio(cnivel)) {
      const [regis] = this.lregistrosOriginales.filter(o => { return o.pk == registro.pk });
      cnivel = (this.estaVacio(regis)) ? 0 : regis.cnivel;
    }
    const [reg] = this.lnivelOrig.filter(o => { return o.pk == cnivel });

    super.selectRegistro(registro);
    this.registro.mdatos.nnivel = reg.nombre;
    this.registro.mdatos.cnivelactual = reg.pk;
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.ticketid', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TticNivel', 'nombre', 'nombrenivel', 'i.pk=t.cnivel');
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nusuarioasignado', 'i.pk.ccompania=' + this.appService.dtoServicios.mradicacion.ccompania + ' and i.pk.cpersona=(select ud.cpersona from TsegUsuarioDetalle ud where t.cusuario=ud.pk.cusuario and ud.pk.ccompania=i.pk.ccompania)');
    consulta.setCantidad(100);
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    if (resp.cod == 'OK') {
    }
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

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

}
