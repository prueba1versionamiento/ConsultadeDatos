import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-lov-encaje',
  templateUrl: 'lov.encaje.html',
  standalone: true,
  imports: [SharedModule]
})
export class LovEncajeComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @Output() eventoEncaje = new EventEmitter();
  displayLov = false;

  public lclase: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TvisOperacionEncaje', 'LOVENCAJE', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.initLov(this.formFiltros);
    // En los lov va 0 para no grabar log de transaccion.
    this.rqConsulta.grabarlog = '0';
  }

  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.mfiltros.cestatus = 'ING';
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.fvigencia', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.setCantidad(20);
    this.addConsulta(consulta);
    return consulta;
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }

  seleccionaRegistro(evento: any) {
    this.eventoEncaje.emit({ registro: evento.data });
    // para oculatar el dialogo.
    this.displayLov = false;
  }

  showDialog() {
    this.displayLov = true;
  }

}
