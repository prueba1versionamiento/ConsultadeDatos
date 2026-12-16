import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-trnsac-efe-rev',
  templateUrl: 'transacEfeRev.html',
  standalone: true,
  imports: [SharedModule, JasperModule],
})
export class TransacEfeRevComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('reptransacefe', { static: false })
  public jasper: JasperComponent;

  public lnivel: SelectItem[] = [{ label: '...', value: null }];


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'REPTRANSACEFEREV', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);

    this.mfiltros.finicio = this.fechaactual;
    this.mfiltros.ffin = this.fechaactual;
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
  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
  }

  public postCommit(resp: any) {
  }

  public descargarReporte(): void {
    this.jasper.nombreReporteJasper = '4/transacciones_efectivo_rev.jasper';
    this.jasper.nombreArchivo = 'REPORTE-TRANSACCIONES-EFECTIVO-REVERSOS';

    // Agregar parametros
    this.jasper.parametros.finicio = this.fechaToInteger(this.mfiltros.finicio);
    this.jasper.parametros.ffin = this.fechaToInteger(this.mfiltros.ffin);
    this.jasper.parametros.cusuariocajero = this.appService.dtoServicios.mradicacion.cusuario;
    this.jasper.parametros.cmoneda = 'USD';

    this.jasper.agregarReporte('4/transacciones_efectivo_rev_det.jasper');

    this.jasper.generaReporteCore();
  }

}
