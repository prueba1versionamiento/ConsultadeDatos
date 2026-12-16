import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovCuentasContablesComponent } from '../../../lov/cuentascontables/componentes/lov.cuentasContables.component';
import { SelectItem } from 'primeng/api';
import { LovCuentaBancosComponent } from '@cima/modulos/obligaciones/lov/cuentabancos/componentes/lov.cuentabancos.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-catalogos-cuentas',
  templateUrl: 'catalogosCuentas.html',
  standalone: true,
  imports: [SharedModule, LovCuentaBancosComponent],
})
export class CatalogosCuentasComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;
  @ViewChild(LovCuentasContablesComponent, { static: false })
  private lovcuentasContables: LovCuentasContablesComponent;
  @ViewChild("lovcuentabanco", { static: false })
  private lovcuentabanco: LovCuentaBancosComponent;

  public lniveltotal = [];
  public lnivel: SelectItem[] = [{ label: '...', value: null }];
  public lclase: SelectItem[] = [{ label: '...', value: null }];
  public lmoneda: SelectItem[] = [{ label: '...', value: null }];


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TconCatalogo', 'CUECONTABLE', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
    this.mcampos.maxDateValue = this.integerToDate(Number(this.appService.dtoServicios.mradicacion.fcontable));
  }

  crearNuevo() {
    if (this.estaVacio(this.registro.padre)) {
      super.mostrarMensajeError('CUENTA PADRE REQUERIDA');
      return;
    }
    super.crearNuevo();
    this.registro.pk.ccuenta = this.mfiltros.pk_ccuenta;
    this.registro.optlock = 0;
    this.registro.movimiento = false;
    this.registro.intersucursales = false;
    this.registro.eslegal = false;
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    // this.registro.mdatos.maxDateValue = this.integerToDate(Number(this.appService.dtoServicios.mradicacion.fcontable));
    this.registro.mdatos.minDateValue = null;
    this.registro.mdatos.fvigencia = null;
  }

  actualizar() {
    this.fijarCuentaPadre();
    if (this.registro.eslegal && this.registro.pk.ccuenta.length > 6) {
      this.registro.eslegal = false;
    }
    this.registro.fvigencia = this.fechaToInteger(this.registro.mdatos.fvigencia);
    // this.registro.mdatos.maxDateValue = this.registro.esnuevo == true ? this.registro.mdatos.maxDateValue : null;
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
    let fvigencia = this.integerToDate(registro.fvigencia);
    this.registro.mdatos.fvigencia = this.clone(fvigencia);
    this.registro.mdatos.minDateValue = registro.esnuevo == true ? null : fvigencia;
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.ccuenta', this.mfiltros, this.mfiltrosesp);
    consulta.cantidad = 50;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
    //  this.mfiltros.activo = 0;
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

  /**Muestra lov de cuentas contables */
  mostrarlovcuentasContables(): void {
    this.lovcuentasContables.showDialog();
  }


  /**Retorno de lov de cuentas contables. */
  fijarLovCuentasContablesSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.nombre = reg.registro.nombre;
      this.mfiltros.padre = reg.registro.pk.ccuenta;
      this.consultar();
    }
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaNivel = super.crearConsulta('TconNivel', 'Y', 't.pk.cnivel', {}, {});
    consultaNivel.cantidad = 100;
    this.addConsultaCatalogos('NIVEL', consultaNivel, this.lnivel, this.llenarNivel, 'pk.cnivel', this.componentehijo);

    const consultaClase = super.crearConsulta('TmonClase', 'Y', 't.nombre', {}, {});
    consultaClase.cantidad = 100;
    this.addConsultaCatalogos('CLASE', consultaClase, this.lclase, super.llenaListaCatalogo, 'pk');

    const consultaMoneda = super.crearConsulta('TgenMoneda', 'Y', 't.nombre', {}, {});
    consultaMoneda.cantidad = 100;
    this.addConsultaCatalogos('MONEDA', consultaMoneda, this.lmoneda, super.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos();
  }

  public llenarNivel(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
    super.llenaListaCatalogo(pLista, pListaResp, campopk, agregaRegistroVacio, componentehijo);
    this.componentehijo.lniveltotal = pListaResp;
  }

  private fijarCuentaPadre() {
    let nivel = 1;
    for (const i in this.lniveltotal) {
      if (this.lniveltotal.hasOwnProperty(i)) {
        const item = this.lniveltotal[i];
        if (item.pk.cnivel < this.registro.cnivel) {
          nivel = item.digitos;
        }
      }
    }
    const ccuenta = '' + this.registro.pk.ccuenta;
    this.registro.padre = ccuenta.substring(0, nivel);
  }

  mostrarLovBancosCuenta(): void {
    this.lovcuentabanco.mostrarLovBancos();
    this.lovcuentabanco.lovbanco.mfiltrosesp.pk = "in ( select k.pk.cbanco from TcajBancoCuentas k )";
  }

  fijarLovBancosCuenta(reg: any): void {

    if (reg.registro !== undefined) {
      this.registro.coperacionbanco = reg.registro.pk.numerocuenta;
      this.mcampos.nbanco = reg.registro.mdatos.nbanco;
    }
  }

}
