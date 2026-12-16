import { Component, OnInit, Output, EventEmitter, ViewChild, HostListener, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-lov-inst-financiera',
  templateUrl: 'lov.institucionesfinancieras.html',
  standalone: true,
  imports: [SharedModule]
})
export class LovInstitucionesFinancierasComponent extends BaseComponent implements OnInit {

  @Output() eventoInstFinanciera = new EventEmitter();

  displayLov = false;

  constructor(router: Router, appService: AppService, public alertService: AlertService) {
    super(router, appService, 'ToblInstitucionFinanciera', 'LOVINSTITUCIONFINANCIERA', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.initLov();
    // En los lov va 0 para no grabar log de transaccion.
    this.rqConsulta.grabarlog = '0';
  }

  consultar() {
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
    this.consultar();
  }

  public seleccionaRegistro(evento) {
    this.eventoInstFinanciera.emit({ registro: evento.data });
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
    this.mfiltros.pk = null;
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
      this.consultarAnterior({ baseurl: environment.ZIMA_CORE_API });
      return false;
    }
    // F9
    if (k === 120) {
      this.consultarSiguiente({ baseurl: environment.ZIMA_CORE_API });
      return false;
    }
  }
}
