import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-recepcionyatencion',
  templateUrl: 'recepcionyatencion.html',
  standalone: true,
  imports: [SharedModule, JasperModule, LovUsuariosComponent],
})
export class RecepcionAtencionComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovUsuariosComponent, { static: false })
  private lovUsuarios: LovUsuariosComponent;

  @ViewChild('reclamos', { static: false })
  public jasperreclamos: JasperComponent;

  @ViewChild('quejas', { static: false })
  public jasperquejas: JasperComponent;

  @ViewChild('sugerencias', { static: false })
  public jaspersugerencias: JasperComponent;

  @ViewChild('quejasambientales', { static: false })
  public jasperquejasambientales: JasperComponent;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];
  public lmodulos: SelectItem[] = [{ label: '...', value: null }];
  public lcanalrecepcion: SelectItem[] = [{ label: '...', value: null }];

  public csucursalseleccionados = null;

  public todossucursales = false;
  public todosusuarios = false;
  public todosmodulos = false;
  public todoscanales = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'RECEPCIONYATENCION', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    if (this.tran === 601) {
      this.mfiltros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
    }
    if (this.tran === 600) {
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
    if (this.tran === 601) {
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

  descargarReporteReclamos(): void {
    this.jasperreclamos.nombreReporteJasper = '39/rec_y_ate_reclamos.jasper';
    this.jasperreclamos.nombreArchivo = 'RECEPCION_ATENCION_RECLAMOS_' + this.appService.dtoServicios.mradicacion.fcontable;

    // Agregar parametros
    this.jasperreclamos.parametros.cusuarioticket = (this.estaVacio(this.mfiltros.cusuario)) ? null : this.mfiltros.cusuario;
    this.jasperreclamos.parametros['csucursalticket'] = (this.estaVacio(this.mfiltros.csucursal)) ? null : this.mfiltros.csucursal;
    this.jasperreclamos.parametros['ccanalrecepcion'] = this.mfiltros.ccanalrecepcion;
    this.jasperreclamos.parametros['cmodulo'] = this.mfiltros.cmodulo;

    if (this.estaVacio(this.mcampos.fdesde)) {
      return this.mostrarMensajeError("SELECCIONE LA FECHA DE INICIO");
    }
    if (this.estaVacio(this.mcampos.fhasta)) {
      return this.mostrarMensajeError("SELECCIONE LA FECHA DE FIN");
    }
    this.jasperreclamos.parametros.finicio = this.fechaToInteger(this.mcampos.fdesde);
    this.jasperreclamos.parametros.ffin = this.fechaToInteger(this.mcampos.fhasta);

    if (this.todosusuarios) {
      this.jasperreclamos.parametros.cusuarioticket = null;
    }
    if (this.todossucursales) {
      this.jasperreclamos.parametros['csucursalticket'] = null;
    }
    if (this.todosmodulos) {
      this.jasperreclamos.parametros['cmodulo'] = null;
    }
    if (this.todoscanales) {
      this.jasperreclamos.parametros['ccanalrecepcion'] = null;
    }
    this.jasperreclamos.parametros.cusuarioticket = this.jasperreclamos.parametros.cusuarioticket;
    this.jasperreclamos.parametros['csucursalticket'] = this.jasperreclamos.parametros.csucursalticket;
    this.jasperreclamos.parametros['ctipoticket'] = 'R';

    this.jasperreclamos.generaReporteCore();
  }

  descargarReporteQuejas(): void {
    this.jasperquejas.nombreReporteJasper = '39/rec_y_ate_quejas.jasper';
    this.jasperquejas.nombreArchivo = 'RECEPCION_ATENCION_QUEJAS_' + this.appService.dtoServicios.mradicacion.fcontable;

    // Agregar parametros
    this.jasperquejas.parametros.cusuarioticket = (this.estaVacio(this.mfiltros.cusuario)) ? null : this.mfiltros.cusuario;
    this.jasperquejas.parametros['csucursalticket'] = (this.estaVacio(this.mfiltros.csucursal)) ? null : this.mfiltros.csucursal;
    this.jasperquejas.parametros['ccanalrecepcion'] = this.mfiltros.ccanalrecepcion;
    this.jasperquejas.parametros['cmodulo'] = this.mfiltros.cmodulo;

    if (this.estaVacio(this.mcampos.fdesde)) {
      return this.mostrarMensajeError("SELECCIONE LA FECHA DE INICIO");
    }
    if (this.estaVacio(this.mcampos.fhasta)) {
      return this.mostrarMensajeError("SELECCIONE LA FECHA DE FIN");
    }
    this.jasperquejas.parametros.finicio = this.fechaToInteger(this.mcampos.fdesde);
    this.jasperquejas.parametros.ffin = this.fechaToInteger(this.mcampos.fhasta);

    if (this.todosusuarios) {
      this.jasperquejas.parametros.cusuarioticket = null;
    }
    if (this.todossucursales) {
      this.jasperquejas.parametros['csucursalticket'] = null;
    }
    if (this.todosmodulos) {
      this.jasperquejas.parametros['cmodulo'] = null;
    }
    if (this.todoscanales) {
      this.jasperquejas.parametros['ccanalrecepcion'] = null;
    }
    this.jasperquejas.parametros.cusuarioticket = this.jasperquejas.parametros.cusuarioticket;
    this.jasperquejas.parametros['csucursalticket'] = this.jasperquejas.parametros.csucursalticket;
    this.jasperquejas.parametros['ctipoticket'] = 'Q';

    this.jasperquejas.generaReporteCore();
  }

  descargarReporteSugerencias(): void {
    this.jaspersugerencias.nombreReporteJasper = '39/rec_y_ate_sugerencias.jasper';
    this.jaspersugerencias.nombreArchivo = 'RECEPCION_ATENCION_SUGERENCIAS_' + this.appService.dtoServicios.mradicacion.fcontable;

    // Agregar parametros
    this.jaspersugerencias.parametros.cusuarioticket = (this.estaVacio(this.mfiltros.cusuario)) ? null : this.mfiltros.cusuario;
    this.jaspersugerencias.parametros['csucursalticket'] = (this.estaVacio(this.mfiltros.csucursal)) ? null : this.mfiltros.csucursal;
    this.jaspersugerencias.parametros['ccanalrecepcion'] = this.mfiltros.ccanalrecepcion;
    this.jaspersugerencias.parametros['cmodulo'] = this.mfiltros.cmodulo;

    if (this.estaVacio(this.mcampos.fdesde)) {
      return this.mostrarMensajeError("SELECCIONE LA FECHA DE INICIO");
    }
    if (this.estaVacio(this.mcampos.fhasta)) {
      return this.mostrarMensajeError("SELECCIONE LA FECHA DE FIN");
    }
    this.jaspersugerencias.parametros.finicio = this.fechaToInteger(this.mcampos.fdesde);
    this.jaspersugerencias.parametros.ffin = this.fechaToInteger(this.mcampos.fhasta);

    if (this.todosusuarios) {
      this.jaspersugerencias.parametros.cusuarioticket = null;
    }
    if (this.todossucursales) {
      this.jaspersugerencias.parametros['csucursalticket'] = null;
    }
    if (this.todosmodulos) {
      this.jaspersugerencias.parametros['cmodulo'] = null;
    }
    if (this.todoscanales) {
      this.jaspersugerencias.parametros['ccanalrecepcion'] = null;
    }
    this.jaspersugerencias.parametros.cusuarioticket = this.jaspersugerencias.parametros.cusuarioticket;
    this.jaspersugerencias.parametros['csucursalticket'] = this.jaspersugerencias.parametros.csucursalticket;
    this.jaspersugerencias.parametros['ctipoticket'] = 'S'; // aun por confirmar si se manejara las sugerencias asi.

    this.jaspersugerencias.generaReporteCore();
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

  public todosModulo() {
    if (this.todosmodulos) {
      this.mfiltros.cmodulo = null;
    }
  }

  public todosCanal() {
    if (this.todoscanales) {
      this.mfiltros.ccanalrecepcion = null;
    }
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const mfiltrosSucursal: any = { 'pk_ccompania': this.appService.dtoServicios.mradicacion.ccompania };
    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', mfiltrosSucursal, null);
    consultaSucursal.cantidad = 100;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, this.llenaListaCatalogo, 'pk.csucursal', null, true);

    const consultamod = super.crearConsulta('TgenModulo', 'Y', 't.nombre', {}, { pk: 'in (select DISTINCT i.cmodulo from TticConcepto i)' });
    consultamod.cantidad = 100;
    this.addConsultaCatalogos('MODULOS', consultamod, this.lmodulos, this.llenaListaCatalogo, 'pk');

    const conCanalRecepcion = super.crearConsulta('TticCanalRecepcion', 'Y', 't.nombre', {}, {}, {});
    conCanalRecepcion.cantidad = 100;
    this.addConsultaCatalogos('CANALRECEPCION', conCanalRecepcion, this.lcanalrecepcion, super.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos();
  }


  descargarReporteQuejasAmbientales(): void {
    this.jasperquejasambientales.nombreReporteJasper = '39/rec_y_ate_quejas_ambientales';
    this.jasperquejasambientales.nombreArchivo = 'RECEPCION_ATENCION_QUEJAS_AMBIENTALES_' + this.appService.dtoServicios.mradicacion.fcontable;

    // Agregar parametros
    this.jasperquejasambientales.parametros.cusuarioticket = (this.estaVacio(this.mfiltros.cusuario)) ? null : this.mfiltros.cusuario;
    this.jasperquejasambientales.parametros.csucursalticket = (this.estaVacio(this.mfiltros.csucursal)) ? null : this.mfiltros.csucursal;
    this.jasperquejasambientales.parametros.ccanalrecepcion = this.mfiltros.ccanalrecepcion;
    this.jasperquejasambientales.parametros.cmodulo = this.mfiltros.cmodulo;

    if (this.estaVacio(this.mcampos.fdesde)) {
      return this.mostrarMensajeError("SELECCIONE LA FECHA DE INICIO");
    }
    if (this.estaVacio(this.mcampos.fhasta)) {
      return this.mostrarMensajeError("SELECCIONE LA FECHA DE FIN");
    }
    this.jasperquejasambientales.parametros.finicio = this.fechaToInteger(this.mcampos.fdesde);
    this.jasperquejasambientales.parametros.ffin = this.fechaToInteger(this.mcampos.fhasta);

    if (this.todosusuarios) {
      this.jasperquejasambientales.parametros.cusuarioticket = null;
    }
    if (this.todossucursales) {
      this.jasperquejasambientales.parametros.csucursalticket = null;
    }
    if (this.todosmodulos) {
      this.jasperquejasambientales.parametros.cmodulo = null;
    }
    if (this.todoscanales) {
      this.jasperquejasambientales.parametros.ccanalrecepcion = null;
    }
    this.jasperquejasambientales.parametros.cusuarioticket = this.jasperquejasambientales.parametros.cusuarioticket;
    this.jasperquejasambientales.parametros.csucursalticket = this.jasperquejasambientales.parametros.csucursalticket;
    this.jasperquejasambientales.parametros.ctipoticket = 'QA';

    this.jasperquejasambientales.generaReporteCore();
  }

}
