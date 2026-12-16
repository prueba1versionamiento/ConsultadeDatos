import { Component, OnInit, AfterViewInit, Input, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { AccionesEditarComponent } from '@cima/util/shared/componentes/accionesEditar.componente';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-informacion-general',
  templateUrl: '_informacionGeneral.html',
  standalone: true,
  imports: [SharedModule, JasperModule]
})
export class InformacionGeneralComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(AccionesEditarComponent, { static: false })
  accionesEditar: AccionesEditarComponent;

  @ViewChild('resfiscalcontrol', { static: false })
  public resfiscalcontrol: JasperComponent;

  @ViewChild('resfiscalnat', { static: false })
  public resfiscalnat: JasperComponent;

  @ViewChild('actdatosnat', { static: false })
  public actdatosnat: JasperComponent;

  @Input()
  natural: BaseComponent;

  @Input()
  detalle: BaseComponent;


  // true en creacion, se actualiza luego de la consulta en el componente creacionNatrales.component
  public mostrareditar = false;

  public mostrarDialogoReporte = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'INFORMACIONGENERAL', true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
    if (this.tran === 1 || this.tran === 5) {
      this.mostrareditar = true;
    }
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    // No existe para el padre
  }

  actualizar() {
    // No existe para el padre
  }

  eliminar() {
    // No existe para el padre
  }

  cancelar() {
    // No existe para el padre
  }

  public selectRegistro(registro: any) {
    // No existe para el padre
  }

  // Inicia CONSULTA *********************
  consultar() {
    // No existe para el padre
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    // No existe para el padre
  }

  public postCommit(resp: any) {
    if (resp.cod == 'OK')
      this.descargarReporteActDatosNaturales();
  }

  mostrarDialogoReportes() {
    this.mostrarDialogoReporte = true;
  }

  cerrarDialogoReportes() {
    this.mostrarDialogoReporte = false;
  }

  descargarReporteResFiscalControl(): void {
    this.resfiscalcontrol.nombreReporteJasper = '3/residenciafiscalPersonasEjercenControl.jasper';
    this.resfiscalcontrol.nombreArchivo = 'RESIDENCIA_FISCAL_EJERCECONTROL_' + this.detalle.registro.pk.cpersona;

    // Agregar parametros
    this.resfiscalcontrol.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
    this.resfiscalcontrol.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
    this.resfiscalcontrol.parametros.cpersona = this.detalle.registro.pk.cpersona;

    this.resfiscalcontrol.generaReporteCore();
  }

  descargarReporteResFiscalNaturales(): void {
    this.resfiscalnat.nombreReporteJasper = '3/residenciafiscalPersonasNaturales.jasper';
    this.resfiscalnat.nombreArchivo = 'RESIDENCIA_FISCAL_NATURALES_' + this.detalle.registro.pk.cpersona;

    // Agregar parametros
    this.resfiscalnat.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
    this.resfiscalnat.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
    this.resfiscalnat.parametros.cpersona = this.detalle.registro.pk.cpersona + '|long';

    this.resfiscalnat.generaReporteCore();
  }

  descargarReporteActDatosNaturales(): void {
    this.actdatosnat.nombreReporteJasper = '3/actualiza_datos_persona_natural.jasper';
    this.actdatosnat.nombreArchivo = 'ACTUALIZACION_DATOS_NATURALES_' + this.detalle.registro.pk.cpersona;

    // Agregar parametros
    this.actdatosnat.parametros.identificacion = this.detalle.registro.identificacion;

    this.actdatosnat.generaReporteCore();
  }
}
