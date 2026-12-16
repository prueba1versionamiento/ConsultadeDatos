import { LovEmisorComponent } from './../../../../lov/emisor/componentes/lov.emisor.component';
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
  imports: [SharedModule, LovEmisorComponent, LovOperVistaComponent]
})
export class DatosGeneralesComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formularioSolicitud', { static: true }) formularioSolicitud: NgForm;

  @ViewChild(LovEmisorComponent, { static: false })
  public lovEmisor: LovEmisorComponent;

  @ViewChild(LovOperVistaComponent, { static: false })
  public lovOperacionVista: LovOperVistaComponent;

  @Input()
  solicitud: SolicitudComponent;

  private lovfondos = true;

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

  /**Muestra lov de remesadoras */
  mostrarLovEmisor(): void {
    this.lovEmisor.showDialog();
    this.lovEmisor.consultar();
  }

  /**Retorno de lov de remesadoras. */
  fijarLoEmisorSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.solicitud.registro.cemisor = reg.registro.pk;
      this.registro.mdatos.nemisor = reg.registro.mdatos.nemisor
    }
  }

  private fijarTipo(esfondos: boolean) {
    this.lovOperacionVista.lconsulta = [];
    this.lovOperacionVista.mfiltros = {};
    this.lovOperacionVista.mfiltros.cestatus = 'ACT';
    this.lovOperacionVista.mfiltros.cpersona = 0;
    if (esfondos) {
      this.lovfondos = true;
      this.lovpagos = false;
    } else {
      this.lovfondos = false;
      this.lovpagos = true;
    }
  }

  /**Muestra lov de operaciones a la vista para creditos a cuenta. */
  mostrarLovOperacionVistaFondos(): void {
    this.fijarTipo(true);
    this.lovOperacionVista.consultar();
    this.lovOperacionVista.showDialog();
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
    if (this.lovfondos) {
      this.solicitud.registro.coperacionapertura = reg.registro.coperacion;
      this.mcampos.nombre = reg.registro.nombre;
      this.mcampos.cmodena = reg.registro.cmoneda;
    } else {
      this.solicitud.registro.coperacionpago = reg.registro.coperacion;
      this.mcampos.nombrepago = reg.registro.nombre;
      this.mcampos.cmodenapago = reg.registro.cmoneda;
    }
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

    if (this.lovfondos) {
      this.solicitud.registro.coperacionapertura = resp.LOVOPERVISTA[0].coperacion;
      this.mcampos.nombre = resp.LOVOPERVISTA[0].nombre;
      this.mcampos.cmodena = resp.LOVOPERVISTA[0].cmoneda;
    } else {
      this.solicitud.registro.coperacionpago = resp.LOVOPERVISTA[0].coperacion;
      this.mcampos.nombrepago = resp.LOVOPERVISTA[0].nombre;
      this.mcampos.cmodenapago = resp.LOVOPERVISTA[0].cmoneda;
    }
  }

}
