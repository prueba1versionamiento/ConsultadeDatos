
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { Component, OnInit, AfterViewInit, ViewChild, Input, DoCheck } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SolicitudComponent } from './_solicitud.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-datos-generales',
  templateUrl: '_datosGenerales.html',
  standalone: true,
  imports: [SharedModule, LovOperVistaComponent]
})
export class DatosGeneralesComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formularioSolicitud', { static: true }) formularioSolicitud: NgForm;


  @ViewChild(LovOperVistaComponent, { static: false })
  public lovOperacionVista: LovOperVistaComponent;

  @Input()
  solicitud: SolicitudComponent;

  private lovpagos = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'INFGENERALTESORERIA', true, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
  }

  ngAfterViewInit() {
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

  private fijarTipo(esfondos: boolean) {
    this.lovOperacionVista.lconsulta = [];
    this.lovOperacionVista.mfiltros = {};
    this.lovOperacionVista.mfiltros.cestatus = 'ACT';
    this.lovOperacionVista.mfiltros.cpersona = 0;
    if (esfondos) {
      this.lovpagos = false;
    } else {
      this.lovpagos = true;
    }
  }


  /**Muestra lov de operaciones a la vista para creditos a cuenta. */
  mostrarLovOperacionVistaPagos(): void {
    this.fijarTipo(false);
    this.lovOperacionVista.consultar();
    this.lovOperacionVista.showDialog();
  }

  /**Retorno de lov de operacion de vista. */
  fijarLovOperacionVistaSelec(reg: any): void {
    this.rqMantenimiento.cmoneda = reg.registro.cmoneda;

    this.solicitud.registro.coperacionpago = reg.registro.coperacion;
    this.mcampos.nombrepago = reg.registro.nombre;
    this.mcampos.cmodenapago = reg.registro.cmoneda;

  }

  /** Es para buscar directamente la consulta de p-dialog */
  fijarValorBusquedaOperacion(coperacion, value: boolean) {
    this.fijarTipo(value);
    this.lovOperacionVista.mfiltros.pk = coperacion;
    this.lovOperacionVista.mfiltros.cestatus = 'ACT';
    this.lovOperacionVista.consultarOperacionDirecto() // especial para este caso de consulta
  }

  /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
  public manejarDatosLovOperacionVista(resp: any) {
    if (resp.cod !== 'OK') {
      return;
    }
    if (resp.LOVOPERVISTA.length == 0) {
      this.mostrarMensajeError('OPERACION NO ENCONTRADA');
      return;
    }

    this.solicitud.registro.coperacionpago = resp.LOVOPERVISTA[0].coperacion;
    this.mcampos.nombrepago = resp.LOVOPERVISTA[0].nombre;
    this.mcampos.cmodenapago = resp.LOVOPERVISTA[0].cmoneda;

  }

}
