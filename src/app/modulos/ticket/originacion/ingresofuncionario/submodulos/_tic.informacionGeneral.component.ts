import { Component, OnInit, AfterViewInit, Input, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AccionesEditarComponent } from '@cima/util/shared/componentes/accionesEditar.componente';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '../../../../../util/shared/shared.module';


@Component({
  selector: 'app-informacion-general',
  templateUrl: '_tic.informacionGeneral.html',
  standalone: true,
  imports: [SharedModule]
})
export class TicInformacionGeneralComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(AccionesEditarComponent, { static: false })
  accionesEditar: AccionesEditarComponent;

  @Input()
  natural: BaseComponent;

  @Input()
  detalle: BaseComponent;

  @Input()
  direccion: BaseComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'INFORMACIONGENERAL', true);
  }

  ngOnInit() {
    this.componentehijo = this;
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.mfiltros.pk_cpersona = this.appService.dtoServicios.mradicacion['cp'];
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
