import { Component, OnInit, Output, EventEmitter, ViewChild, Input, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { AutofocusDirective } from '@cima/util/componentes/directivas/autofocus.directive';



@Component({
  selector: 'app-lov-operacion-tesoreria',
  templateUrl: 'lov.operacionTesoreria.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent, AutofocusDirective],
})
export class LovOperacionTesoreriaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @Input()
  componentePadre: BaseComponent;

  @ViewChild('lovper', { static: false })
  public lovPersonas: LovPersonasComponent;

  @Output() eventoOperTesoreria = new EventEmitter();
  displayLov = false;

  /**Habilita o deshabilita la busqueda por numero de cuenta */
  public mostrarDialogoEmisor = true;

  public busquedaPorCliente = true;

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

  ngAfterViewInit(): void {
  }

  consultar() {
    if (this.tran === 602) {
      this.mfiltros.cestatus = 'CAN';
    }
    this.rqConsulta.CODIGOCONSULTA = 'LOVOPERACIONTESORERIA';
    this.crearDtoConsulta();
    const consulta: Consulta = this.getConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.setCantidad(15);
    consulta.addFiltroEspecial('cemisor', `in(select e.pk from TtesEmisor e where e.cpersona = ${this.mcampos.cpersona})`)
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
    this.mcampos.coperaciontesoreria = evento.data.coperacion;
    this.mcampos.cmoneda = evento.data.cmoneda;
    if (this.busquedaPorCliente) {
      this.mcampos.cpersona = evento.data.cpersona;
      this.mcampos.npersona = evento.data.npersona;
      this.mcampos.identificacion = evento.data.identificacion;
    }
    // para oculatar el dialogo.
    this.displayLov = false;

    // mensajes de alerta.
    if (!this.estaVacio(evento.data.alertacliente)) {
      this.alertService.mostrarAlerta(this.construirComentarios(evento.data.alertacliente), true);
    }

  }

  showDialogPersona() {
    this.lovPersonas.mfiltrosesp.pk_cpersona = 'in(select e.cpersona from TtesEmisor e)';
    this.lovPersonas.displayLov = true;
  }

  showDialog() {
    // if (this.estaVacio(this.mfiltros.cemisor)) {
    //   super.mostrarMensajeError('EMISOR DE LA OPERACIÓN REQUERIDO');
    //   return;
    // }
    this.displayLov = true;
  }

  /**Muestra lov de emisor */
  mostrarLovEmisor(): void {
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de emisor. */
  fijarLovPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cpersona = reg.registro.cpersona;
      this.mcampos.npersona = reg.registro.nombre;
      this.mcampos.identificacion = reg.registro.identificacion;

      // this.mfiltros.cemisor = reg.registro.pk; // no trae el campo del emisor
      // this.mfiltros.cpersona = reg.registro.cpersona; 
      this.consultar();
      this.showDialog();
    }
  }

  /**Muestra lov de operaciones de cartera. */
  mostrarLovOperacionPlazo(): void {
    super.limpiarMensajes();
    // this.componentePadre.mostrarLovOperacionPlazo();
    //Lov Emisor
    if (this.mostrarDialogoEmisor) {
      this.showDialogPersona();
    } else {
      this.displayLov = true;
    }
  }

  public consultarDatosOperacionPlazo() {
    super.limpiarMensajes();
    this.mcampos.nombre = null;
    this.mcampos.cpersona = null;
    this.mcampos.cmoneda = null;

    const rqConsulta: any = new Object();
    rqConsulta.CODIGOCONSULTA = 'CONSULTAOPERACIONTESORERIA';
    rqConsulta.coperacion = this.mcampos.coperaciontesoreria;
    rqConsulta.grabarlog = '0';
    rqConsulta.cestatus = (this.estaVacio(this.mfiltros.cestatus)) ? '' : this.mfiltros.cestatus;
    this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe(
        resp => {
          this.appService.dtoServicios.msgs = [];
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
          if (resp.cod !== 'OK') {
            return;
          }

          if (resp.OPERACION.length == 0) {
            return this.mostrarMensajeError('OPERACION NO ENCONTRADA');
          }

          resp.OPERACION[0].coperacion = this.mcampos.coperaciontesoreria;
          this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
          resp.OPERACION[0].n_test = this.registro.cusuarioejecutivo;

          if (this.busquedaPorCliente) {
            this.mcampos.npersona = resp.OPERACION[0].n_persona;
            this.mcampos.cpersona = resp.OPERACION[0].cpersona;
            this.mcampos.identificacion = resp.OPERACION[0].identificacion;
            this.mcampos.tipoidentificacion = resp.OPERACION[0].tipoidentificacion;
          } else {
            this.mcampos.npersona = resp.OPERACION[0].n_persona_emisor;
            this.mcampos.cpersona = resp.OPERACION[0].cpersona_emisor;
            this.mcampos.identificacion = resp.OPERACION[0].identificacion_emisor;
            this.mcampos.tipoidentificacion = resp.OPERACION[0].tipoidentificacion_emisor;
          }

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