import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPlantillasComprobanteComponent } from '../../../lov/plantillascomprobante/componentes/lov.plantillasComprobante.component';
import { LovCuentasContablesComponent } from '../../../lov/cuentascontables/componentes/lov.cuentasContables.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-detalle-plantillas-comprobante',
  templateUrl: 'detallePlantillasComprobante.html',
  standalone: true,
  imports: [SharedModule, LovPlantillasComprobanteComponent, LovCuentasContablesComponent],
})
export class DetallePlantillasComprobanteComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;
  @ViewChild(LovPlantillasComprobanteComponent, { static: false })
  private lovplantillasComprobante: LovPlantillasComprobanteComponent;

  @ViewChild(LovCuentasContablesComponent, { static: false })
  private lovcuentasContables: LovCuentasContablesComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TconPlantillaDetalle', 'DETALLEPLANTILLA', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    //  this.consultar();  // para ejecutar consultas automaticas.
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    if (!this.validaFiltrosRequeridos()) {
      return;
    }

    super.crearNuevo();
    this.registro.optlock = 0;
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.registro.pk.cplantilla = this.mfiltros.pk_cplantilla;
    this.registro.debito = false;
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cplantilla', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TconCatalogo', 'nombre', 'ncuenta', 'i.pk.ccuenta = t.ccuenta and i.pk.ccompania = t.pk.ccompania');
    consulta.addSubquery('TconCatalogo', 'cmoneda', 'nmoneda', 'i.pk.ccuenta = t.ccuenta and i.pk.ccompania = t.pk.ccompania');
    consulta.cantidad = 50;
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

  /**Muestra lov de plantillas contables */
  mostrarlovplantillasComprobante(): void {
    this.lovplantillasComprobante.showDialog();
  }


  /**Retorno de lov de plantillas contables. */
  fijarLovPlantillasComprobanteSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.pnombre = reg.registro.nombre;
      this.mfiltros.pk_cplantilla = reg.registro.pk.cplantilla;
      this.consultar();
    }
  }

  /**Muestra lov de cuentas contables */
  mostrarlovcuentasContables(): void {
    this.lovcuentasContables.mfiltros.movimiento = true;
    this.lovcuentasContables.showDialog();
  }


  /**Retorno de lov de cuentas contables. */
  fijarLovCuentasContablesSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.mdatos.ncuenta = reg.registro.nombre;
      this.registro.ccuenta = reg.registro.pk.ccuenta;
      // this.consultar();
    }
  }

}
