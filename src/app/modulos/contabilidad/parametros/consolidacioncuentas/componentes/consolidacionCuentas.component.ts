import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovCuentasContablesComponent } from '../../../lov/cuentascontables/componentes/lov.cuentasContables.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-consolidacion-cuentas',
  templateUrl: 'consolidacionCuentas.html',
  standalone: true,
  imports: [SharedModule, LovCuentasContablesComponent],
})
export class ConsolidacionCuentasComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('ctaConsolidacion', { static: false })
  private lovCtsContConsolidacion: LovCuentasContablesComponent;

  @ViewChild('ctaOrigen', { static: false })
  private lovCtsContOrigen: LovCuentasContablesComponent;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];

  public lagencias: SelectItem[] = [{ label: '...', value: null }];

  public lagenciastotal: SelectItem[] = [{ label: '...', value: null }];


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TconConsolidacion', 'TCONCONSOLIDACION', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.debitocuentaorigen = false;
    this.registro.intersucactivocuentaorigen = false;
    this.registro.procesarenlote = false;
    this.registro.procesarenfinmes = false;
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
    this.fijarListaAgencias(registro.csucursalconsolidacion)
  }
  public ejecutarCons(event) {
    this.consultar();
  }
  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.csucursal = t.csucursalconsolidacion');
    consulta.addSubquery('TconCatalogo', 'nombre', 'ncuentaorigen', 'i.pk.ccuenta = t.ccuentaorigen');
    consulta.addSubquery('TconCatalogo', 'nombre', 'ncuentaconsolidacion', 'i.pk.ccuenta = t.ccuentaconsolidacion');
    consulta.cantidad = 50;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
    //  this.mfiltros.activo = 0;
  }

  validaFiltrosConsulta(): boolean {
    return true;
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

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaSucursal = super.crearConsulta("TgenSucursal", "Y", "t.nombre", {}, {});
    consultaSucursal.cantidad = 1000;
    this.addConsultaCatalogos("SUCURSAL", consultaSucursal, this.lsucursales, super.llenaListaCatalogo, "pk.csucursal");

    const consultaAgencia = super.crearConsulta("TgenAgencia", "Y", "t.nombre", {}, {});
    consultaAgencia.cantidad = 1000;
    this.addConsultaCatalogos("AGENCIA", consultaAgencia, this.lagenciastotal, super.llenaListaCatalogo);

    this.ejecutarConsultaCatalogos();
  }

  public cambiarSucursal(csucursal: any) {
    if (this.estaVacio(csucursal)) {
      this.registro.csucursalconsolidacion = null;
      return;
    }
    this.fijarListaAgencias(Number(csucursal));
  }

  fijarListaAgencias(csucursal: any) {
    this.lagencias = [];
    this.lagencias.push({ label: '...', value: null });
    for (const i in this.lagenciastotal) {
      if (this.lagenciastotal.hasOwnProperty(i)) {
        const reg: any = this.lagenciastotal[i];
        if (reg !== undefined && reg.value !== '' && reg.value !== null && reg.value.csucursal === Number(csucursal)) {
          this.lagencias.push({ label: reg.label, value: reg.value.cagencia });
        }
      }
    }
    this.registro.cagenciaconsolidacion = this.lagencias[1].value;
  }

  /**Muestra lov de cuentas contables */
  mostrarLovCtaConsolidacion(): void {
    this.lovCtsContConsolidacion.mfiltros.movimiento = true;
    this.lovCtsContConsolidacion.consultar();
    this.lovCtsContConsolidacion.showDialog();
  }

  /**Retorno de lov de cuentas contables. */
  fijarLovCtaConsolidacion(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.ccuentaconsolidacion = reg.registro.pk.ccuenta;
      this.registro.mdatos.ncuentaconsolidacion = reg.registro.nombre;
    }
  }

  /**Muestra lov de cuentas contables */
  mostrarLovCtaOrigen(): void {
    this.lovCtsContOrigen.mfiltros.movimiento = true;
    this.lovCtsContOrigen.consultar();
    this.lovCtsContOrigen.showDialog();
  }

  /**Retorno de lov de cuentas contables. */
  fijarLovCtaOrigen(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.ccuentaorigen = reg.registro.pk.ccuenta;
      this.registro.mdatos.ncuentaorigen = reg.registro.nombre;
    }
  }

}
