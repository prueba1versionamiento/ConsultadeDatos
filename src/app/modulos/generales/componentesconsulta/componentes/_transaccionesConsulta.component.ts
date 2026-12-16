import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovCodigosConsultaComponent } from '../../lov/codigosconsulta/componentes/lov.codigosConsulta.component';
import { LovTransaccionesComponent } from '../../lov/transacciones/componentes/lov.transacciones.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-tran-consulta',
  templateUrl: '_transaccionesConsulta.html',
  standalone: true,
  imports: [SharedModule, LovCodigosConsultaComponent, LovTransaccionesComponent]
})
export class TransaccionesConsultaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('lovcodconsultatransacciones', { static: false })
  private lovCodConsulta: LovCodigosConsultaComponent;

  @ViewChild(LovTransaccionesComponent, { static: false })
  private lovtransacciones: LovTransaccionesComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TgenCompConsulta', 'TRANSXCOMP', false);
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cmodulo, t.pk.ctransaccion', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenCompCodigo', 'nombre', 'ncodigoconsulta', 'i.pk.cconsulta = t.pk.cconsulta and i.pk.ccanal = t.pk.ccanal');
    consulta.addSubquery('TgenTransaccion', 'nombre', 'ntransaccion', 'i.pk.cmodulo = t.pk.cmodulo and i.pk.ctransaccion = t.pk.ctransaccion');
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

  /**Muestra lov de transacciones */
  mostrarLovTransacciones(): void {
    this.lovtransacciones.showDialog();
  }

  /**Retorno de lov de transacciones. */
  fijarLovTransaccionesSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.mdatos.nmodulo = reg.registro.mdatos.nmodulo;
      this.registro.mdatos.ntransaccion = reg.registro.nombre;
      this.registro.pk.cmodulo = reg.registro.pk.cmodulo;
      this.registro.pk.ctransaccion = reg.registro.pk.ctransaccion;
    }
  }

}
