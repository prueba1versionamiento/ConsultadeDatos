import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovCodigosConsultaComponent } from '../../lov/codigosconsulta/componentes/lov.codigosConsulta.component';
import { LovComponentesNegocioComponent } from '../../lov/componentesnegocio/componentes/lov.componentesNegocio.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-cod-consulta',
  templateUrl: '_codigosConsulta.html',
  standalone: true,
  imports: [SharedModule, LovCodigosConsultaComponent, LovComponentesNegocioComponent]
})
export class CodigosConsultaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('lovcodconsultacodigos', { static: false })
  private lovCodConsulta: LovCodigosConsultaComponent;

  @ViewChild(LovComponentesNegocioComponent, { static: false })
  private lovCompNegocio: LovComponentesNegocioComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TgenCompCodigoConsulta', 'COMPCONSULTA', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.optlock = 0;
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.orden', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenCompCodigo', 'nombre', 'ncodigoconsulta', 'i.pk.cconsulta = t.pk.cconsulta and i.pk.ccanal = t.pk.ccanal');
    consulta.addSubquery('TgenComponente', 'nombre', 'ncomponente', 'i.pk = t.ccomponente');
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

  /**Muestra lov de codigos consulta */
  mostrarLovCodigosConsulta(): void {
    this.lovCodConsulta.mfiltros.pk_ccanal = this.mfiltros.pk_ccanal;
    this.lovCodConsulta.mdesabilitaFiltros['pk_ccanal'] = true;

    this.lovCodConsulta.consultar();
    this.lovCodConsulta.showDialog();
  }

  /**Retorno de lov de codigos consulta */
  fijarLovCodigosConsultaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.pk.cconsulta = reg.registro.pk.cconsulta;
      this.registro.mdatos.ncodigoconsulta = reg.registro.nombre;
    }
  }

  /**Muestra lov de componentes de negocio */
  mostrarLovCompNegocio(): void {
    this.lovCompNegocio.showDialog();
  }

  /**Retorno de lov de componentes de negocio */
  fijarLovCompNegocioSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.ccomponente = reg.registro.pk;
      this.registro.mdatos.ncomponente = reg.registro.nombre;
    }
  }

}
