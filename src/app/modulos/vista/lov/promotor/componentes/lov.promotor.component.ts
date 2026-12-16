import { Component, OnInit, Output, EventEmitter, ViewChild, HostListener, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { AutofocusDirective } from '@cima/util/componentes/directivas/autofocus.directive';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-lov-promotor',
  templateUrl: 'lov.promotor.html',
  standalone: true,
  imports: [SharedModule, AutofocusDirective]
})
export class LovPromotorComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @Output() eventoCliente = new EventEmitter();

  displayLov = false;
  cuenta = "";
  mostrarCuenta = false;

  constructor(router: Router, appService: AppService, public alertService: AlertService) {
    super(router, appService, 'TvisPromotor', 'LOVPROMOTOR', false);
  }

  ngOnInit() {
    super.initLov(this.formFiltros);
    this.componentehijo = this;
    // En los lov va 0 para no grabar log de transaccion.
    this.rqConsulta.grabarlog = '0';
  }

  consultar() {
    this.rqConsulta.CODIGOCONSULTA = 'LOVPROMOTOR';
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.crearDtoConsulta();
    const consulta: Consulta = this.getConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    const consulta = super.crearConsulta(this.entityBean, 'Y', 'nombre', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.setCantidad(15);
    this.addConsulta(consulta);
    return consulta;
  }

  public getConsulta(): Consulta {
    const consulta = super.getConsulta(this.alias);
    return consulta;
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }


  grabar(): void {
    super.grabar();
  }

  public postCommit(resp: any) {
    this.enproceso = false;
    this.consultar();
  }

  public seleccionaRegistro(evento) {
    this.eventoCliente.emit({ registro: evento.data });
    // mensajes de alerta.
    if (!this.estaVacio(evento.data.alertacliente)) {
      this.alertService.mostrarAlerta(this.construirComentarios(evento.data.alertacliente), true);
    }
    // para oculatar el dialogo.
    this.displayLov = false;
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

  showDialog() {
    this.displayLov = true;
  }

  public ejecutarCons(event) {
    this.consultar();
  }

  encerarFiltros() {
    this.mfiltros.pk_cpromotor = null;
    this.mfiltros.identificacion = null;
    this.mfiltros.nombre = null;
    this.lregistros = [];
  }

  // evento teclas f7 f8 f9
  @HostListener('window:keyup', ['$event'])
  eventoTecla(e: KeyboardEvent) {
    let k = null;
    if (e.which) {
      k = e.which;
    } else if (e.keyCode) {
      k = e.keyCode;
    }
    // F7
    if (k === 118) {
      this.consultar();
      return false;
    }
    // F8
    if (k === 119) {
      this.consultarAnterior();
      return false;
    }
    // F9
    if (k === 120) {
      this.consultarSiguiente();
      return false;
    }
  }
}
