import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovSaldoComponent } from '../../../../monetario/lov/saldo/componentes/lov.saldo.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-calf-arreglo',
  templateUrl: 'rubrosArregloPago.html',
  standalone: true,
  imports: [SharedModule, LovSaldoComponent],
})
export class RubrosArregloPagoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('saldo', { static: false })
  private lovsaldo: LovSaldoComponent;

  @ViewChild('saldodestino', { static: false })
  private lovsaldodestino: LovSaldoComponent;

  public ltipoarreglopago: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcarRubrosArregloPago', 'RUBROSARREGLOPAGO', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    if (this.estaVacio(this.mfiltros.pk_ctipoarreglopago)) {
      this.mostrarMensajeError('TIPO DE ARREGLO DE PAGO REQUERIDO');
      return;
    }
    super.crearNuevo();
    this.registro.optlock = 0;
    this.registro.pk.ctipoarreglopago = this.mfiltros.pk_ctipoarreglopago;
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.ctipoarreglopago', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TmonSaldo', 'nombre', 'nsaldo', 'i.pk=t.pk.csaldo');
    consulta.addSubquery('TmonSaldo', 'nombre', 'nsaldodestino', 'i.pk=t.csaldodestino');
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

  /**Muestra lov de saldo */
  mostrarlovsaldo(): void {
    this.lovsaldo.showDialog();
  }

  /**Retorno de lov de saldo. */
  fijarLovSaldoSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.mdatos.nsaldo = reg.registro.nombre;
      this.registro.pk.csaldo = reg.registro.pk;

    }
  }

  /**Muestra lov de saldo */
  mostrarlovsaldodestino(): void {
    this.lovsaldodestino.showDialog();
  }

  /**Retorno de lov de saldo. */
  fijarLovSaldoDestinoSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.mdatos.nsaldodestino = reg.registro.nombre;
      this.registro.csaldodestino = reg.registro.pk;

    }
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaTipArreglo = super.crearConsulta('TcarTipoArregloPago', 'Y', 't.nombre', {}, {});
    consultaTipArreglo.cantidad = 30;
    this.addConsultaCatalogos('TIPOARREGLO', consultaTipArreglo, this.ltipoarreglopago, this.llenaTipoArreglo, 'pk', this.componentehijo, false);

    this.ejecutarConsultaCatalogos();
  }

  public llenaTipoArreglo(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
    super.llenaListaCatalogo(pLista, pListaResp, campopk, agregaRegistroVacio, componentehijo);

    componentehijo.mfiltros.pk_ctipoarreglopago = pLista[0].value;
  }

}
