import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovTransaccionesComponent } from '../../../../generales/lov/transacciones/componentes/lov.transacciones.component';
import { LovOperacionTarjetaComponent } from '@cima/modulos/tarjetacredito/lov/operacion/componentes/lov.operacionTarjeta.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-movimientos-contables',
  templateUrl: 'movimientosContablesTarjeta.html',
  standalone: true,
  imports: [SharedModule, LovTransaccionesComponent, LovOperacionTarjetaComponent],
})
export class MovimientosContablesTarjetaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovTransaccionesComponent, { static: false })
  private lovtransacciones: LovTransaccionesComponent;

  @ViewChild(LovOperacionTarjetaComponent, { static: true })
  lovOperacionTarjeta: LovOperacionTarjetaComponent

  public lmovimientos: any = [];
  public mostrarDialogoMovContable = false;

  public sumadebitos = 0;
  public sumacreditos = 0;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TtcrOperacionTransaccion', 'MOVIMIENTO', false, true);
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
    this.rqConsulta.CODIGOCONSULTA = 'REVERSOTARJETA';

    const consulta = super.crearConsulta(this.entityBean, 'Y', '', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenTransaccion', 'nombre', 'ntransaccion', 'i.pk.ctransaccion = t.ctransaccion and i.pk.cmodulo = t.cmodulo');
    consulta.setCantidad(50);
    this.addConsulta(consulta);
    super.consultar();
  }

  consultaMovimientos(registro: any) {
    // this.rqConsulta.coperacion = registro.pk.coperacion;
    this.rqConsulta.mensajeaconsultar = registro.pk.mensaje;
    this.rqConsulta.CODIGOCONSULTA = 'MOVIMIENTOSCONTABLESTARJETA';
    super.consultar();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    if (this.rqConsulta.CODIGOCONSULTA === 'MOVIMIENTOSCONTABLESTARJETA') {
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
   * La consulta se ejecuta en lov de operaciones Tarjetas de credito.
   */
  public manejarDatosLovOperacionPlazo(resp: any) {
    if (resp.cod !== 'OK') {
      return;
    }
    this.mcampos.coperacion = resp.TTCROPERACION[0].coperacion;
    this.mfiltros.pk_coperacion = this.mcampos.coperacion;
    this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
  }

  /**Muestra lov de transacciones */
  mostrarLovTransacciones(): void {
    this.lovtransacciones.showDialog(37);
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

  fijarLovOperacionSelec(reg: any): void {
    this.limpiarMensajes();
    this.mfiltros.pk_coperacion = reg.registro.coperacion;
    this.mcampos.coperacion = reg.registro.coperacion;
    this.mcampos.cmoneda = reg.registro.cmoneda;
    this.mcampos.csolicitud = reg.registro.csolicitud
  }
}