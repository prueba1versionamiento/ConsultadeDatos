import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-mov-vista',
  templateUrl: '_movimientosVista.html',
  standalone: true,
  imports: [SharedModule],
})
export class MovimientosVistaComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros') formFiltros: NgForm;

  public lmovimientos: any = [];


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'MOVIMIENTO', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
    const d = new Date();
    d.setMonth(d.getMonth() - 1);
    this.mcampos.camposfecha.finicio = d;
  }

  crearNuevo() {
    // No existe para el padre
  }

  // Inicia CONSULTA *********************
  consultar() {
    if (this.mcampos.coperacion === undefined) {
      super.mostrarMensajeError('NÚMERO DE OPERACIÓN REQUERIDA');
      return;
    }
    if (this.mcampos.camposfecha.finicio === undefined) {
      super.mostrarMensajeError('FECHA INICIO DE CONSULTA DE MOVIMIENTOS REQUERIDA');
      return;
    }
    this.rqConsulta.CODIGOCONSULTA = 'MOVIMIENTOVISTA';
    this.rqConsulta.coperacion = this.mcampos.coperacion;
    this.rqConsulta.finicio = super.fechaToInteger(this.mcampos.camposfecha.finicio);
    const consulta = super.crearConsulta(this.entityBean, 'Y', '', this.mfiltros, this.mfiltrosesp);
    consulta.setCantidad(50);
    this.addConsulta(consulta);
    super.consultar();
  }


  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.lregistros = resp.MOVIMIENTO;
    if (resp.cod !== 'OK') {
      this.mostrarDialogoGenerico = false;
      this.mostrarMensajeError(resp.msgusu);
    }
  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
  }


}
