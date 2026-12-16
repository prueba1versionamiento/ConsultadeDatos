import { Component, OnInit, AfterViewInit, Input, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { CamposGarComponent } from './_camposGar.component';
import { OperacionGarComponent } from './_operacionGar.component';
import { OperacionVehiculoComponent } from './_operacionVehiculo.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-datos-generales',
  templateUrl: '_datosGenerales.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent]
})
export class DatosGeneralesComponent extends BaseComponent implements OnInit, AfterViewInit {

  @Input()
  operaciongar: OperacionGarComponent;

  @Input()
  campos: CamposGarComponent;

  @Input()
  operacionVehiculo: OperacionVehiculoComponent;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  public cPersonaTitular: any;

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
    this.operaciongar.registro.numtitulovalor = null;
    this.operaciongar.registro.montooriginal = null;

    this.cambiaTipoBien();
  }

  public cambiaTipoBien() {
    this.campos.mcampos.ctipobien = this.operaciongar.registro.ctipobien;
    this.campos.consultarCamposParametros();
    this.validarAutoliquidablesPlazoFijo();
    this.operaciongar.desabilitaCamposAutoliquidable = (this.campos.mcampos.ctipogarantia == 'A22' && this.campos.mcampos.ctipobien == '340') ? true : false;

    this.operacionVehiculo.validacionVehiculo(this.operaciongar.registro, this.operaciongar.ltiposbien);
  }

  public validarAutoliquidablesPlazoFijo(): boolean {
    return (this.campos.mcampos.ctipogarantia == 'A22' && this.campos.mcampos.ctipobien == '340') ? true : false;
  }

  /**Muestra lov de personas */
  mostrarLovPersona(): void {
    if (this.estaVacio(this.cPersonaTitular)) {
      this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
      return;
    }
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      if (this.cPersonaTitular === reg.registro.cpersona) {
        this.mostrarMensajeError('EL BENEFICIARIO DE LA GARANTÍA NO PUEDE SER EL TITULAR DEL BIEN');
        return;
      }
      this.mcampos.terceracpersona = reg.registro.cpersona;
      this.mcampos.identificacion = reg.registro.identificacion;
      this.mcampos.nombre = reg.registro.nombre;
    }
  }
}
