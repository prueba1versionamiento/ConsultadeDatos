import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-monedas-boveda',
  templateUrl: 'monedasBoveda.html',
  standalone: true,
  imports: [SharedModule]
})
export class MonedasBovedaComponent extends BaseComponent implements OnInit, AfterViewInit {

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];
  public lagencias: SelectItem[] = [{ label: '...', value: null }];
  public lagenciastotal: SelectItem[] = [{ label: '...', value: null }];
  public lmoneda: SelectItem[] = [{ label: '...', value: null }];


  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  constructor(router: Router, appService: AppService) {// ya estan definidos los alias
    super(router, appService, 'TcajBoveda', 'BOVEDA', false, true); // true cuendo es pk compuesto
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {// primero crea un registro
    super.crearNuevo();
    this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania; // esta ligado al usuario
    this.registro.pk.cmoneda = this.mfiltros.pk_cmoneda;
  }

  actualizar() { // Cuando doy confirma se ejecuta
    if (this.registro.pk.cboveda == null) {
      this.registro.pk.cboveda = 'BOV-' + this.registro.csucursal + '-' + this.registro.cagencia + '-' + this.registro.pk.cmoneda;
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
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cmoneda', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenMoneda', 'nombre', 'nombreMoneda', 'i.pk = t.pk.cmoneda');
    consulta.addSubquery('TgenSucursal', 'nombre', 'nombreSucursal', 'i.pk.csucursal = t.csucursal and i.pk.ccompania = t.ccompania');
    consulta.addSubquery('TgenAgencia', 'nombre', 'nombreAgencia', 'i.pk.cagencia = t.cagencia and i.pk.csucursal = t.csucursal and i.pk.ccompania = t.ccompania');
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

  public cambiarSucursal(event: any) {
    this.fijarListaAgencias(Number(event.value));
    for (const i in this.lsucursales) {
      if (this.lsucursales[i].value === Number(event.value)) {
        this.registro.mdatos.nombreSucursal = this.lsucursales[i].label;
      }
    }
  }

  public cambiarAgencia(event: any) {
    for (const i in this.lagencias) {
      if (this.lagencias[i].value === Number(event.value)) {
        this.registro.mdatos.nombreAgencia = this.lagencias[i].label;
      }
    }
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
  }

  public llenarMonedas(pLista: any, pListaResp, campopk, agregaRegistroVacio = false, componentehijo = null): any {
    super.llenaListaCatalogo(pLista, pListaResp, campopk, false, componentehijo);
    componentehijo.mfiltros.pk_cmoneda = pLista[0].value;
    componentehijo.consultar();
  }

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();
    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');
    const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
    this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, super.llenaListaCatalogo);
    const consultaMoneda = super.crearConsulta('TgenMoneda', 'Y', 't.nombre', {}, {});
    this.addConsultaCatalogos('MONEDAS', consultaMoneda, this.lmoneda, this.llenarMonedas, 'pk', this.componentehijo, false);
    this.ejecutarConsultaCatalogos();
  }

}
