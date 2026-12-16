import { Component, OnInit, ViewChild } from '@angular/core';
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
  selector: 'app-trnsac-efe-rev',
  templateUrl: 'transacEfeUsuRev.html',
  standalone: true,
  imports: [SharedModule, JasperModule, LovUsuariosComponent],
})
export class TransacEfeUsuRevComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('reptransacefe', { static: false })
  public jasper: JasperComponent;

  @ViewChild(LovUsuariosComponent, { static: false })
  private lovUsuarios: LovUsuariosComponent;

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

  /**Muestra lov de usuarios */
  mostrarLovUsuarios(): void {
    // this.lovUsuarios.mfiltros.usuariobpm = true;
    this.lovUsuarios.showDialog();
  }

  /**Retorno de lov de usuarios. */
  fijarLovUsuariosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.cusuario = reg.registro.mdatos.cusuario;
      this.mcampos.npersona = reg.registro.mdatos.npersona;
    }
  }

  public descargarReporte(): void {
    this.jasper.nombreReporteJasper = '4/transacciones_efectivo_rev.jasper';
    this.jasper.nombreArchivo = 'REPORTE-TRANSACCIONES-EFECTIVO-REV';

    // Agregar parametros
    this.jasper.parametros.finicio = this.fechaToInteger(this.mfiltros.finicio);
    this.jasper.parametros.ffin = this.fechaToInteger(this.mfiltros.ffin);
    this.jasper.parametros.cusuariocajero = this.mfiltros.cusuario;
    this.jasper.parametros.cmoneda = 'USD';

    this.jasper.agregarReporte('4/transacciones_efectivo_rev_det.jasper');

    this.jasper.generaReporteCore();
  }

}
