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
  imports: [SharedModule]
})
export class DatosGeneralesComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formularioSolicitud', { static: true }) formularioSolicitud: NgForm;

  @Input()
  solicitud: SolicitudComponent;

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

}
