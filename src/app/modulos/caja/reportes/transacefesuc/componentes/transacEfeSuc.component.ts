import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovTransaccionesComponent } from '../../../../generales/lov/transacciones/componentes/lov.transacciones.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
@Component({
  selector: 'app-trnsac-efe-suc',
  templateUrl: 'transacEfeSuc.html',
  standalone: true,
  imports: [SharedModule, JasperModule, LovTransaccionesComponent],
})
export class TransacEfeSucComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('reptransacefe', { static: false })
  public jasper: JasperComponent;

  @ViewChild(LovTransaccionesComponent, { static: false })
  private lovtransacciones: LovTransaccionesComponent;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'REPTRANSACEFESUC', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();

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

  /**Muestra lov de transacciones */
  mostrarLovTransacciones(): void {
    this.lovtransacciones.showDialog();
  }

  /**Retorno de lov de transacciones. */
  fijarLovTransaccionesSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.nmodulo = reg.registro.mdatos.nmodulo;
      this.mcampos.ntransaccion = reg.registro.nombre;
      this.mfiltros.cmodulo = reg.registro.pk.cmodulo;
      this.mfiltros.ctransaccion = reg.registro.pk.ctransaccion;
    }
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consSuc = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
    consSuc.cantidad = 30;
    this.addConsultaCatalogos('SUCURSAL', consSuc, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

    this.ejecutarConsultaCatalogos();
  }

  public descargarReporte(): void {
    this.jasper.nombreReporteJasper = '4/transacciones_efectivo_suc.jasper';
    this.jasper.nombreArchivo = 'REPORTE-TRANSACCIONES-EFECTIVO-SUCURSAL';

    // Agregar parametros
    this.jasper.parametros.finicio = this.fechaToInteger(this.mfiltros.finicio);
    this.jasper.parametros.ffin = this.fechaToInteger(this.mfiltros.ffin);
    this.jasper.parametros.csucursalrep = this.mfiltros.csucursal;
    this.jasper.parametros.cmodulorep = this.mfiltros.cmodulo;
    this.jasper.parametros.ctransaccionrep = this.mfiltros.ctransaccion;
    this.jasper.parametros.cmoneda = 'USD';

    this.jasper.agregarReporte('4/transacciones_efectivo_det_suc.jasper');

    this.jasper.generaReporteCore();
  }

}
