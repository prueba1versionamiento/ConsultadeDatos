import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovSaldoComponent } from '../../../monetario/lov/saldo/componentes/lov.saldo.component';
import { LovImpuestoComponent } from '@cima/modulos/generales/lov/impuesto/componentes/lov.impuesto.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-cargos',
  templateUrl: 'cargos.html',
  standalone: true,
  imports: [LovSaldoComponent, SharedModule, LovImpuestoComponent]
})
export class CargosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;
  @ViewChild(LovSaldoComponent, { static: false })
  private lovsaldo: LovSaldoComponent;
  @ViewChild('iva', { static: false })
  private lovIva: LovImpuestoComponent;

  public lmonedas: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TmonCargos', 'CARGOS', false, true);
    this.componentehijo = this;
    this.consultarCatalogos();
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultar();  // para ejecutar consultas automaticas.
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.pk.cmoneda = this.mfiltros.pk_cmoneda;
    this.registro.cmonedacargo = this.mfiltros.pk_cmoneda;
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.csaldo', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TmonSaldo', 'nombre', 'nsaldo', 'i.pk = t.pk.csaldo');
    consulta.addSubquery('TgenImpuesto', 'nombre', 'niva', 'i.pk=t.cimpuestoiva');
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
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

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();

    const consultaMoneda = super.crearConsulta('TgenMoneda', 'Y', 't.nombre', {}, {});
    consultaMoneda.cantidad = 50;
    this.addConsultaCatalogos('MONEDA', consultaMoneda, this.lmonedas, this.llenarMonedas, 'pk', this.componentehijo, false);

    this.ejecutarConsultaCatalogos();
  }

  public llenarMonedas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
    componente.llenaListaCatalogo(pLista, pListaResp, campopk, agregaRegistroVacio);
    componente.mfiltros.pk_cmoneda = componente.lmonedas[0].value;
  }

  /**Muestra lov de saldo */
  mostrarLovSaldo(): void {
    this.lovsaldo.showDialog();
  }

  /**Retorno de lov de saldo. */
  fijarLovSaldoSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.mdatos.nsaldo = reg.registro.nombre;
      this.registro.pk.csaldo = reg.registro.pk;
    }
  }

  mostrarLovIva(): void {
    if (!this.lovIva.consulto) {
      this.lovIva.consultar();
    }
    this.lovIva.showDialog();
  }

  fijarLovIva(reg: any): void {
    this.registro.cimpuestoiva = reg.registro.pk;
    this.registro.mdatos.niva = reg.registro.nombre;
  }
}
