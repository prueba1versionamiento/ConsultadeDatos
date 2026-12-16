import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService, SelectItem } from 'primeng/api';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { SelectButtonModule } from 'primeng/selectbutton';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-reporte-empleados',
  templateUrl: 'reporteInfoEmpleados.html',
  standalone: true,
  imports: [SharedModule, SelectButtonModule, JasperModule],
})
export class ReporteInfoEmpleadosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('reporte', { static: true })
  public jasper: JasperComponent;

  @ViewChild('reporteacad', { static: true })
  public jasperacad: JasperComponent;

  @ViewChild('reporteexpl', { static: true })
  public jasperexpl: JasperComponent;

  @ViewChild('reporteref', { static: true })
  public jasperref: JasperComponent;

  @ViewChild('reportecar', { static: true })
  public jaspercar: JasperComponent;

  @ViewChild('reportecon', { static: true })
  public jaspercon: JasperComponent;

  @ViewChild('reportecap', { static: true })
  public jaspercap: JasperComponent;

  @ViewChild('reportevac', { static: true })
  public jaspervac: JasperComponent;

  @ViewChild('reportemul', { static: true })
  public jaspermul: JasperComponent;

  @ViewChild('reportesan', { static: true })
  public jaspersan: JasperComponent;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];
  public estadoVinculacion: boolean = true;
  public estadoVinculaciona: boolean = true;
  public estadoVinculacione: boolean = true;
  public estadoVinculacionr: boolean = true;
  public estadoVinculacionc: boolean = true;
  public estadoVinculacionco: boolean = true;
  public estadoVinculacionca: boolean = true;
  public estadoVinculacionva: boolean = true;
  public estadoVinculacionsa: boolean = true;


  constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
    super(router, appService, 'Tthuempleado', 'TTHUEMPLEADO', false, true);
    this.componentehijo = this;
  }


  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
  }

  ngAfterViewInit() {

  }

  crearNuevo() {

  }

  actualizar() {
    //
  }

  eliminar() {
    //
  }

  cancelar() {
    //
  }

  public selectRegistro(reg: any) {
  }

  consultar() {

  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);

  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.pk.csucursal', {}, {});
    consultaSucursal.cantidad = 1000;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp) {

  }

  descargarReporte(): void {
    this.jasper.nombreReporteJasper = '14/informacion_empleado.jasper';

    this.jasper.nombreArchivo = 'REPORTE_INFORMACION_GENERAL';
    this.jasper.agregarparametrosgenerales();
    this.jasper.agregarParametrosCore();

    this.jasper.parametros.fcorte = this.fechaToInteger(this.mcampos.ffinmov);

    if (!this.estaVacio(this.mcampos.csucursal)) {
      this.jasper.parametros.csucursalemp = this.mcampos.csucursal;
    } else {
      this.jasper.parametros.csucursalemp = 0;
    }

    if (this.mcampos.idfunc != undefined && this.mcampos.idfunc != null && !this.estaVacio(this.mcampos.idfunc)) {
      this.jasper.parametros.identificacion = this.mcampos.idfunc.toString();
    } else {
      this.jasper.parametros.identificacion = '0';
    }

    this.jasper.parametros.estado = (this.estadoVinculacion == true) ? 1 : 0;
    this.jasper.generaReporteCore();
  }

  descargarReporteAcademico(): void {
    this.jasperacad.nombreReporteJasper = '14/inf_empleado_academica.jasper';

    this.jasperacad.nombreArchivo = 'REPORTE_ACADEMICO_EMPLEADO';
    this.jasperacad.agregarparametrosgenerales();
    this.jasperacad.agregarParametrosCore();

    this.jasperacad.parametros.fcorte = this.fechaToInteger(this.mcampos.finiacad);

    if (!this.estaVacio(this.mcampos.csucursalacad)) {
      this.jasperacad.parametros.csucursalemp = this.mcampos.csucursalacad;
    } else {
      this.jasperacad.parametros.csucursalemp = 0;
    }

    if (this.mcampos.idfunacad != undefined && this.mcampos.idfunacad != null && !this.estaVacio(this.mcampos.idfunacad)) {
      this.jasperacad.parametros.identificacion = this.mcampos.idfunacad.toString();
    } else {
      this.jasperacad.parametros.identificacion = '0';
    }

    this.jasperacad.parametros.estado = (this.estadoVinculaciona == true) ? 1 : 0;

    this.jasperacad.generaReporteCore();
  }

  descargarReporteExperiencial(): void {
    this.jasperexpl.nombreReporteJasper = '14/inf_empleado_experiencia.jasper';

    this.jasperexpl.nombreArchivo = 'REPORTE_EXPERIENCIA_LABORAL_EMPLEADOS';
    this.jasperexpl.agregarparametrosgenerales();
    this.jasperexpl.agregarParametrosCore();

    this.jasperexpl.parametros.fcorte = this.fechaToInteger(this.mcampos.finiexpl);


    if (!this.estaVacio(this.mcampos.csucursalexpl)) {
      this.jasperexpl.parametros.csucursalemp = this.mcampos.csucursalexpl;
    } else {
      this.jasperexpl.parametros.csucursalemp = 0;
    }

    if (this.mcampos.idfuncexpl != undefined && this.mcampos.idfuncexpl != null && !this.estaVacio(this.mcampos.idfuncexpl)) {
      this.jasperexpl.parametros.identificacion = this.mcampos.idfuncexpl.toString();
    } else {
      this.jasperexpl.parametros.identificacion = '0';
    }

    this.jasperexpl.parametros.estado = (this.estadoVinculacione == true) ? 1 : 0;

    this.jasperexpl.generaReporteCore();
  }


  descargarReporteReferencias(): void {
    this.jasperref.nombreReporteJasper = '14/inf_empleado_referencias.jasper';

    this.jasperref.nombreArchivo = 'REPORTE_REFERENCIA_EMPLEADOS';
    this.jasperref.agregarparametrosgenerales();
    this.jasperref.agregarParametrosCore();

    this.jasperref.parametros.fcorte = this.fechaToInteger(this.mcampos.finiref);


    if (!this.estaVacio(this.mcampos.csucursalref)) {
      this.jasperref.parametros.csucursalemp = this.mcampos.csucursalref;
    } else {
      this.jasperref.parametros.csucursalemp = 0;
    }

    if (this.mcampos.idfuncref != undefined && this.mcampos.idfuncref != null && !this.estaVacio(this.mcampos.idfuncref)) {
      this.jasperref.parametros.identificacion = this.mcampos.idfuncref.toString();
    } else {
      this.jasperref.parametros.identificacion = '0';
    }

    this.jasperref.parametros.estado = (this.estadoVinculacionr == true) ? 1 : 0;


    this.jasperref.generaReporteCore();
  }

  descargarReporteCargos(): void {
    this.jaspercar.nombreReporteJasper = '14/inf_empleado_cargos.jasper';

    this.jaspercar.nombreArchivo = 'REPORTE_CARGOS_EMPLEADO';
    this.jaspercar.agregarparametrosgenerales();
    this.jaspercar.agregarParametrosCore();

    this.jaspercar.parametros.fcorte = this.fechaToInteger(this.mcampos.finicar);


    if (!this.estaVacio(this.mcampos.csucursalcar)) {
      this.jaspercar.parametros.csucursalemp = this.mcampos.csucursalcar;
    } else {
      this.jaspercar.parametros.csucursalemp = 0;
    }

    if (this.mcampos.idfunccar != undefined && this.mcampos.idfunccar != null && !this.estaVacio(this.mcampos.idfunccar)) {
      this.jaspercar.parametros.identificacion = this.mcampos.idfunccar.toString();
    } else {
      this.jaspercar.parametros.identificacion = '0';
    }

    this.jaspercar.parametros.estado = (this.estadoVinculacionc == true) ? 1 : 0;

    this.jaspercar.generaReporteCore();
  }
  descargarReporteContratos(): void {
    this.jaspercon.nombreReporteJasper = '14/inf_empleado_contratacion.jasper';

    this.jaspercon.nombreArchivo = 'REPORTE_CONTRATACIONES_EMPLEADO';
    this.jaspercon.agregarparametrosgenerales();
    this.jaspercon.agregarParametrosCore();

    this.jaspercon.parametros.fcorte = this.fechaToInteger(this.mcampos.finicon);


    if (!this.estaVacio(this.mcampos.csucursalcon)) {
      this.jaspercon.parametros.csucursalemp = this.mcampos.csucursalcon;
    } else {
      this.jaspercon.parametros.csucursalemp = 0;
    }

    if (this.mcampos.idfunccon != undefined && this.mcampos.idfunccon != null && !this.estaVacio(this.mcampos.idfunccon)) {
      this.jaspercon.parametros.identificacion = this.mcampos.idfunccon.toString();
    } else {
      this.jaspercon.parametros.identificacion = '0';
    }

    this.jaspercon.parametros.estado = (this.estadoVinculacionco == true) ? 1 : 0;

    this.jaspercon.generaReporteCore();
  }

  descargarReporteCapacitaciones(): void {
    this.jaspercap.nombreReporteJasper = '14/inf_empleado_capacitaciones.jasper';

    this.jaspercap.nombreArchivo = 'REPORTE_CAPACITACIONES_EMPLEADO';
    this.jaspercap.agregarparametrosgenerales();
    this.jaspercap.agregarParametrosCore();

    this.jaspercap.parametros.fcorte = this.fechaToInteger(this.mcampos.finicap);


    if (!this.estaVacio(this.mcampos.csucursalcap)) {
      this.jaspercap.parametros.csucursalemp = this.mcampos.csucursalcap;
    } else {
      this.jaspercap.parametros.csucursalemp = 0;
    }

    if (this.mcampos.idfunccap != undefined && this.mcampos.idfunccap != null && !this.estaVacio(this.mcampos.idfunccap)) {
      this.jaspercap.parametros.identificacion = this.mcampos.idfunccap.toString();
    } else {
      this.jaspercap.parametros.identificacion = '0';
    }

    this.jaspercap.parametros.estado = (this.estadoVinculacionca == true) ? 1 : 0;

    this.jaspercap.generaReporteCore();
  }

  descargarReporteVacaciones(): void {
    this.jaspervac.nombreReporteJasper = '14/inf_empleado_vacaciones.jasper';

    this.jaspervac.nombreArchivo = 'REPORTE_VACACIONES_EMPLEADO';
    this.jaspervac.agregarparametrosgenerales();
    this.jaspervac.agregarParametrosCore();

    this.jaspervac.parametros.fcorte = this.fechaToInteger(this.mcampos.finivac);


    if (!this.estaVacio(this.mcampos.csucursalvac)) {
      this.jaspervac.parametros.csucursalemp = this.mcampos.csucursalvac;
    } else {
      this.jaspervac.parametros.csucursalemp = 0;
    }

    if (this.mcampos.idfuncvac != undefined && this.mcampos.idfuncvac != null && !this.estaVacio(this.mcampos.idfuncvac)) {
      this.jaspervac.parametros.identificacion = this.mcampos.idfuncvac.toString();
    } else {
      this.jaspervac.parametros.identificacion = '0';
    }

    this.jaspervac.parametros.estado = (this.estadoVinculacionva == true) ? 1 : 0;

    this.jaspervac.generaReporteCore();
  }

  descargarReporteMultas(): void {
    this.jaspermul.nombreReporteJasper = '14/inf_empleado_multas.jasper';

    this.jaspermul.nombreArchivo = 'REPORTE_NULTAS_EMPLEADO';
    this.jaspermul.agregarparametrosgenerales();
    this.jaspermul.agregarParametrosCore();

    this.jaspermul.parametros.fcorte = this.fechaToInteger(this.mcampos.finisan);


    if (!this.estaVacio(this.mcampos.csucursalsan)) {
      this.jaspermul.parametros.csucursalemp = this.mcampos.csucursalsan;
    } else {
      this.jaspermul.parametros.csucursalemp = 0;
    }

    if (this.mcampos.idfuncsan != undefined && this.mcampos.idfuncsan != null && !this.estaVacio(this.mcampos.idfuncsan)) {
      this.jaspermul.parametros.identificacion = this.mcampos.idfuncsan.toString();
    } else {
      this.jaspermul.parametros.identificacion = '0';
    }

    this.jaspermul.parametros.estado = (this.estadoVinculacionsa == true) ? 1 : 0;

    this.jaspermul.generaReporteCore();
  }

  descargarReporteSanciones(): void {
    this.jaspersan.nombreReporteJasper = '14/inf_empleado_sanciones.jasper';

    this.jaspersan.nombreArchivo = 'REPORTE_SANCIONES_EMPLEADO';
    this.jaspersan.agregarparametrosgenerales();
    this.jaspersan.agregarParametrosCore();

    this.jaspersan.parametros.fcorte = this.fechaToInteger(this.mcampos.finisan);


    if (!this.estaVacio(this.mcampos.csucursalsan)) {
      this.jaspersan.parametros.csucursalemp = this.mcampos.csucursalsan;
    } else {
      this.jaspersan.parametros.csucursalemp = 0;
    }

    if (this.mcampos.idfuncsan != undefined && this.mcampos.idfuncsan != null && !this.estaVacio(this.mcampos.idfuncsan)) {
      this.jaspersan.parametros.identificacion = this.mcampos.idfuncsan.toString();
    } else {
      this.jaspersan.parametros.identificacion = '0';
    }

    this.jaspersan.parametros.estado = (this.estadoVinculacionsa == true) ? 1 : 0;

    this.jaspersan.generaReporteCore();
  }

}
