import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '../../../../../util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-transaccion-ahorro',
  templateUrl: 'transaccioncuentaahorro.html',
  standalone: true,
  imports: [SharedModule, JasperModule],
})
export class TransaccionCuentaAhorroComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('fechacorte', { static: false })
  public jasper: JasperComponent;

  public fechaCalculada = null;

  public minDateValue = null;

  public fcontable = null;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'TRANSACCIONCTAAHORRO', false, false);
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

    this.jasper.nombreReporteJasper = '11/transaccionctaahorro.jasper';
    this.jasper.nombreArchivo = 'REPORTE_TRANSACCIONES_CUENTA_AHORRO';

    // Agregar parametros
    this.jasper.parametros.fcorte = this.fechaToInteger(this.mcampos.fcorte);

    this.jasper.generaReporteCore();
  }

}
