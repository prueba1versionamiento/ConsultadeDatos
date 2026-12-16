import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovComprobantesComponent } from '../../../lov/comprobante/componentes/lov.comprobantes.component';
import { ComprobanteComponent } from '../tabs/comprobante/_comprobante.component';
import { SelectItem } from 'primeng/api';
import { ConfirmationService } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-anula-comprobante',
  templateUrl: 'anulacionComprobante.html',
  standalone: true,
  imports: [SharedModule, LovComprobantesComponent, ComprobanteComponent],
})
export class AnulacionComprobanteComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(ComprobanteComponent, { static: true })
  comprobanteComponent: ComprobanteComponent;

  @ViewChild(LovComprobantesComponent, { static: false })
  private lovcomprobantes: LovComprobantesComponent;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];

  public lagenciastotal: any = [];

  public lagencias: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
    super(router, appService, 'TconComprobanteDetalle', 'DETALLECOMPROBANTES', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    //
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
    if (this.estaVacio(this.mfiltros.pk_ccomprobante)) {
      this.mostrarMensajeError('COMPROBANTE REQUERIDO');
      return;
    }
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta() {
    this.fijarFiltrosConsulta();

    const conComprobante = this.comprobanteComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.comprobanteComponent.alias, conComprobante);

    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.secuencia', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TconCatalogo', 'nombre', 'ncuenta', 'i.pk.ccuenta = t.ccuenta and i.pk.ccompania = t.pk.ccompania');

    consulta.cantidad = 20;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
    this.comprobanteComponent.fijarFiltrosConsulta();
  }

  validaFiltrosConsulta(): boolean {
    return true && this.comprobanteComponent.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.comprobanteComponent.postQuery(resp);
    super.postQueryEntityBean(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.confirmationService.confirm({
      message: 'Está seguro que desea anular el comprobante?',
      header: 'Confirmación',
      acceptLabel: 'Sí',
      rejectLabel: 'No',
      acceptIcon: 'pi pi-check',
      rejectIcon: 'pi pi-times',
      accept: () => {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.ccomprobante = this.mfiltros.pk_ccomprobante;
        this.rqMantenimiento.fcontable = this.mfiltros.pk_fcontable;
        super.grabar({ multiplecommit: false });
      }
    });
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  /**Muestra lov de concepto contables */
  mostrarlovcomprobantes(): void {
    this.lovcomprobantes.mfiltros.anulado = false;
    // this.lovcomprobantes.mfiltros.actualizosaldo = false;
    this.lovcomprobantes.mfiltros.automatico = false;
    this.lovcomprobantes.showDialog();
  }

  /**Retorno de lov de concepto contables. */
  fijarLovComprobantesSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.comprobanteComponent.mfiltros.pk_ccomprobante = reg.registro.pk.ccomprobante;
      this.comprobanteComponent.mfiltros.pk_fcontable = reg.registro.pk.fcontable;
      this.comprobanteComponent.mfiltros.pk_particion = reg.registro.pk.particion;
      this.comprobanteComponent.mfiltros.pk_ccompania = reg.registro.pk.ccompania;

      this.mfiltros.pk_ccomprobante = reg.registro.pk.ccomprobante;
      this.mfiltros.pk_fcontable = reg.registro.pk.fcontable;
      this.mfiltros.pk_particion = reg.registro.pk.particion;
      this.mfiltros.pk_ccompania = reg.registro.pk.ccompania;
      this.consultar();
    }
  }

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();

    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
    consultaSucursal.cantidad = 50;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, this.llenarSucursales, 'pk.csucursal', this.componentehijo, false);

    const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
    consultaAgencia.cantidad = 500;
    this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

    this.ejecutarConsultaCatalogos();
  }

  public llenarSucursales(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
    componente.llenaListaCatalogo(pLista, pListaResp, campopk, agregaRegistroVacio);
  }

  public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
    componente.lagenciastotal = pListaResp;
    componente.comprobanteComponent.registro.csucursal = componente.lsucursales[0].value;
    componente.fijarListaAgencias(componente.lsucursales[0].value);

    const csucursal = componente.lsucursales[0].value;

    componente.comprobanteComponent.registro.csucursal = csucursal;
    componente.comprobanteComponent.registro.cagencia = 1;  // por default la agencia es uno ya que no se muestra en la pantalla.
    componente.comprobanteComponent.registro.csucursaltransf = csucursal;
    componente.comprobanteComponent.registro.cagenciatransf = 1;  // por default la agencia es uno ya que no se muestra en la pantalla.
  }

  fijarListaAgencias(csucursal: any) {
    this.lagencias = [];
    this.lagencias.push({ label: '...', value: null });
    for (const i in this.lagenciastotal) {
      if (this.lagenciastotal.hasOwnProperty(i)) {
        const reg: any = this.lagenciastotal[i];
        if (reg !== undefined && reg.value !== null && reg.pk.csucursal === Number(csucursal)) {
          this.lagencias.push({ label: reg.nombre, value: reg.pk.cagencia });
        }
      }
    }
  }

  cambiaAgencia(cagencia: any) {
    this.comprobanteComponent.registro.cagencia = cagencia;

    this.mcampos.csucursal = this.comprobanteComponent.registro.csucursal;
    this.mcampos.nsucursal = this.obtenerEtiqueta(this.comprobanteComponent.registro.csucursal, this.lsucursales);
    this.mcampos.cagencia = this.comprobanteComponent.registro.cagencia;
    this.mcampos.nagencia = this.obtenerEtiqueta(this.comprobanteComponent.registro.cagencia, this.lagencias);
  }

}
