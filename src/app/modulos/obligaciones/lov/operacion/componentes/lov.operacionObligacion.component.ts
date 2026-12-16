import { Component, OnInit, Output, EventEmitter, ViewChild, Input, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { environment } from 'src/environments/environment';
import { LovInstitucionesFinancierasComponent } from '../../institucionesfinancieras/componentes/lov.institucionesfinancieras.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-lov-operacion-obligacion',
  templateUrl: 'lov.operacionObligacion.html',
  standalone: true,
  imports: [SharedModule, LovInstitucionesFinancierasComponent]
})
export class LovOperacionObligacionesComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild("lovfin", { static: false })
  public lovInstFinanciera: LovInstitucionesFinancierasComponent;

  @Input()
  componentePadre: BaseComponent;

  @Output() eventoOperObligacion = new EventEmitter();
  displayLov = false;

  public mostarInstitucion = true;

  /**true, muestra datos de operacion y persona, false la pagina que utiliza el lov presenta los campos. */
  public mostrardatos = true;

  constructor(router: Router, appService: AppService, public alertService: AlertService) {
    super(router, appService, 'ToblOperacion', 'LOVOPERACIONOBLIGACIONES', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.initLov();
    // En los lov va 0 para no grabar log de transaccion.
    this.rqConsulta.grabarlog = '0';
  }

  ngAfterViewInit(): void {
  }

  consultar() {
    this.rqConsulta.CODIGOCONSULTA = 'LOVOPERACIONOBLIGACIONES';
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
    this.eventoOperObligacion.emit({ registro: evento.data });
    this.mcampos.coperacionobligacion = evento.data.coperacion;
    this.mcampos.cmoneda = evento.data.cmoneda;
    if (!this.mostarInstitucion) {
      this.mcampos.cpersona = evento.data.cpersona;
      this.mcampos.npersona = evento.data.npersona;
      this.mcampos.identificacion = evento.data.identificacion;
    }
    // para ocultar el dialogo.
    this.displayLov = false;

    // mensajes de alerta.
    if (!this.estaVacio(evento.data.alertacliente)) {
      this.alertService.mostrarAlerta(this.construirComentarios(evento.data.alertacliente), true);
    }

  }

  /**Muestra lov de operaciones de obligaciones financieras. */
  showDialog() {
    this.displayLov = true;
  }

  showDialogInstitucionFinanciera() {
    this.lovInstFinanciera.displayLov = true;
  }

  /**Retorno de lov de operacion. */
  fijarLovInstFinancieraSelec(reg: any): void {

    this.limpiarMensajes();
    this.mfiltros.cinstfinanciera = reg.registro.pk;
    this.mcampos.ninstfinanciera = reg.registro.nombre;
    this.showDialog();
    this.consultar();
  }

  public consultarDatosOperacionOligacionFinanciera() {
    super.limpiarMensajes();
    this.mcampos.nombre = null;
    this.mcampos.cpersona = null;
    this.mcampos.cmoneda = null;

    const rqConsulta: any = new Object();
    rqConsulta.CODIGOCONSULTA = 'CONSULTAOPERACIONOBLIGACIONES';
    rqConsulta.coperacion = this.mcampos.coperacionobligacion;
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

          resp.OPERACION[0].coperacion = this.mcampos.coperacionobligacion;
          this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
          this.mcampos.ninstfinanciera = resp.OPERACION[0].ninstfinanciera;

          if (!this.mostarInstitucion) {
            this.mcampos.npersona = resp.OPERACION[0].n_persona;
            this.mcampos.cpersona = resp.OPERACION[0].cpersona;
            this.mcampos.identificacion = resp.OPERACION[0].identificacion;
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