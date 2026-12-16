import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-ingreso-seguro-boveda',
  templateUrl: 'ingresoSeguroBoveda.html',
  standalone: true,
  imports: [SharedModule]
})
export class IngresoSeguroBovedaComponent extends BaseComponent implements OnInit, AfterViewInit {

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];
  public lagencias: SelectItem[] = [{ label: '...', value: null }];
  public lagenciastotal: SelectItem[] = [{ label: '...', value: null }];
  public lmoneda: SelectItem[] = [{ label: '...', value: null }];
  public lventanilla: SelectItem[] = [{ label: '...', value: null }];
  public lventanillatotal: SelectItem[] = [{ label: '...', value: null }];

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  constructor(router: Router, appService: AppService) {// ya estan definidos los alias
    super(router, appService, 'TcajSeguroBoveda', 'SEGUROBOVEDA', false, true); // true cuendo es pk compuesto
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
      this.registro.pk.cboveda = 'BOV-' + this.registro.csucursal + '-' + this.registro.cagencia + '-' + this.registro.pk.cmoneda + '-' + this.registro.pk.cventanillaextension;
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
    this.registroNuevo.esnuevo = false;
    this.fijarListaAgencias(this.registro.csucursal);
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
    consulta.addSubquery('TgenVentanillaExtension', 'nombre', 'nombreVentanilla', 'i.pk.cagencia = t.cagencia and i.pk.csucursal = t.csucursal and i.pk.ccompania = t.ccompania and i.pk.cventanillaextension = t.pk.cventanillaextension');
    consulta.cantidad = 1000;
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
    this.registro.cagencia = this.lagencias[1].value;
    this.registro.mdatos.nombreAgencia = this.lagencias[1].label;
    this.filtrarVentanilla(csucursal, this.lagencias[1].value);
  }

  filtrarVentanilla(csucursal: any, cagencia: any) {
    this.lventanilla = [];
    this.lventanilla.push({ label: '...', value: null });
    for (const i in this.lventanillatotal) {
      if (this.lventanillatotal.hasOwnProperty(i)) {
        const reg: any = this.lventanillatotal[i];
        if (reg !== undefined && reg.value !== '' && reg.value !== null && reg.value.csucursal === Number(csucursal) && reg.value.cagencia === Number(cagencia)) {
          this.lventanilla.push({ label: reg.label, value: reg.value.cventanillaextension });
        }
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

  public cambiarVentanilla(event: any) {
    for (const i in this.lventanilla) {
      if (this.lventanilla[i].value === Number(event.value)) {
        this.registro.pk.cventanillaextension = this.lventanilla[i].value;
        this.registro.mdatos.nombreVentanilla = this.lventanilla[i].label;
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
    consultaSucursal.cantidad = 1000;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

    const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
    consultaAgencia.cantidad = 1000;
    this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, super.llenaListaCatalogo);

    const consultaMoneda = super.crearConsulta('TgenMoneda', 'Y', 't.nombre', {}, {});
    this.addConsultaCatalogos('MONEDAS', consultaMoneda, this.lmoneda, this.llenarMonedas, 'pk', this.componentehijo, false);

    const consultaVentanilla = super.crearConsulta("TgenVentanillaExtension", "Y", "t.nombre", {}, {});
    consultaVentanilla.cantidad = 1000;
    this.addConsultaCatalogos("VENTANILLA", consultaVentanilla, this.lventanillatotal, super.llenaListaCatalogo);

    this.ejecutarConsultaCatalogos();
  }

}
