import { LovEmisorComponent } from './../../../../../lov/emisor/componentes/lov.emisor.component';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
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

  @ViewChild(LovEmisorComponent, { static: false })
  public lovEmisor: LovEmisorComponent;

  @ViewChild(LovOperVistaComponent, { static: false })
  public lovOperacionVista: LovOperVistaComponent;

  @Input()
  solicitud: SolicitudComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'INFGENERALTESORERIA', true);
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

  /**Muestra lov de remesadoras */
  mostrarLovEmisor(): void {
    // this.lovEmisor.mfiltros.pagos = true;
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

  /**Muestra lov de operaciones a la vista para creditos a cuenta. */
  mostrarLovOperacionVista(): void {
    this.lovOperacionVista.mfiltros.cestatus = 'ACT';
    this.lovOperacionVista.mfiltros.cproducto = 4;
    this.lovOperacionVista.mfiltros.cpersona = 0; // Cero, es la institucion financiera.

    // no cambiar esta cuenta 7483910 va para la coop Daquilema
    this.lovOperacionVista.mfiltrosesp.csucursal = ' in(' + this.appService.dtoServicios.mradicacion.csucursal + ') or coperacion = \'7483910\'';
    this.lovOperacionVista.consultar();
    this.lovOperacionVista.showDialog();
  }

  /**Retorno de lov de operacion de vista. */
  fijarLovOperacionVistaSelec(reg: any): void {
    this.rqMantenimiento.cmoneda = reg.registro.cmoneda;
    this.solicitud.registro.coperacionapertura = reg.registro.coperacion;
    this.mcampos.nombre = reg.registro.nombre;
  }




}
