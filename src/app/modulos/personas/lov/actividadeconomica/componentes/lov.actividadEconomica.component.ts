import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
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

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TperActividadEconomica', 'LOVACTECONOM', false);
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
    const consulta: Consulta = this.getConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    if (this.mfiltros.nombre === undefined && this.mfiltros.nombre != "")
      this.mfiltros.nombre = "";
    let act = {
      "UPPER( nombre )": "like '%" + this.mfiltros.nombre + "%'",
      //"tipoactividad": "='" + this.mfiltros.tipoactividad + "'"
    }

    if (this.mfiltros.pk !== undefined && this.mfiltros.pk != "")
      act['pk'] = "  like '%" + this.mfiltros.pk + "%'";

    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', null, act);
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

  seleccionaRegistro(evento: any) {
    this.eventoCliente.emit({ registro: evento.data });
    // para oculatar el dialogo.
    this.displayLov = false;
  }

  showDialog() {
    this.displayLov = true;
  }

}
