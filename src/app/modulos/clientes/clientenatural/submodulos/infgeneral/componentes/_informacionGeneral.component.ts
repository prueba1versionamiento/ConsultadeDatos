import { PersonaDetalleComponent } from './_personaDetalle.component';
import { PersonaClienteComponent } from './_personaCliente.component';
import { Component, OnInit, AfterViewInit, Input, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AccionesEditarComponent } from '@cima/util/shared/componentes/accionesEditar.componente';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { PersonaDireccionComponent } from '../../direccion/componentes/_personaDireccion.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-informacion-general-cliente',
  templateUrl: '_informacionGeneral.html',
  standalone: true,
  imports: [SharedModule, PersonaDireccionComponent]
})
export class InformacionGeneralComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(AccionesEditarComponent, { static: false })
  accionesEditar: AccionesEditarComponent;

  @Input()
  natural: BaseComponent;

  @Input()
  detalle: PersonaDetalleComponent;

  @Input()
  cliente: PersonaClienteComponent;

  @ViewChild(PersonaDireccionComponent, { static: true })
  personaDireccion: PersonaDireccionComponent;

  // true en creacion, se actualiza luego de la consulta en el componente creacionNatrales.component
  public mostrareditar = false;

  public mostrarDialogoReporte = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'INFORMACIONGENERAL', true);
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

  public postCommit(resp: any) {
  }

}
