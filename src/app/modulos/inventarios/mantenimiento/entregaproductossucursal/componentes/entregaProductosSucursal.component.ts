import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { InvTransferenciaDetalleComponent } from '../submodulos/inv._transferenciaDetalle.component';
import { InvOperacionComponent } from '../submodulos/inv._operacion.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-entrega-productos-sucursal',
  templateUrl: 'entregaProductosSucursal.html',
  standalone: true,
  imports: [SharedModule, InvTransferenciaDetalleComponent, InvOperacionComponent]
})
export class EntregaProductosSucursalComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(InvTransferenciaDetalleComponent, { static: true })
  transferenciaDetalleComponent: InvTransferenciaDetalleComponent;

  @ViewChild(InvOperacionComponent, { static: true })
  invOperacionComponent: InvOperacionComponent;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];
  public lagencias: SelectItem[] = [{ label: '...', value: null }];
  public lagenciastotal: SelectItem[] = [{ label: '...', value: null }];
  public lbodegaorigen: SelectItem[] = [{ label: '...', value: null }];
  public lbodegadestino: SelectItem[] = [{ label: '...', value: null }];
  public lbodegatotal: any[] = [];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'ENTREGATARJETAS', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
  }

  crearNuevo() {
    super.crearNuevo();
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
    // La consulta se realiza en el componente hijo
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    if (this.estaVacio(this.mcampos.csucursaldestino) || this.estaVacio(this.mcampos.cagenciadestino) || this.estaVacio(this.mcampos.cbodegadestino)) {
      return this.mostrarMensajeError('SELECCIONE SUCURSAL, AGENCIA Y BODEGA A LA CUAL ENVIAR.');
    }
    this.lmantenimiento = []; // Encerar Mantenimiento

    this.rqMantenimiento.cbodegaorigen = this.mcampos.cbodega;
    this.rqMantenimiento.cbodegadestino = this.mcampos.cbodegadestino;
    this.rqMantenimiento.csucursaldestino = this.mcampos.csucursaldestino;
    this.rqMantenimiento.cagenciadestino = this.mcampos.cagenciadestino;

    super.addMantenimientoPorAlias(this.invOperacionComponent.alias, this.invOperacionComponent.getMantenimiento(1));
    super.addMantenimientoPorAlias(this.transferenciaDetalleComponent.alias, this.transferenciaDetalleComponent.getMantenimiento(2));
    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    super.grabar({ multiplecommit: false });
  }

  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  public postCommit(resp: any) {
    this.invOperacionComponent.postCommit(resp, this.getDtoMantenimiento(this.invOperacionComponent.alias));
    this.transferenciaDetalleComponent.postCommit(resp, this.getDtoMantenimiento(this.transferenciaDetalleComponent.alias));
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
    consultaSucursal.cantidad = 50;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, null, null);

    const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
    consultaAgencia.cantidad = 50;
    this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, super.llenaListaCatalogo);

    const consultaBodega = super.crearConsulta('TinvBodega', 'Y', 't.nombre', {}, {});
    consultaBodega.cantidad = 100;
    this.addConsultaCatalogos('BODEGA', consultaBodega, null, super.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp) {
    if (!this.estaVacio(resp.BODEGA)) {
      this.lbodegatotal = resp.BODEGA;
      this.mcampos.nsucursal = this.appService.dtoServicios.mradicacion.nsucursal;
      this.llenarListaBodegasOrigen();
    }

    if (!this.estaVacio(resp.SUCURSAL)) {
      this.lsucursales = [
        { label: '...', value: null },
        ...resp.SUCURSAL.filter(item => item.pk.csucursal != this.appService.dtoServicios.mradicacion.csucursal)
          .map(item => ({
            label: item.nombre,
            value: item.pk.csucursal
          }))
      ];
    }
  }

  llenarListaBodegasOrigen() {
    this.lbodegaorigen = this.lbodegatotal.filter(o => { return o.csucursal == this.appService.dtoServicios.mradicacion.csucursal && o.cagencia == this.appService.dtoServicios.mradicacion.cagencia })
      .map(o => { return { label: o.nombre, value: o.pk } });
    this.lbodegaorigen.unshift({ label: '...', value: null });
  }

  setBodegaOrigen(event: any) {
    this.invOperacionComponent.mfiltrosigual.pk_cbodega = event.value;
  }

  crearDetalle(reg: any) {
    this.transferenciaDetalleComponent.crearDetalle(reg);
  }

  limpiarRegistros() {
    this.transferenciaDetalleComponent.lregistros = [];
  }

  public cambiarSucursal(event: any) {
    this.fijarListaAgencias(Number(event.value));
    const [nsucursal] = this.lsucursales.filter(o => { return o.value == Number(event.value) });
    this.invOperacionComponent.mcampos.nsucursal = (nsucursal == undefined) ? "" : nsucursal.label;
    if (!this.estaVacio(this.mcampos.cagenciadestino)) {
      this.fijarListaBovedas(this.mcampos.csucursaldestino, this.mcampos.cagenciadestino);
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
    this.mcampos.cagenciadestino = this.lagencias[1].value;
  }

  public cambiarAgencia(event: any) {
    this.fijarListaBovedas(this.mcampos.csucursaldestino, Number(event.value));
  }

  fijarListaBovedas(csucursal: any, cagencia: any) {
    if (!this.estaVacio(this.lbodegatotal)) {
      this.lbodegadestino = this.lbodegatotal.filter(o => { return o.csucursal == csucursal && o.cagencia == cagencia })
        .map(o => { return { label: o.nombre, value: o.pk } });
      this.lbodegadestino.unshift({ label: '...', value: null });
    }
  }

  public cambiarNombreBodega(event: any) {
    const [nbodega] = this.lbodegadestino.filter(o => { return o.value == event.value });
    this.transferenciaDetalleComponent.mcampos.nbodegadestino = (nbodega == undefined) ? "" : nbodega.label;
    this.transferenciaDetalleComponent.mcampos.cbodegadestino = event.value;
    this.invOperacionComponent.mcampos.cbodegadestino = event.value;
  }

}
