import { Component, OnInit, Output, EventEmitter, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { environment } from 'src/environments/environment';
import { AutofocusDirective } from '@cima/util/componentes/directivas/autofocus.directive';
import { SharedModule } from '@cima/util/shared/shared.module';
@Component({
  selector: 'app-lov-oper-plazo',
  templateUrl: 'lovOperPlazo.html',
  standalone: true,
  imports: [SharedModule, AutofocusDirective, LovPersonasComponent]
})
export class LovOperPlazoComponent extends BaseComponent implements OnInit {

  @Input()
  componentePadre: BaseComponent;

  @Input()
  isDisableCoperacion = false;

  @Input()
  public digdocumentos = false;

  @ViewChild(LovPersonasComponent, { static: false })
  public lovPersonas: LovPersonasComponent;

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  /**Habilita o deshabilita la busqueda por numero de cuenta */
  public buscarporcuenta = true;

  /**true, muestra datos de operacion y persona, false la pagina que utiliza el lov presenta los campos. */
  public mostrardatos = true;

  @Output() eventoOperPlazo = new EventEmitter();
  displayLov = false;

  constructor(router: Router, appService: AppService, public alertService: AlertService) {
    super(router, appService, 'TplaOperacion', 'LOVOPERACIONPLAZO', false, true);
  }

  ngOnInit() {
    super.initLov(this.formFiltros);
    this.componentehijo = this;
    // En los lov va 0 para no grabar log de transaccion.
    this.rqConsulta.grabarlog = '0';
  }

  consultar() {
    this.rqConsulta.CODIGOCONSULTA = 'LOVOPERACIONPLAZO';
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
    const registro = evento.data;
    registro.mcampos = this.mcampos;
    this.mcampos.cmoneda = registro.cmoneda;
    this.mcampos.coperacionplazo = registro.coperacion;
    this.mcampos.firmadigital = registro.firmadigital;
    this.eventoOperPlazo.emit({ registro });
    // para oculatar el dialogo.
    this.displayLov = false;

    // mensajes de alerta.
    if (!this.estaVacio(evento.data.alertacliente)) {
      this.alertService.mostrarAlerta(this.construirComentarios(evento.data.alertacliente), true);
    }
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

  showDialogPersona() {
    this.lovPersonas.displayLov = true;
  }

  showDialog() {
    if (this.estaVacio(this.mfiltros.cpersona) && this.estaVacio(this.mfiltrosigual.cpersona)) {
      super.mostrarMensajeError('PROPIETARIO DEL CERTIFICADO DE DEPÓSITO REQUERIDO');
      return;
    }
    this.displayLov = true;
  }

  /**Muestra lov de personas */
  mostrarLovPersonas(): void {
    super.limpiarMensajes();
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonasSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cfotoduenio = null;
      this.mcampos.cfirmaduenio = null;
      this.mcampos.cpersona = reg.registro.cpersona;
      this.mcampos.npersona = reg.registro.nombre;
      this.mcampos.tipoidentificacion = reg.registro.tipoidentificacion;
      this.mcampos.identificacion = reg.registro.identificacion;
      this.mcampos.cfotoduenio = reg.registro.cfoto;
      this.mcampos.cfirmaduenio = reg.registro.cfirma;
      this.mcampos.tipopersona = reg.registro.tp;
      this.mcampos.regpersona = reg.registro;

      this.mfiltros.cpersona = this.mcampos.cpersona;
      this.consultar();
      this.showDialog();
    }
  }

  /**Muestra lov de operaciones de cartera. */
  mostrarLovOperacionPlazo(): void {
    super.limpiarMensajes();
    this.componentePadre.mostrarLovOperacionPlazo();
    this.showDialogPersona();
  }

  public consultarDatosOperacionPlazo() {
    super.limpiarMensajes();
    this.mcampos.nombre = null;
    this.mcampos.cpersona = null;
    this.mcampos.cmoneda = null;
    this.mcampos.firmadigital = null;

    const rqConsulta: any = new Object();
    rqConsulta.CODIGOCONSULTA = 'CONSULTAOPERACIONPLAZO';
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
          this.mcampos.firmadigital = resp.TPLAOPERACION[0].firmadigital;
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
}
