import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmationService } from 'primeng/api';

import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

import { LovPersonasComponent } from '../../../personas/lov/personas/componentes/lov.personas.component';
import { LovTransaccionesComponent } from '../../../generales/lov/transacciones/componentes/lov.transacciones.component';
import { LovOperPlazoComponent } from '../../lov/oper/componentes/lov.operPlazo.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-reverso',
  templateUrl: 'reverso.html',
  standalone: true,
  imports: [SharedModule, LovOperPlazoComponent, LovTransaccionesComponent]
})
export class ReversoPlazoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(LovPersonasComponent, { static: false })
  lovPersonas: LovPersonasComponent;

  @ViewChild(LovOperPlazoComponent, { static: false })
  lovOperacion: LovOperPlazoComponent;

  @ViewChild(LovTransaccionesComponent, { static: false })
  private lovtransacciones: LovTransaccionesComponent;

  public formureversocaja: boolean = false;

  constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
    super(router, appService, 'TplaOperacionTransaccion', 'MOVIMIENTO', false, true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
  }

  ngAfterViewInit() {
    if (this.tran === 99) {
      this.formureversocaja = true;
    }
  }


  crearNuevo() {
    // No existe para el padre
  }

  // Inicia CONSULTA *********************
  consultar() {
    if (this.mfiltros.pk_coperacion === undefined) {
      super.mostrarMensajeError('NÚMERO DE OPERACIÓN REQUERIDA');
      return;
    }
    this.rqConsulta.CODIGOCONSULTA = 'REVERSOPLAZO';

    const consulta = super.crearConsulta(this.entityBean, 'Y', 'freal', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenTransaccion', 'nombre', 'ntransaccion', 'i.pk.ctransaccion = t.ctransaccion and i.pk.cmodulo = t.cmodulo');
    consulta.setCantidad(50);
    this.addConsulta(consulta);
    super.consultar();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }


  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.rqMantenimiento.reverso = 'Y';
    this.rqMantenimiento.mensajereverso = this.registro.pk.mensaje;
    super.grabar();
  }

  public postCommit(resp: any) {
    if (resp.cod === 'OK') {
      const lregistrosaux = [...this.lregistros];
      lregistrosaux.splice(this.lregistros.indexOf(this.registroSeleccionado), 1);
      this.lregistros = lregistrosaux;
    }
  }

  /**
   * La consulta se ejecuta en lov de operaciones vista.
   */
  public manejarDatosLovOperacionPlazo(resp: any) {
    if (resp.cod !== 'OK') {
      return;
    }
    this.mcampos.coperacion = resp.OPERACION[0].coperacion;
    this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
    this.mfiltros.pk_coperacion = this.mcampos.coperacion;
  }

  /**Muestra lov de operaciones de cartera. */
  mostrarLovOperacionPlazo(): void {
    this.lovOperacion.showDialogPersona();
  }

  /**Retorno de lov de operacion. */
  fijarLovOperacionPlazoSelec(reg: any): void {
    this.limpiarMensajes();
    this.mfiltros.pk_coperacion = reg.registro.coperacion;
    this.mcampos.coperacion = reg.registro.coperacion;
    this.mcampos.cmoneda = reg.registro.cmoneda;
  }

  /**Muestra lov de transacciones */
  mostrarLovTransacciones(): void {
    this.lovtransacciones.showDialog(5);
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
