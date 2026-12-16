import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-tabla-amortizacion',
  templateUrl: '_tablaAmortizacion.html',
  standalone: true,
  imports: [SharedModule]
})
export class TablaAmortizacionComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public lmoneda: SelectItem[] = [{ label: '...', value: null }];
  public lsaldo: SelectItem[] = [{ label: '...', value: null }];

  @Input()
  public mostraracciones = true;


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'TABLA', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);

  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    // No existe para la consulta de tabla amortizacion
  }

  actualizar() {
    // No existe para la consulta de tabla amortizacion
  }

  eliminar() {
    // No existe para la consulta de tabla amortizacion
  }

  cancelar() {
    // No existe para la consulta de tabla amortizacion
  }

  public selectRegistro(registro: any) {
    // No existe para la consulta de tabla amortizacion
  }

  // Inicia CONSULTA *********************
  consultar() {
    if (this.mfiltros.coperacion === 0 || this.mfiltros.coperacion === undefined) {
      this.mostrarMensajeError('OPERACIÓN REQUERIDA');
      return;
    }
    this.rqConsulta.coperacion = this.mfiltros.coperacion;
    this.rqConsulta.mdatos.CODIGOCONSULTA = 'CONSULTATABLAPAGOSPLAZO';
    super.consultar();

    /*if (this.mcampos.csolicitud === 0 || this.mcampos.csolicitud === undefined) {
      // this.mostrarMensajeError('SOLICITUD REQUERIDA');
      return;
    }
    this.rqConsulta.mdatos.csolicitud = this.mcampos.csolicitud;
    this.rqConsulta.mdatos.CODIGOCONSULTA = 'TABLASOLICITUDPLAZO';
    super.consultar();*/
  }

  public consultarAnterior() {
    if (this.mcampos.csolicitud === 0 || this.mcampos.csolicitud === undefined) {
      this.mostrarMensajeError('SOLICITUD REQUERIDA');
      return;
    }
    super.consultarAnterior();
  }

  public consultarSiguiente() {
    if (this.mcampos.csolicitud === 0 || this.mcampos.csolicitud === undefined) {
      this.mostrarMensajeError('SOLICITUD REQUERIDA');
      return;
    }
    super.consultarSiguiente();
  }

  public fijarFiltrosConsulta() {
    // No existe para la consulta de tabla amortizacion
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    /*if (resp['TABLA'] !== undefined) {
      super.postQueryEntityBean(resp);
    }*/

    if (resp.cod !== 'OK') {
      return;
    }
    this.lregistros = resp.TABLA;
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    // No existe para la consulta de tabla amortizacion
  }

  public crearDtoMantenimiento() {
    // No existe para la consulta de tabla amortizacion
  }

  public postCommit(resp: any) {
    // No existe para la consulta de tabla amortizacion
  }


}
