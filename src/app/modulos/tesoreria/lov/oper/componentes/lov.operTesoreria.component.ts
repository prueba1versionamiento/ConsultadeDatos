import { Component, OnInit, Output, EventEmitter, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { AutofocusDirective } from '@cima/util/componentes/directivas/autofocus.directive';


@Component({
  selector: 'app-lov-oper-tesoreria',
  templateUrl: 'lov.operTesoreria.html',
  standalone: true,
  imports: [SharedModule, AutofocusDirective]
})
export class LovOperTesoreriaComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @Input()
  componentePadre: BaseComponent;

  @Output() eventoOperTesoreria = new EventEmitter();
  displayLov = false;

  /**true, muestra datos de operacion y persona, false la pagina que utiliza el lov presenta los campos. */
  public mostrardatos = true;

  constructor(router: Router, appService: AppService, public alertService: AlertService) {
    super(router, appService, 'TtesOperacion', 'LOVOPERACIONTESORERIA', false, true);
  }

  ngOnInit() {
    super.initLov(this.formFiltros);
    this.componentehijo = this;
    // En los lov va 0 para no grabar log de transaccion.
    this.rqConsulta.grabarlog = '0';
  }

  consultar() {
    this.rqConsulta.CODIGOCONSULTA = 'LOVOPERACIONTESORERIA';

    this.crearDtoConsulta();
    const consulta: Consulta = this.getConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.setCantidad(15);
    this.addConsulta(consulta);
    return consulta;
  }

  public getConsulta(): Consulta {
    const consulta = super.getConsulta(this.alias);
    consulta.addFiltroCondicion('pk', this.mfiltros.pk, '=');
    return consulta;
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }

  private fijarFiltrosConsulta() {
  }

  seleccionaRegistro(evento: any) {
    this.eventoOperTesoreria.emit({ registro: evento.data });
    this.mcampos.coperacionplazo = evento.data.coperacion;
    this.mcampos.cmoneda = evento.data.cmoneda;
    this.mcampos.cpersona = evento.data.cpersona;
    this.mcampos.npersona = evento.data.npersona;
    this.mcampos.identificacion = evento.data.identificacion;

    // para oculatar el dialogo.
    this.displayLov = false;
  }

  showDialog() {
    this.displayLov = true;
  }


  /**Muestra lov de operaciones de cartera. */
  mostrarLovOperacionPlazo(): void {
    super.limpiarMensajes();
    this.consultar();
    this.showDialog();
  }

  public consultarDatosOperacionPlazo() {
    super.limpiarMensajes();
    this.mcampos.nombre = null;
    this.mcampos.cpersona = null;
    this.mcampos.cmoneda = null;

    const rqConsulta: any = new Object();
    rqConsulta.CODIGOCONSULTA = 'CONSULTAOPERACIONTESORERIA';
    rqConsulta.coperacion = this.mcampos.coperacionplazo;
    rqConsulta.grabarlog = '0';
    this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe(
        resp => {
          this.appService.dtoServicios.msgs = [];
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
          if (resp.cod !== 'OK') {
            return;
          }
          resp.OPERACION[0].coperacion = this.mcampos.coperacionplazo;
          this.mcampos.npersona = resp.OPERACION[0].n_persona;
          this.mcampos.cpersona = resp.OPERACION[0].cpersona;
          this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
          this.mcampos.tipoidentificacion = resp.OPERACION[0].tipoidentificacion;
          this.mcampos.identificacion = resp.OPERACION[0].identificacion;
          resp.OPERACION[0].n_test = this.registro.cusuarioejecutivo;

          this.componentePadre.manejarDatosLovOperacionPlazo(resp);
          if (!this.estaVacio(resp.OPERACION[0].alertacliente)) {
            this.alertService.mostrarAlerta(this.construirComentarios(resp.OPERACION[0].alertacliente), true);
          }
        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        });
  }

  construirComentarios(lcomentarios) {
    let mensaje = '';
    if (this.estaVacio(lcomentarios)) {
      return mensaje;
    }
    for (const msg of lcomentarios) {
      mensaje = mensaje + '<div class="card">' + msg + '</div>';
    }
    return mensaje;
  }
}