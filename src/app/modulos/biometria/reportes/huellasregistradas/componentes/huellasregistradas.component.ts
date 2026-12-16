import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-huellasregistradas',
  templateUrl: 'huellasregistradas.html',
  standalone: true,
  imports: [SharedModule, JasperModule, LovUsuariosComponent],
})
export class HuellasRegistradasComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovUsuariosComponent, { static: false })
  private lovUsuarios: LovUsuariosComponent;

  @ViewChild('apertura', { static: false })
  public jasper: JasperComponent;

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
    if (this.tran === 501) {
      this.mfiltros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
    }
    if (this.tran === 500) {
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
    if (this.tran === 501) {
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
    this.jasper.nombreReporteJasper = '33/huellas_registradas.jasper';
    this.jasper.nombreArchivo = (this.tran === 500) ? 'HUELLAS_REGISTRADAS_' + this.appService.dtoServicios.mradicacion.np : 'HUELLAS_REGISTRADAS';

    // Agregar parametros
    this.jasper.parametros.cusuariohuella = (this.estaVacio(this.mfiltros.cusuario)) ? null : this.mfiltros.cusuario;
    this.jasper.parametros['csucursalhuella'] = (this.estaVacio(this.mfiltros.csucursal)) ? null : this.mfiltros.csucursal;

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
      this.jasper.parametros.cusuariohuella = null;
    }
    if (this.todossucursales) {
      this.jasper.parametros['csucursalhuella'] = null;
    }
    this.jasper.parametros.cusuariohuella = this.jasper.parametros.cusuariohuella;
    this.jasper.parametros['csucursalhuella'] = this.jasper.parametros.csucursalhuella;

    this.jasper.generaReporteCore();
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

    this.ejecutarConsultaCatalogos();
  }

}
