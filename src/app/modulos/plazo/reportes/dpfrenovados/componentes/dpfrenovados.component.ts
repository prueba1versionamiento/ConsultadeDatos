import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { LovOperPlazoComponent } from '@cima/modulos/plazo/lov/oper/componentes/lov.operPlazo.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-dpf-renovados',
  templateUrl: 'dpfrenovados.html',
  standalone: true,
  imports: [SharedModule, JasperModule, LovOperPlazoComponent]
})
export class DpfRenovadosComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  @ViewChild(LovOperPlazoComponent, { static: false })
  private lovOperacion: LovOperPlazoComponent;

  @ViewChild(JasperComponent, { static: false })
  public jasper: JasperComponent;

  private tplaoperacion = null;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'DPFRENOVADO', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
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

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
  }

  public postCommit(resp: any) {
  }

  /**Muestra lov de personas */
  mostrarLovPersona(): void {
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonaSelec(reg: any): void {

    if (reg.registro !== undefined) {
      this.mfiltros.cpersona = reg.registro.cpersona;
      this.mcampos.npersona = reg.registro.nombre;
      this.mcampos.identificacion = reg.registro.identificacion;

      this.mostrarLovOperacion();
      this.lovOperacion.consultar();
    }
  }


  /**Muestra lov de operaciones de cartera. */
  mostrarLovOperacionPlazo(): void {
    this.lovOperacion.showDialogPersona();
  }

  /**Muestra lov de operaciones de cartera. */
  mostrarLovOperacion(): void {
    if (this.estaVacio(this.mfiltros.cpersona)) {
      this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
      return;
    }

    this.lovOperacion.mfiltros.cpersona = this.mfiltros.cpersona;
    this.lovOperacion.showDialog();

  }

  /**Retorno de lov de operacion. */
  fijarLovOperacionPlazoSelec(reg: any): void {
    this.limpiarMensajes();
    this.tplaoperacion = reg.registro;
    this.mcampos.tipopersona = reg.registro.mcampos.tipopersona;
  }

  /**
 * La consulta se ejecuta en lov de operaciones vista.
 */
  public manejarDatosLovOperacionPlazo(resp: any) {
    if (resp.cod !== 'OK') {
      return;
    }

    this.limpiarMensajes();
    this.mfiltros.cpersona = resp.OPERACION[0].cpersona;
    this.tplaoperacion = resp.TPLAOPERACION[0];

  }

  descargarReporte(): void {
    this.jasper.nombreReporteJasper = '6/dpf_renovadas.jasper';
    this.jasper.nombreArchivo = 'POLIZAS RENOVADAS' + this.mcampos.coperacion;
    // Agregar parametros
    this.jasper.parametros.csolicitud = this.tplaoperacion.csolicitud;
    this.jasper.generaReporteCore();
  }


}
