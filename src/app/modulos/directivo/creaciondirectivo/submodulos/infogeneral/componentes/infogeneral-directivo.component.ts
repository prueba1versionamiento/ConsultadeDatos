import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-directivo-info-general',
  templateUrl: 'infogeneraldirectivo.html',
  standalone: true,
  imports: [
    SharedModule,
    JasperModule
  ]
})
export class InfoGeneralDirectivoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('jasperdirinfogeneral', { static: false })
  public jasperComponent: JasperComponent;

  @Input()
  natural: BaseComponent;

  @Input()
  detalle: BaseComponent;

  @Input()
  directivo: BaseComponent;

  mostrarDialogoReporte = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'INFOGENERAL', true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
  }

  ngAfterViewInit() {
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
  }

  // Inicia CONSULTA *********************
  consultar() {

  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {

  }

  mostrarDialogoReportes() {
    this.mostrarDialogoReporte = true;
  }

  cerrarDialogoReportes() {
    this.mostrarDialogoReporte = false;
  }

  descargarReporteDirectivoInfoGeneral(): void {
    this.jasperComponent.nombreReporteJasper = '3/directivoinfogeneral.jasper';
    this.jasperComponent.nombreArchivo = 'INFOGENERALDIRECTIVO_' + this.detalle.registro.pk.cpersona;

    // Agregar parametros
    this.jasperComponent.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
    this.jasperComponent.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
    this.jasperComponent.parametros.cpersona = `${this.detalle.registro.pk.cpersona}|long`;

    this.jasperComponent.generaReporteCore();
  }
}
