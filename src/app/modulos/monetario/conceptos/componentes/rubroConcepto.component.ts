import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovRubroTransaccionComponent } from '../../lov/rubrotransaccion/componentes/lov.rubroTransaccion.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-rubroconcepto',
  templateUrl: 'rubroConcepto.html',
  standalone: true,
  imports: [SharedModule, LovRubroTransaccionComponent]
})
export class RubroConceptoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovRubroTransaccionComponent, { static: false })
  private lovRubroTransaccion: LovRubroTransaccionComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TmonRubroMapeoConcepto', 'RUBROCONCEPTO', false);
    this.componentehijo = this;

  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    if (this.estaVacio(this.mfiltros.pk_cconcepto)) {
      this.mostrarMensajeError('CONCEPTO REQUERIDO');
      return;
    }
    super.crearNuevo();
    this.registro.pk.cconcepto = this.mfiltros.pk_cconcepto;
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.crubro', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenTransaccion', 'nombre', 'ntransaccion', 'i.pk.cmodulo=t.pk.cmodulo and i.pk.ctransaccion=t.pk.ctransaccion');
    consulta.addSubquery('TmonRubro', 'csaldo', 'csaldo', 'i.pk.cmodulo=t.pk.cmodulo and i.pk.ctransaccion=t.pk.ctransaccion and i.pk.crubro=t.pk.crubro');
    consulta.addSubqueryPorSentencia('select s.nombre from TmonSaldo s where s.pk=(select i.csaldo from TmonRubro i where i.pk.cmodulo=t.pk.cmodulo and i.pk.ctransaccion=t.pk.ctransaccion and i.pk.crubro=t.pk.crubro)', 'nsaldo');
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

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  /**Muestra lov de transacciones */
  mostrarLovRubroTransaccion(): void {
    this.lovRubroTransaccion.showDialog();
  }

  /**Retorno de lov de transacciones. */
  fijarLovRubroTransaccionSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.mdatos.ntransaccion = reg.registro.mdatos.ntransaccion;
      this.registro.mdatos.csaldo = reg.registro.csaldo;
      this.registro.mdatos.nsaldo = reg.registro.mdatos.nsaldo;
      this.registro.pk.cmodulo = reg.registro.pk.cmodulo;
      this.registro.pk.ctransaccion = reg.registro.pk.ctransaccion;
      this.registro.pk.crubro = reg.registro.pk.crubro;
    }
  }
}
