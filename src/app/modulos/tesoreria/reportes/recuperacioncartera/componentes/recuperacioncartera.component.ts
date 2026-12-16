import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '../../../../../util/componentes/jasper/componentes/jasper.component';
import { LovOperacionTesoreriaComponent } from '../../../lov/operacion/componentes/lov.operacionTesoreria.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-recuperacion-cartera',
  templateUrl: 'recuperacioncartera.html',
  standalone: true,
  imports: [SharedModule, JasperModule],
})
export class RecuperacionCarteraComponent extends BaseComponent implements OnInit, AfterViewInit {
  @ViewChild(LovOperacionTesoreriaComponent, { static: false })
  lovOperacionTesoreria: LovOperacionTesoreriaComponent;

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('porrangofechas', { static: false })
  public jasperporrangofechas: JasperComponent;

  public fechaCalculada = null;

  public minDateValue = null;

  public fcontable = null;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'CARTERARECUPERADA', false, false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
    this.fcontable = this.integerToDate(Number(this.appService.dtoServicios.mradicacion.fcontable));
  }

  ngAfterViewInit() {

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

  calcularFecha() {
    let fhasta = this.mcampos.finicio;
    this.fechaCalculada = this.agregarDias(fhasta, 30);
    this.mcampos.ffin = "";
    if (this.fechaToInteger(this.fechaCalculada) >= this.fechaToInteger(this.fcontable)) {
      this.fechaCalculada = this.fcontable;
    }

  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
  }

  public postCommit(resp: any) {
  }

  public descargarReporte(): void {

    this.jasperporrangofechas.nombreReporteJasper = '11/recuperacioncartera.jasper';
    this.jasperporrangofechas.nombreArchivo = 'REPORTE_RECUPERACION_CARTERA';

    // Agregar parametros
    this.jasperporrangofechas.parametros.fdesde = this.fechaToInteger(this.mcampos.finicio);
    this.jasperporrangofechas.parametros.fhasta = this.fechaToInteger(this.mcampos.ffin);

    this.jasperporrangofechas.generaReporteCore();
  }

}
