import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovTransaccionesComponent } from '../../lov/transacciones/componentes/lov.transacciones.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-comp-consulta',
  templateUrl: 'componentesMantenimiento.html',
  standalone: true,
  imports: [SharedModule, LovTransaccionesComponent],
})
export class ComponentesMantenimientoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovTransaccionesComponent, { static: false })
  private lovtransacciones: LovTransaccionesComponent;

  public lcanales: SelectItem[] = [{ label: '...', value: null }];
  public lmodulos: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TgenCompMantenimiento', 'COMPMANT', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);

    this.mfiltros.pk_ccanal = 'OFI';
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    if (this.estaVacio(this.mfiltros.pk_ccanal) || this.estaVacio(this.mfiltros.pk_cmodulo)) {
      this.mostrarMensajeError('FILTROS REQUERIDOS');
      return;
    }
    super.crearNuevo();
    this.registro.optlock = 0;
    this.registro.pk.ccanal = this.mfiltros.pk_ccanal;
    this.registro.pk.cmodulo = this.mfiltros.pk_cmodulo;
    this.registro.pk.ctransaccion = this.mfiltros.pk_ctransaccion;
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cmodulo, t.pk.ctransaccion, t.orden', this.mfiltros, this.mfiltrosesp);
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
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

  /**Muestra lov de transacciones */
  mostrarLovTransacciones(): void {
    this.lovtransacciones.showDialog();
  }

  /**Retorno de lov de transacciones. */
  fijarLovTransaccionesSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.nmodulo = reg.registro.mdatos.nmodulo;
      this.mcampos.ntransaccion = reg.registro.nombre;
      this.mfiltros.pk_cmodulo = reg.registro.pk.cmodulo;
      this.mfiltros.pk_ctransaccion = reg.registro.pk.ctransaccion;

      this.consultar();
    }
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();
    const consCanal = super.crearConsulta('TgenCanales', 'Y', 't.nombre', {}, {});
    consCanal.cantidad = 50;
    this.addConsultaCatalogos('CANALES', consCanal, this.lcanales, super.llenaListaCatalogo);

    const consultamod = super.crearConsulta('TgenModulo', 'Y', 't.nombre', {}, {});
    consultamod.cantidad = 100;
    this.addConsultaCatalogos('MODULOS', consultamod, this.lmodulos, this.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos();
  }
}
