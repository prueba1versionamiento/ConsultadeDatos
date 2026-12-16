import { Component, OnInit, AfterViewInit, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { CamposGarComponent } from './_camposGar.component';
import { OperacionGarComponent } from './_operacionGar.component';
import { OperacionVehiculoComponent } from './_operacionVehiculo.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-datos-generales',
  templateUrl: '_datosGenerales.html',
  standalone: true,
  imports: [SharedModule]
})
export class DatosGeneralesComponent extends BaseComponent implements OnInit, AfterViewInit {

  @Input()
  operaciongar: OperacionGarComponent;

  @Input()
  campos: CamposGarComponent;

  @Input()
  operacionVehiculo: OperacionVehiculoComponent;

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

  public cambiaTipoGarantia() {
    this.operaciongar.cambiaTipoGarantia();
    this.campos.mcampos.ctipogarantia = this.operaciongar.registro.ctipogarantia;
    this.campos.mcampos.ctipobien = this.operaciongar.registro.ctipobien;
    this.cambiaTipoBien();
  }

  public cambiaTipoBien() {
    this.campos.mcampos.ctipobien = this.operaciongar.registro.ctipobien;
    this.campos.consultarCamposParametros();
    this.operacionVehiculo.validacionVehiculo(this.operaciongar.registro, this.operaciongar.ltiposbien);
  }
}
