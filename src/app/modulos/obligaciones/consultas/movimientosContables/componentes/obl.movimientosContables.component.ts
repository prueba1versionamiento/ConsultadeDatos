import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';

import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

import { LovTransaccionesComponent } from '../../../../generales/lov/transacciones/componentes/lov.transacciones.component';
import { LovOperPlazoComponent } from '@cima/modulos/plazo/lov/oper/componentes/lov.operPlazo.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { LovOperacionObligacionesComponent } from '@cima/modulos/obligaciones/lov/operacion/componentes/lov.operacionObligacion.component';


@Component({
  selector: 'app-movimientos-contables',
  templateUrl: 'obl.movimientosContables.html',
  standalone: true,
  imports: [SharedModule, LovTransaccionesComponent, LovOperacionObligacionesComponent]
})
export class OblMovimientosContablesComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;


  @ViewChild(LovOperPlazoComponent, { static: false })
  lovOperacion: LovOperPlazoComponent;

  @ViewChild(LovTransaccionesComponent, { static: false })
  private lovtransacciones: LovTransaccionesComponent;

  public lmovimientos: any = [];
  public mostrarDialogoMovContable = false;

  public sumadebitos = 0;

  public sumacreditos = 0;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ToblOperacionTransaccion', 'MOVIMIENTO', false, true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
  }

  ngAfterViewInit() {
  }


  crearNuevo() {
    // No existe para el padre
  }

  // Inicia CONSULTA *********************
  consultar() {
    if (this.estaVacio(this.mfiltros.pk_coperacion)) {
      super.mostrarMensajeError('NÚMERO DE OPERACIÓN REQUERIDA');
      return;
    }
    if (this.estaVacio(this.mcampos.fcontable)) {
      super.mostrarMensajeError('FECHA CONTABLE REQUERIDA');
      return;
    }
    this.mfiltros.fcontable = this.fechaToInteger(this.mcampos.fcontable);
    this.rqConsulta.mdatos.fechacontable = this.mfiltros.fcontable;
    this.rqConsulta.CODIGOCONSULTA = 'REVERSOOBLIGACIONES';

    const consulta = super.crearConsulta(this.entityBean, 'Y', '', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenTransaccion', 'nombre', 'ntransaccion', 'i.pk.ctransaccion = t.ctransaccion and i.pk.cmodulo = t.cmodulo');
    consulta.setCantidad(50);
    this.addConsulta(consulta);
    super.consultar();
  }

  consultaMovimientos(registro: any) {
    // this.rqConsulta.coperacion = registro.pk.coperacion;
    this.rqConsulta.mensajeaconsultar = registro.pk.mensaje;
    this.rqConsulta.CODIGOCONSULTA = 'MOVIMIENTOSCONTABLESOBLIGACION';
    super.consultar();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    if (this.rqConsulta.CODIGOCONSULTA === 'MOVIMIENTOSCONTABLESOBLIGACION') {
      this.lmovimientos = resp.MOVIMIENTOS;
      this.mostrarDialogoMovContable = true;

      this.sumadebitos = 0;
      this.sumacreditos = 0;
      for (const i in this.lmovimientos) {
        if (this.lmovimientos.hasOwnProperty(i)) {
          const item = this.lmovimientos[i];
          if (!this.estaVacio(item.debito)) {
            this.sumadebitos += item.debito;
          } else if (!this.estaVacio(item.credito)) {
            this.sumacreditos += item.credito;
          }

        }
      }
    } else {
      super.postQueryEntityBean(resp);
    }
  }

  cerrarDialogoMovContable() {
    this.mostrarDialogoMovContable = false;
  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
  }

  /**
   * La consulta se ejecuta en lov de operaciones de obligaciones financieras.
   * y devuelve en este metodo
   */
  public manejarDatosLovOperacionPlazo(resp: any) {
    if (resp.cod !== 'OK') {
      return;
    }
    this.mcampos.coperacion = resp.OPERACION[0].coperacion;
    this.mfiltros.pk_coperacion = this.mcampos.coperacion;
    this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
  }

  /**Retorno de lov de operacion. */
  fijarLovOperacionObligacionSelec(reg: any): void {
    this.limpiarMensajes();
    this.mfiltros.pk_coperacion = reg.registro.coperacion;
    this.mcampos.nmoneda = reg.registro.nmoneda;
    this.mcampos.ntipoprod = reg.registro.nproducto + ' - ' + reg.registro.ntipoproducto;
  }

  /**Muestra lov de transacciones */
  mostrarLovTransacciones(): void {
    this.lovtransacciones.showDialog(6);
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

}
