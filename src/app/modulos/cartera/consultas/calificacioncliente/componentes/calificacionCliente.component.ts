import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { DataViewModule } from 'primeng/dataview';

@Component({
  selector: 'app-cal-cliente',
  templateUrl: 'calificacionCliente.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent, DataViewModule],
})
export class CalificacionClienteComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  lindiceatraso: any = [];

  lprestamosgarante: any = [];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'CALIFICACIONCLIENTE', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
  }

  selectRegistro(registro: any) {
    // No existe para el padre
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

  // Inicia CONSULTA *********************
  consultar() {
    if (this.mfiltros.cpersona === 0 || this.mfiltros.cpersona === undefined) {
      this.mostrarMensajeError('CLIENTE REQUERIDO');
      return;
    }
    this.rqConsulta.cpersona = this.mfiltros.cpersona;
    this.rqConsulta.mdatos.CODIGOCONSULTA = 'CALIFICACION_CLIENTE';
    this.rqConsulta.iscondiasven = true;
    super.consultar();
  }

  public fijarFiltrosConsulta() {
    // No existe para la consulta de tabla amortizacion
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);

    if (resp.cod !== 'OK') {
      return;
    }
    this.lindiceatraso = resp.INDICECLIENTE;
    this.lprestamosgarante = resp.PRESTAMOSGARANTE;
  }

  // Inicia MANTENIMIENTO *********************
  grabar(): void {

  }

  public calculaIndice(lope) {
    let totaldias = 0;
    for (const i in lope) {
      if (lope.hasOwnProperty(i)) {
        const item = lope[i];
        totaldias = totaldias + item['diasven'];
      }
    }
    return (totaldias / lope.length).toFixed(2);
  }

  /**Muestra lov de personas */
  mostrarLovPersona(): void {
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.cpersona = reg.registro.cpersona;
      this.mcampos.nombre = reg.registro.nombre;

      this.consultar();
    }
  }

}
