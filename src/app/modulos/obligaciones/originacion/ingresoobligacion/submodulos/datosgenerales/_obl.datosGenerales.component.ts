import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { OblIngresoObligacionComponent } from './_obl.ingresoObligacion.component';
import { LovCuentaBancosComponent } from '@cima/modulos/obligaciones/lov/cuentabancos/componentes/lov.cuentabancos.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-datos-generales',
  templateUrl: '_obl.datosGenerales.html',
  standalone: true,
  imports: [SharedModule, LovCuentaBancosComponent]
})
export class OblDatosGeneralesComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formularioSolicitud', { static: true }) formularioSolicitud: NgForm;

  @ViewChild(LovOperVistaComponent, { static: false })
  public lovOperacionVista: LovOperVistaComponent;

  @ViewChild("lovcuentabanco", { static: false })
  private lovcuentabanco: LovCuentaBancosComponent;

  @Input() solicitud: OblIngresoObligacionComponent;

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

  mostrarLovBancosCuenta(): void {
    this.lovcuentabanco.mostrarLovBancos();
    this.lovcuentabanco.lovbanco.mfiltrosesp.pk = "in ( select k.pk.cbanco from TcajBancoCuentas k where k.csucursal = 99 )";
  }

  fijarLovBancosCuenta(reg: any): void {

    if (reg.registro !== undefined) {
      this.solicitud.registro.cuentaparapagos = reg.registro.pk.numerocuenta;
      this.mcampos.nbanco = reg.registro.mdatos.nbanco;
    }
  }

}
