import { Component, OnInit, Output, EventEmitter, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { AutofocusDirective } from '@cima/util/componentes/directivas/autofocus.directive';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-lov-act-economica',
  templateUrl: 'lov.actividadEconomica.html',
  standalone: true,
  imports: [SharedModule, AutofocusDirective]
})
export class LovActividadEconomicaComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @Output() eventoCliente = new EventEmitter();
  displayLov = false;

  nivelActividad: number = 6;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TgenActEconomica', 'LOVACTECONOMICA', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.initLov(this.formFiltros);
    this.componentehijo = this;
    // En los lov va 0 para no grabar log de transaccion.
    this.rqConsulta.grabarlog = '0';
  }
  public ejecutarCons(event) {
    this.consultar();
  }
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp);
    consulta.cantidad = 15;

    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
    this.mfiltros.activo = true;
    var nivel = ''
    //Para el nivel 6 se busca la igualdad
    if (this.nivelActividad === 6) {
      nivel = '=6'
    } else {
      nivel = '>=' + this.nivelActividad;
    }

    this.mfiltrosesp.nivel = nivel;

    if (!this.estaVacio(this.mcampos.nombre)) {
      this.mfiltrosesp["UPPER( nombre )"] = `like '%${this.mcampos.nombre}%'`;
    } else {
      delete this.mfiltrosesp["UPPER( nombre )"];
    }
  }

  public getConsulta(): Consulta {
    const consulta = super.getConsulta(this.alias);
    return consulta;
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }

  seleccionaRegistro(evento: any) {
    this.eventoCliente.emit({ registro: evento.data });
    // para ocultar el dialogo.
    this.displayLov = false;
  }

  showDialog() {
    this.displayLov = true;
  }

}
