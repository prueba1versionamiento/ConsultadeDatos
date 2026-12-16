import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { DatosGeneralesComponent } from '../tab/datosgenerales/componentes/_datosGenerales.component';
import { SolicitudComponent } from '../tab/datosgenerales/componentes/_solicitud.component';
import { TablaAmortizacionComponent } from '../tab/tablaamortizacion/componentes/_tablaAmortizacion.component';
import { LovOperacionTesoreriaComponent } from '../../../lov/operacion/componentes/lov.operacionTesoreria.component';
import { SharedModule } from '@cima/util/shared/shared.module';
@Component({
  selector: 'app-consulta-operacion',
  templateUrl: 'consultaOperacion.html',
  standalone: true,
  imports: [SharedModule, LovOperacionTesoreriaComponent, DatosGeneralesComponent, SolicitudComponent, TablaAmortizacionComponent],
})
export class ConsultaOperacionComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovOperacionTesoreriaComponent, { static: true })
  lovOperacionTesoreria: LovOperacionTesoreriaComponent

  @ViewChild(DatosGeneralesComponent, { static: true })
  datosGeneralesComponent: DatosGeneralesComponent;

  @ViewChild(SolicitudComponent, { static: true })
  solicitudComponent: SolicitudComponent;

  @ViewChild(TablaAmortizacionComponent, { static: false })
  tablaAmortizacionComponent: TablaAmortizacionComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'CONSULTAOPERACION', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
    this.lovOperacionTesoreria.busquedaPorCliente = false;
  }

  selectRegistro(registro: any) {
    // No existe para el padre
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

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    this.solicitudComponent.consultar();
    this.tablaAmortizacionComponent.consultar();
    // if(this.mcampos.csolicitud!=null)
  }

  public crearDtoConsulta() {
    this.fijarFiltrosConsulta();
    // Consulta datos.
  }

  private fijarFiltrosConsulta() {
    this.solicitudComponent.mfiltros.coperacion = this.mcampos.coperacion;
    this.solicitudComponent.fijarFiltrosConsulta();

    this.tablaAmortizacionComponent.mfiltros.coperacion = this.mcampos.coperacion;
    this.tablaAmortizacionComponent.fijarFiltrosConsulta();
  }

  validaFiltrosConsulta(): boolean {
    return this.solicitudComponent.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.solicitudComponent.mfiltros.cpersona = this.solicitudComponent.registro.cpersona;
  }

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    // No existe
  }

  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  validaGrabar() {
    return this.solicitudComponent.validaGrabar();
  }

  public postCommit(resp: any) {
    this.mcampos.csolicitud = resp.csolicitud;
    this.solicitudComponent.postCommit(resp, this.getDtoMantenimiento(this.solicitudComponent.alias));
  }

  /**Muestra lov de operaciones */
  mostrarLovOperacionPlazo(): void {
    this.lovOperacionTesoreria.showDialogPersona();
  }

  /**Retorno de lov de operaciones. */
  // fijarLovOperacionVistaSelec(reg: any): void {
  //   if (reg.registro !== undefined) {
  //     this.mcampos.cmoneda = reg.registro.cmoneda;
  //     this.mcampos.coperacionvista = reg.registro.coperacion;
  //     this.mcampos.nmoneda = reg.registro.moneda;
  //     this.mcampos.ntipoprod = reg.registro.producto + ' - ' + reg.registro.tipoproducto;
  //     this.consultar();
  //   }
  // }
  /**
   * La consulta se ejecuta en lov de operaciones vista.
   */
  public manejarDatosLovOperacionPlazo(resp: any) {
    if (resp.cod !== 'OK') {
      return;
    }
    // this.mfiltrosigual.pk = resp.OPERACION[0].coperacion;
    this.mcampos.coperacion = resp.OPERACION[0].coperacion;
    this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
    this.mcampos.csolicitud = resp.TTESOPERACION[0].csolicitud;
    this.consultar();
  }

  fijarLovOperacionSelec(reg: any): void {
    this.limpiarMensajes();
    this.mfiltrosigual.pk = reg.registro.coperacion;
    this.mcampos.coperacion = reg.registro.coperacion;
    this.mcampos.cmoneda = reg.registro.cmoneda;
    this.mcampos.csolicitud = reg.registro.csolicitud
    this.consultar();
  }
}
