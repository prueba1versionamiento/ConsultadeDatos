import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovSaldoComponent } from '@cima/modulos/monetario/lov/saldo/componentes/lov.saldo.component';
import { LovImpuestoComponent } from '@cima/modulos/generales/lov/impuesto/componentes/lov.impuesto.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-cobranza-extrajudicial',
  templateUrl: 'cobranzaExtrajudicial.html',
  standalone: true,
  imports: [SharedModule, LovSaldoComponent, LovImpuestoComponent],
})
export class CobranzaExtrajudicialComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovSaldoComponent, { static: false })
  private lovsaldo: LovSaldoComponent;
  @ViewChild(LovImpuestoComponent, { static: false })
  private lovIva: LovImpuestoComponent;


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcarCobranzaExtrajudicial', 'COBRANZAEXTRAJUDICIAL', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  public crearDtoConsulta() {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.valorcuotadesde, t.pk', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TmonSaldo', 'nombre', 'nsaldo', 'i.pk = t.pk');
    consulta.addSubquery('TgenImpuesto', 'nombre', 'niva', 'i.pk=t.cimpuestoiva');
    consulta.cantidad = 150;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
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

    // para adicionar otros entity bean super.addMantenimientoPorAlias('alias',mantenimiento);  pude ser de otros componentes
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }
  /**Muestra lov de saldo */
  mostrarlovsaldo(): void {
    this.lovsaldo.mfiltros.cmodulo = 7;
    this.lovsaldo.mfiltros.ctiposaldo = 'SFM';
    this.lovsaldo.cantidad = 50;
    this.lovsaldo.consultar();
    this.lovsaldo.showDialog();
  }


  /**Retorno de lov de saldo. */
  fijarLovSaldoSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.mdatos.nsaldo = reg.registro.nombre;
      this.registro.pk = reg.registro.pk;
    }
  }

  mostrarLovIva(): void {
    this.lovIva.consultar();
    this.lovIva.showDialog();
  }

  fijarLovIva(reg: any): void {
    this.registro.cimpuestoiva = reg.registro.pk;
    this.registro.mdatos.niva = reg.registro.nombre;
  }

}
