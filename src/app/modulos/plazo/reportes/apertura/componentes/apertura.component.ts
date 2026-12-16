import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';

@Component({
  selector: 'app-apertura',
  templateUrl: 'apertura.html',
  standalone: true,
  imports: [SharedModule, JasperModule, LovUsuariosComponent]
})
export class AperturaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovUsuariosComponent, { static: false })
  private lovUsuarios: LovUsuariosComponent;

  @ViewChild('apertura', { static: false })
  public jasper: JasperComponent;

  @ViewChild('ejecutivo', { static: false })
  public jasperejecutivo: JasperComponent;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];

  public csucursalseleccionados = null;

  // public cagenciaseleccionados = null;

  public todossucursales = false;

  // public todosagencias = false;

  public todosusuarios = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'APERTURA', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    if (this.tran === 651 || this.tran === 654) {
      this.mfiltros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
    }
    if (this.tran === 650 || this.tran === 653) {
      this.mcampos.npersona = this.appService.dtoServicios.mradicacion.np;
      this.mfiltros.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
      this.mfiltros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
    }
  }

  ngAfterViewInit(): void {
    this.consultarCatalogos();
  }

  crearNuevo() {
  }

  actualizar() {
  }

  eliminar() {
  }

  cancelar() {
  }

  // Inicia CONSULTA *********************
  consultar() {
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    if (resp.cod === 'OK') {

    }

  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
  }

  public postCommit(resp: any) {
  }

  mostrarLovUsuarios(): void {
    if (this.tran === 651 || this.tran === 654) {
      this.lovUsuarios.mfiltrosigual.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
      this.lovUsuarios.mdesabilitaFiltros['csucursal'] = true;
    }
    this.lovUsuarios.showDialog();
    if (!this.todossucursales) {
      this.lovUsuarios.consultar();
    }
  }

  fijarLovUsuariosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.cusuario = reg.registro.mdatos.cusuario;
      this.mcampos.npersona = reg.registro.mdatos.npersona;
      this.mfiltros.csucursal = reg.registro.mdatos.csucursal;
    }
  }

  descargarReporte(): void {
    this.jasper.nombreReporteJasper = '6/operaciones_aperturadas.jasper';
    this.jasper.nombreArchivo = 'TABLA_PROCESADOS_' + this.appService.dtoServicios.mradicacion.np;

    // Agregar parametros
    this.jasper.parametros.cusuarioapertura = (this.estaVacio(this.mfiltros.cusuario)) ? null : this.mfiltros.cusuario;
    this.jasper.parametros['csucursalope'] = (this.estaVacio(this.mfiltros.csucursal)) ? null : this.mfiltros.csucursal;

    if (this.estaVacio(this.mcampos.fdesde)) {
      return this.mostrarMensajeError("SELECCIONE LA FECHA DE INICIO");
    }
    if (this.estaVacio(this.mcampos.fhasta)) {
      return this.mostrarMensajeError("SELECCIONE LA FECHA DE FIN");
    }
    this.jasper.parametros.finicio = this.fechaToInteger(this.mcampos.fdesde);
    this.jasper.parametros.ffin = this.fechaToInteger(this.mcampos.fhasta);

    this.jasper.parametros.sfinicio = this.fechaToString(this.mcampos.fdesde) + "T00:00:00";
    this.jasper.parametros.sffin = this.fechaToString(this.mcampos.fhasta) + "T23:59:59";

    if (this.todosusuarios) {
      this.jasper.parametros.cusuarioapertura = null;
    }
    if (this.todossucursales) {
      this.jasper.parametros['csucursalope'] = null;
    }
    this.jasper.parametros.cusuarioapertura = this.jasper.parametros.cusuarioapertura;
    this.jasper.parametros['csucursalope'] = this.jasper.parametros.csucursalope;

    this.jasper.generaReporteCore();
  }

  descargarReporteEjecutivo(): void {
    this.jasperejecutivo.nombreReporteJasper = '6/operaciones_procesadas_ejecutivo.jasper';
    this.jasperejecutivo.nombreArchivo = 'TABLA_PROCESADOS_EJECUTIVO' + this.appService.dtoServicios.mradicacion.np;

    // Agregar parametros
    this.jasperejecutivo.parametros.cusuarioapertura = (this.estaVacio(this.mfiltros.cusuario)) ? null : this.mfiltros.cusuario;
    this.jasperejecutivo.parametros['csucursalope'] = (this.estaVacio(this.mfiltros.csucursal)) ? null : this.mfiltros.csucursal;

    if (this.estaVacio(this.mcampos.fdesde)) {
      return this.mostrarMensajeError("SELECCIONE LA FECHA DE INICIO");
    }
    if (this.estaVacio(this.mcampos.fhasta)) {
      return this.mostrarMensajeError("SELECCIONE LA FECHA DE FIN");
    }
    this.jasperejecutivo.parametros.finicio = this.fechaToInteger(this.mcampos.fdesde);
    this.jasperejecutivo.parametros.ffin = this.fechaToInteger(this.mcampos.fhasta);

    if (this.todosusuarios) {
      this.jasperejecutivo.parametros.cusuarioapertura = null;
    }
    if (this.todossucursales) {
      this.jasperejecutivo.parametros['csucursalope'] = null;
    }
    this.jasperejecutivo.parametros.cusuarioapertura = this.jasperejecutivo.parametros.cusuarioapertura;
    this.jasperejecutivo.parametros['csucursalope'] = this.jasperejecutivo.parametros.csucursalope;

    this.jasperejecutivo.generaReporteCore();
  }

  public cambiarSucursal(csucursal: any) {
    if (this.estaVacio(csucursal)) {
      this.mfiltros.csucursal = '';
      return;
    }
    this.lovUsuarios.mfiltrosigual.csucursal = csucursal;
    this.lovUsuarios.mdesabilitaFiltros['csucursal'] = true;
    this.mfiltros.cusuario = null;
    this.mcampos.npersona = null;
  }

  public todosSucursal() {
    if (this.todossucursales) {
      this.mfiltros.csucursal = null;
      this.mfiltros.cusuario = null;
      this.mcampos.npersona = null;
      this.lovUsuarios.mfiltrosigual.csucursal = null;
      this.lovUsuarios.mdesabilitaFiltros['csucursal'] = false;
    }
  }

  public todosUsuarios() {
    if (this.todosusuarios) {
      this.mfiltros.cusuario = null;
      this.mcampos.npersona = null;
      if (this.todossucursales) {
        this.mfiltros.csucursal = null;
        this.lovUsuarios.mfiltrosigual.csucursal = null;
        this.lovUsuarios.mdesabilitaFiltros['csucursal'] = false;
      }
    }
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const mfiltrosSucursal: any = { 'pk_ccompania': this.appService.dtoServicios.mradicacion.ccompania };
    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', mfiltrosSucursal, null);
    consultaSucursal.cantidad = 100;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, this.llenaListaCatalogo, 'pk.csucursal', null, true);

    // const mfiltrosAgencia: any = { 'pk_ccompania': this.appService.dtoServicios.mradicacion.ccompania };
    // const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', mfiltrosAgencia, null);
    // consultaAgencia.cantidad = 100;
    // this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagencias, this.llenaAgencias, null, this.componentehijo);

    this.ejecutarConsultaCatalogos();
  }

}
