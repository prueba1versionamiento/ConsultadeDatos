import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { DebitosComponent } from './_debitos.component';
import { SolicitudComponent } from './_solicitud.component';
import { LovOperacionVistaComponent } from '../../../../../../vista/lov/operacion/componentes/lov.operacionVista.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-datos-generales',
  templateUrl: '_datosGenerales.html',
  standalone: true,
  imports: [SharedModule, LovOperacionVistaComponent]
})
export class DatosGeneralesComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(LovOperacionVistaComponent, { static: false })
  private lovOperacionVista: LovOperacionVistaComponent;

  @Input()
  solicitud: SolicitudComponent;

  @Input()
  debitos: DebitosComponent;

  public ltablasimulacion: any = [];
  public digitalizarDocumentos: boolean = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'INFORMACIONGENERAL', true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
  }

  ngAfterViewInit() {
    this.digitalizarDocumentos = environment.TVIS_DIG_DOCUMENTO;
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
    this.lovOperacionVista.mfiltrosesp.cestatus = 'in (\'ACT\',\'INA\')';
    this.lovOperacionVista.mfiltros.cpersona = this.debitos.mcampos.cpersona;

    if (!this.lovOperacionVista.consulto) {
      this.lovOperacionVista.consultar();
    }
    this.lovOperacionVista.showDialog();
  }

  /**Retorno de lov de operacion de cartera. */
  fijarLovOperacionSelec(reg: any): void {
    this.debitos.mcampos.coperacion = reg.registro.coperacion;
    this.debitos.registro.coperacionvista = reg.registro.coperacion;
  }

  verificarSolicitud(reg: any): boolean {
    let noesrenovacion: boolean = true;
    if (!this.estaVacio(reg) && !this.estaVacio(reg.ctiposolicitud) && reg.ctiposolicitud === "2") {
      return false;
    }
    return noesrenovacion;
  }

}
