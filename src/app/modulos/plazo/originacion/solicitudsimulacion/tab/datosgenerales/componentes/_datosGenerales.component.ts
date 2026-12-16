import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { DebitosComponent } from './_debitos.component';
import { SolicitudComponent } from './_solicitud.component';
import { LovOperacionVistaComponent } from '../../../../../../vista/lov/operacion/componentes/lov.operacionVista.component';
import { ChequesLocalesComponent } from './_cheques.component';
import { SolicitudSimulacionComponent } from '../../../componentes/solicitudSimulacion.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-datos-generales',
  templateUrl: '_datosGenerales.html',
  standalone: true,
  imports: [SharedModule, LovOperacionVistaComponent, ChequesLocalesComponent],
})
export class DatosGeneralesComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formularioSolicitud', { static: true }) formularioSolicitud: NgForm;

  @ViewChild(LovOperacionVistaComponent, { static: false })
  private lovOperacionVista: LovOperacionVistaComponent;

  @ViewChild(ChequesLocalesComponent, { static: false })
  public cheques: ChequesLocalesComponent;

  @Input()
  solicitudSimulacion: SolicitudSimulacionComponent;

  @Input()
  solicitud: SolicitudComponent;

  @Input()
  debitos: DebitosComponent;

  public deshabilitar = false;
  public tipopersona = 'N';
  public esrenovacion: boolean = false;
  public digitalizarDocumentos: boolean = false;
  public capfreelance: boolean;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'INFORMACIONGENERAL', true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
    if (this.tran === 120) {
      this.deshabilitar = true;
    }
  }

  ngAfterViewInit() {
    this.digitalizarDocumentos = environment.TPLA_DIG_DOCUMENTO;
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

  public selectRegistro(registro: any) {
    // No existe para el padre
  }

  // Inicia CONSULTA *********************
  consultar() {
    // No existe para el padre
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    // No existe para el padre
  }

  /**Muestra lov de operaciones de cartera. */
  mostrarLovOperacionVista(): void {
    if (this.debitos.mcampos.cpersona === undefined) {
      this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
      return;
    }
    this.lovOperacionVista.rqConsulta.permitedebitoscreditos = '1';
    if (!this.estaVacio(this.tipopersona) && this.tipopersona === 'J') {
      this.lovOperacionVista.rqConsulta.permitecxp = '1'; // solo en juridicas muestra cxp.
    }

    this.lovOperacionVista.mfiltrosesp.cestatus = 'in (\'ACT\',\'INA\')';
    this.lovOperacionVista.mfiltros.cpersona = this.debitos.mcampos.cpersona;

    if (!this.lovOperacionVista.consulto) {
      this.lovOperacionVista.consultar();
    }
    this.lovOperacionVista.showDialog();
  }

  /**Retorno de lov de operacion a la vista. */
  fijarLovOperacionSelec(reg: any): void {
    this.debitos.mcampos.coperacion = reg.registro.coperacion;
    this.debitos.registro.coperacionvista = reg.registro.coperacion;
  }

  mostrarDetalleCheques(): void {
    this.cheques.mostrarDialogo();
  }

  fijarValorCheques(data: any) {
    this.solicitud.registro.cheques = data.total;
    this.solicitud.sumarMontos();
  }

  /** Fija el valor del monto de debito hacia el primer registro del deltalle de debito */
  changeFijarMonto(valor) {

    if (this.debitos.lregistros.length === 0) {
      this.debitos.valorDebito = valor;
    }

  }

  /**
   * Valida que el monto total sumando de los registros del detalle de debito no supere el monto del debito
   * @param reg registro actual ya sea para editar o registrar
   * @returns 
   */
  changeValidarMontoDebitoTotal(reg: any) {
    this.limpiarMensajes();
    let acumula = 0;
    if (this.debitos.lregistros.length === 0) {
      this.debitos.valorDebito = reg.valor;
    }

    this.debitos.lregistros.forEach(o => {
      acumula = (reg.idreg === o.idreg) ? acumula : o.valor + acumula;
    });

    acumula = acumula + reg.valor;

    if (this.solicitud.registro.debito < acumula) {
      this.mostrarMensajeError("EL MONTO INGRESADO SUPERA EL MONTO DEL DEBITO");
      this.debitos.registro.valor = null; // reseteal el valor en caso de superar el limite.
    }
  }

  limpiarDisminucion() {
    if (this.solicitud.registro.renovacioncondisminucion == false) {
      this.solicitud.registro.montodisminucionrenovacion = null;
    }
    this.solicitudSimulacion.actualizarMontoRenovacion();
  }


  limpiarIncremento() {
    // this.solicitudSimulacion.consultarSaldosRenovacion({ esincremento: this.solicitud.registro.renovacionconincremento, control: 1, actualizarMonto: true });

    if (this.solicitud.registro.renovacionconincremento == false) {
      this.solicitud.registro.efectivo = 0;
      this.solicitud.registro.cheques = 0;
      this.solicitud.registro.debito = 0;
    }
    this.solicitudSimulacion.actualizarMontoRenovacion();
  }

  validarIngresoPlazo() {
    if (this.esrenovacion) {
      // let plazo: number = this.estaVacio(this.solicitud.registro.plazo) ? null : parseInt(this.solicitud.registro.plazo);
      // this.solicitudSimulacion.consultarSaldosRenovacion({ plazoSolicitud: plazo, control: 2 });
      this.solicitudSimulacion.actualizarMontoRenovacion();
    }
    this.solicitud.calcularCuotas();
  }
}
